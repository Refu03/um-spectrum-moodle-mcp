import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import JSZip from "jszip";
import * as XLSX from "xlsx";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LocalFileCache } from "../src/cache/file-cache.js";
import { type AppConfig, loadConfig } from "../src/config/config.js";
import {
  buildDocumentOutline,
  extractDocumentContent,
  selectDocumentRange,
} from "../src/document-processing/extract.js";
import { MoodleClient } from "../src/moodle/client.js";
import { createMoodleMcpServer } from "../src/server.js";
import { Logger, redactSecrets } from "../src/utils/logger.js";

const tempDirs: string[] = [];

function makeTempDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      // Best-effort cleanup
    }
  }
});

async function buildMockPptxBuffer(
  slides: Array<{ title: string; body: string; notes?: string }>
): Promise<Buffer> {
  const zip = new JSZip();
  slides.forEach((slide, idx) => {
    const num = idx + 1;
    zip.file(
      `ppt/slides/slide${num}.xml`,
      `<?xml version="1.0" encoding="UTF-8"?>
      <p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
        <p:cSld><p:spTree><p:sp><p:txBody>
          <a:p><a:r><a:t>${slide.title}</a:t></a:r></a:p>
          <a:p><a:r><a:t>${slide.body}</a:t></a:r></a:p>
        </p:txBody></p:sp></p:spTree></p:cSld>
      </p:sld>`
    );
    if (slide.notes) {
      zip.file(
        `ppt/notesSlides/notesSlide${num}.xml`,
        `<?xml version="1.0" encoding="UTF-8"?>
        <p:notes xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
          <p:cSld><p:spTree><p:sp><p:txBody>
            <a:p><a:r><a:t>${slide.notes}</a:t></a:r></a:p>
          </p:txBody></p:sp></p:spTree></p:cSld>
        </p:notes>`
      );
    }
  });
  return zip.generateAsync({ type: "nodebuffer" });
}

function buildMockXlsxBuffer(): Buffer {
  const wb = XLSX.utils.book_new();
  const s1 = XLSX.utils.aoa_to_sheet([
    ["Week", "Topic", "Hours"],
    [1, "Limits", 3],
    ["", "", ""],
    [2, "Derivatives", 4],
  ]);
  const s2 = XLSX.utils.aoa_to_sheet([
    ["Assessment", "Weight"],
    ["Midterm", 30],
    ["Final", 70],
  ]);
  XLSX.utils.book_append_sheet(wb, s1, "Schedule");
  XLSX.utils.book_append_sheet(wb, s2, "Weights");
  return Buffer.from(XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));
}

function createBaseConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  return {
    moodleBaseUrl: "https://spectrum.um.edu.my",
    moodleToken: "secret_token_alpha_99999",
    moodleDefaultFormat: "json",
    requestTimeoutMs: 5000,
    logLevel: "silent",
    maxFileSizeBytes: 5 * 1024 * 1024,
    defaultTimezone: "Asia/Kuala_Lumpur",
    mcpTransport: "stdio",
    mcpHttpPort: 3000,
    mcpHttpHost: "127.0.0.1",
    cacheDir: makeTempDir("moodle-cache-test-"),
    cacheTtlMs: 60_000,
    cacheMaxBytes: 5 * 1024 * 1024,
    ...overrides,
  };
}

describe("Session-Cookie Auth Fallback & Secret Redaction", () => {
  it("loads config with MOODLE_SESSION_COOKIE only and normalizes bare values", () => {
    const cfg = loadConfig({
      MOODLE_BASE_URL: "https://spectrum.um.edu.my/",
      MOODLE_SESSION_COOKIE: "sess_val_xyz_987654",
    });

    expect(cfg.moodleBaseUrl).toBe("https://spectrum.um.edu.my");
    expect(cfg.moodleToken).toBe("");
    expect(cfg.moodleSessionCookie).toBe("MoodleSession=sess_val_xyz_987654");
    expect(cfg.authMode).toBe("auto");
  });

  it("redacts both MOODLE_TOKEN and MOODLE_SESSION_COOKIE across logs, errors, and tool outputs", async () => {
    const token = "tok_secret_value_11111";
    const sessionVal = "sess_secret_value_22222";
    const cookieHeader = `MoodleSession=${sessionVal}`;

    // 1. Direct redactSecrets & Logger
    const stderrChunks: string[] = [];
    const writeSpy = vi
      .spyOn(process.stderr, "write")
      .mockImplementation((chunk: string | Uint8Array) => {
        stderrChunks.push(String(chunk));
        return true;
      });

    try {
      const logger = new Logger("debug", [token, cookieHeader]);
      logger.error(
        `Auth failure with Cookie: ${cookieHeader} and ?wstoken=${token}&sesskey=sk_999999`,
        {
          cookie: cookieHeader,
          moodleSessionCookie: cookieHeader,
          raw: `leaked ${sessionVal} and ${token}`,
        }
      );

      const combinedLogs = stderrChunks.join("\n");
      expect(combinedLogs).not.toContain(token);
      expect(combinedLogs).not.toContain(sessionVal);
      expect(combinedLogs).not.toContain("sk_999999");
      expect(combinedLogs).toContain("[REDACTED]");
    } finally {
      writeSpy.mockRestore();
    }

    // 2. Redaction inside MCP tool outputs & error responses
    const redactedObj = redactSecrets(
      {
        msg: `MoodleSessionumspectrum=${sessionVal}; token=${token}`,
        nested: { cookie: cookieHeader },
      },
      [token, cookieHeader]
    );
    const serialized = JSON.stringify(redactedObj);
    expect(serialized).not.toContain(token);
    expect(serialized).not.toContain(sessionVal);

    const mockFetch = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          sitename: `Echo ${token} and ${sessionVal}`,
          username: "student",
          firstname: "Aref",
          lastname: "Test",
          fullname: "Aref Test",
          lang: "en",
          userid: 9,
          siteurl: "https://spectrum.um.edu.my",
          functions: [],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }) as unknown as typeof fetch;

    const cfg = createBaseConfig({
      moodleToken: token,
      moodleSessionCookie: cookieHeader,
    });
    const { server } = createMoodleMcpServer(cfg, { fetchFn: mockFetch });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const mcpClient = new Client({ name: "redact-test", version: "1.0.0" });

    await Promise.all([
      server.connect(serverTransport),
      mcpClient.connect(clientTransport),
    ]);

    const res = await mcpClient.callTool({ name: "moodle_get_site_info", arguments: {} });
    const text = (res.content as Array<{ text: string }>)[0].text;
    expect(text).not.toContain(token);
    expect(text).not.toContain(sessionVal);
    expect(text).toContain("[REDACTED]");

    await mcpClient.close();
  });

  it("supports read-only browser session cookie mode and blocks write functions", async () => {
    const sessionCookie = "MoodleSession=readonly_sess_777777";
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const headers = new Headers(init?.headers);
      expect(headers.get("cookie")).toBe(sessionCookie);

      if (url.endsWith("/my/")) {
        return new Response(
          `<html><head><title>SPeCTRUM UM</title></head><body>
            <div data-userid="42"></div>
            <script>M.cfg = {"sesskey":"abcSessKey123","wwwroot":"https://spectrum.um.edu.my"};</script>
          </body></html>`,
          { status: 200, headers: { "Content-Type": "text/html" } }
        );
      }

      if (url.includes("/lib/ajax/service.php")) {
        expect(url).toContain("sesskey=abcSessKey123");
        const body = JSON.parse(String(init?.body ?? "[]")) as Array<{
          methodname: string;
        }>;
        if (
          body[0]?.methodname ===
          "core_course_get_enrolled_courses_by_timeline_classification"
        ) {
          return new Response(
            JSON.stringify([
              {
                error: false,
                data: {
                  courses: [
                    { id: 301, shortname: "SIM1002", fullname: "Calculus I" },
                  ],
                },
              },
            ]),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
      }

      return new Response("Not found", { status: 404 });
    }) as unknown as typeof fetch;

    const cfg = createBaseConfig({
      moodleToken: "",
      moodleSessionCookie: sessionCookie,
      authMode: "session",
    });
    const client = new MoodleClient({ config: cfg, fetchFn: mockFetch });

    const siteInfo = await client.call<{ sitename: string; userid: number }>(
      "core_webservice_get_site_info"
    );
    expect(siteInfo.sitename).toBe("SPeCTRUM UM");
    expect(siteInfo.userid).toBe(42);

    const courses = await client.call<Array<{ id: number; shortname: string }>>(
      "core_enrol_get_users_courses",
      { userid: 42 }
    );
    expect(courses).toHaveLength(1);
    expect(courses[0].shortname).toBe("SIM1002");

    // Strictly read-only: write/submission functions must be rejected immediately
    await expect(
      client.call("mod_assign_save_submission", { assignmentid: 1 })
    ).rejects.toMatchObject({ code: "PERMISSION_ERROR" });
  });

  it("falls back to read-only session cookie when token file download is blocked", async () => {
    const sessionCookie = "MoodleSession=fallback_cookie_55555";
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("/webservice/pluginfile.php")) {
        return new Response(
          JSON.stringify({
            exception: "webservice_access_exception",
            errorcode: "cannotdownloadfiles",
            message: "File downloads disabled on web service",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url.includes("/pluginfile.php")) {
        const headers = new Headers(init?.headers);
        expect(headers.get("cookie")).toBe(sessionCookie);
        expect(url).not.toContain("token=");
        return new Response("Lecture notes text content", {
          status: 200,
          headers: { "Content-Type": "text/plain" },
        });
      }
      return new Response("Not found", { status: 404 });
    }) as unknown as typeof fetch;

    const cfg = createBaseConfig({
      moodleSessionCookie: sessionCookie,
    });
    const client = new MoodleClient({ config: cfg, fetchFn: mockFetch });
    const downloaded = await client.downloadFile(
      "https://spectrum.um.edu.my/webservice/pluginfile.php/10/mod_resource/content/1/notes.txt"
    );
    expect(downloaded.buffer.toString("utf8")).toBe("Lecture notes text content");
    expect(downloaded.authUsed).toBe("session");
  });
});

describe("Redirect SSRF Protection on Every Hop", () => {
  it("allows validated same-host pluginfile redirects and blocks cross-host redirects", async () => {
    const sessionCookie = "MoodleSession=ssrf_guard_cookie_88888";
    const visitedUrls: string[] = [];

    const mockFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      visitedUrls.push(url);

      // Legitimate same-host redirect hop 1 -> hop 2
      if (url.includes("/content/1/good.txt")) {
        return new Response(null, {
          status: 302,
          headers: {
            Location:
              "https://spectrum.um.edu.my/webservice/pluginfile.php/10/mod_resource/content/2/good.txt",
          },
        });
      }
      if (url.includes("/content/2/good.txt")) {
        return new Response("Safe same-host content", {
          status: 200,
          headers: { "Content-Type": "text/plain" },
        });
      }

      // Malicious multi-hop redirect: hop 1 is same host, hop 2 jumps to attacker/metadata IP
      if (url.includes("/content/1/evil.txt")) {
        return new Response(null, {
          status: 302,
          headers: {
            Location:
              "https://spectrum.um.edu.my/pluginfile.php/10/mod_resource/content/2/hop2.txt",
          },
        });
      }
      if (url.includes("/content/2/hop2.txt")) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: "http://169.254.169.254/latest/meta-data/",
          },
        });
      }

      // Same-host redirect to non-pluginfile admin endpoint
      if (url.includes("/content/1/admin-bounce.txt")) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: "https://spectrum.um.edu.my/admin/settings.php",
          },
        });
      }

      // Same-host redirect to Moodle login page -> AUTH_ERROR
      if (url.includes("/content/1/login-bounce.txt")) {
        return new Response(null, {
          status: 302,
          headers: {
            Location: "https://spectrum.um.edu.my/login/index.php",
          },
        });
      }

      return new Response("Not found", { status: 404 });
    }) as unknown as typeof fetch;

    const cfg = createBaseConfig({
      moodleSessionCookie: sessionCookie,
      authMode: "session",
      moodleToken: "",
    });
    const client = new MoodleClient({ config: cfg, fetchFn: mockFetch });

    // 1. Legitimate same-host redirect succeeds
    const ok = await client.downloadFile(
      "https://spectrum.um.edu.my/pluginfile.php/10/mod_resource/content/1/good.txt"
    );
    expect(ok.buffer.toString("utf8")).toBe("Safe same-host content");

    // 2. Cross-host redirect on hop 2 is blocked BEFORE ever contacting metadata IP
    await expect(
      client.downloadFile(
        "https://spectrum.um.edu.my/pluginfile.php/10/mod_resource/content/1/evil.txt"
      )
    ).rejects.toMatchObject({ code: "SSRF_BLOCKED" });
    expect(visitedUrls.some((u) => u.includes("169.254.169.254"))).toBe(false);

    // 3. Same-host redirect to non-pluginfile endpoint is blocked
    await expect(
      client.downloadFile(
        "https://spectrum.um.edu.my/pluginfile.php/10/mod_resource/content/1/admin-bounce.txt"
      )
    ).rejects.toMatchObject({ code: "SSRF_BLOCKED" });

    // 4. Same-host redirect to /login/index.php surfaces AUTH_ERROR
    await expect(
      client.downloadFile(
        "https://spectrum.um.edu.my/pluginfile.php/10/mod_resource/content/1/login-bounce.txt"
      )
    ).rejects.toMatchObject({ code: "AUTH_ERROR" });
  });
});

describe("Document Extraction, Range Truncation, Outline Mode & Local Cache", () => {
  it("supports PPTX speaker notes, outline/metadata mode, and slide range truncation metadata", async () => {
    const pptxBuffer = await buildMockPptxBuffer([
      { title: "Slide 1: Introduction", body: "Overview of Linear Algebra", notes: "Mention syllabus." },
      { title: "Slide 2: Vector Spaces", body: "Axioms of vector spaces &amp; closure &#8212; key definitions." },
      { title: "Slide 3: Eigenvalues", body: "Av = lambda v derivation." },
      { title: "Slide 4: Diagonalization", body: "P^-1 A P = D" },
      { title: "Slide 5: Summary", body: "Exam tips and practice problems." },
    ]);

    const extracted = await extractDocumentContent(pptxBuffer, {
      filename: "lecture_week5.pptx",
      mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    });

    expect(extracted.metadata.totalSlides).toBe(5);
    expect(extracted.units[0].text).toContain("[Speaker Notes]");
    expect(extracted.units[0].text).toContain("Mention syllabus.");
    expect(extracted.units[1].text).toContain("—");

    const outline = buildDocumentOutline(extracted);
    expect(outline.totalSlides).toBe(5);
    expect(outline.outline).toHaveLength(5);
    expect(outline.outline[2].preview).toContain("Slide 3: Eigenvalues");

    const ranged = selectDocumentRange(extracted, { startUnit: 2, endUnit: 3 });
    expect(ranged.totalSlides).toBe(5);
    expect(ranged.returnedRange).toEqual({ start: 2, end: 3, unitType: "slide" });
    expect(ranged.truncated).toBe(true);
    expect(ranged.truncationReason).toBe("range_selection");
    expect(ranged.units.map((u) => u.unitNumber)).toEqual([2, 3]);

    // XLSX trimming blank rows & sheet counts
    const xlsxExtracted = await extractDocumentContent(buildMockXlsxBuffer(), {
      filename: "syllabus.xlsx",
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    expect(xlsxExtracted.metadata.totalSheets).toBe(2);
    expect(xlsxExtracted.units[0].text).not.toContain(",,\n");
  });

  it("caches downloaded & parsed files in moodle_get_file and invalidates when timemodified/size change", async () => {
    const pptxBuffer = await buildMockPptxBuffer([
      { title: "Slide 1: Limits", body: "Epsilon-delta definition of a limit." },
      { title: "Slide 2: Continuity", body: "Intermediate Value Theorem." },
      { title: "Slide 3: Derivatives", body: "Limit of difference quotient." },
      { title: "Slide 4: Integrals", body: "Fundamental Theorem of Calculus." },
    ]);

    let downloadCount = 0;
    const mockFetch = vi.fn(async () => {
      downloadCount += 1;
      return new Response(new Uint8Array(pptxBuffer), {
        status: 200,
        headers: {
          "Content-Type":
            "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        },
      });
    }) as unknown as typeof fetch;

    const cfg = createBaseConfig();
    const { server } = createMoodleMcpServer(cfg, { fetchFn: mockFetch });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const mcpClient = new Client({ name: "file-cache-test", version: "1.0.0" });

    await Promise.all([
      server.connect(serverTransport),
      mcpClient.connect(clientTransport),
    ]);

    const fileUrl =
      "https://spectrum.um.edu.my/webservice/pluginfile.php/12/mod_resource/content/1/week1.pptx";

    // 1. Outline mode downloads once and caches
    const outlineRes = await mcpClient.callTool({
      name: "moodle_get_file",
      arguments: {
        fileUrl,
        mode: "outline",
        timeModified: 1700000100,
        fileSize: pptxBuffer.byteLength,
      },
    });
    const outlineJson = JSON.parse((outlineRes.content as Array<{ text: string }>)[0].text);
    expect(outlineJson.cacheHit).toBe(false);
    expect(outlineJson.mode).toBe("outline");
    expect(outlineJson.totalSlides).toBe(4);
    expect(outlineJson.outline).toHaveLength(4);
    expect(downloadCount).toBe(1);

    // 2. Slide range selection with same timemodified/size hits local cache (0 extra HTTP calls!)
    const rangeRes = await mcpClient.callTool({
      name: "moodle_get_file",
      arguments: {
        fileUrl,
        startSlide: 2,
        endSlide: 3,
        timeModified: 1700000100,
        fileSize: pptxBuffer.byteLength,
      },
    });
    const rangeJson = JSON.parse((rangeRes.content as Array<{ text: string }>)[0].text);
    expect(rangeJson.cacheHit).toBe(true);
    expect(rangeJson.totalSlides).toBe(4);
    expect(rangeJson.returnedRange).toEqual({ start: 2, end: 3, unitType: "slide" });
    expect(rangeJson.truncated).toBe(true);
    expect(rangeJson.chunks.map((c: { unitNumber: number }) => c.unitNumber)).toEqual([2, 3]);
    expect(downloadCount).toBe(1);

    // 3. Updated timemodified invalidates cache and triggers a fresh download
    const invalidatedRes = await mcpClient.callTool({
      name: "moodle_get_file",
      arguments: {
        fileUrl,
        mode: "metadata",
        timeModified: 1700000999,
        fileSize: pptxBuffer.byteLength,
      },
    });
    const invJson = JSON.parse((invalidatedRes.content as Array<{ text: string }>)[0].text);
    expect(invJson.cacheHit).toBe(false);
    expect(invJson.totalSlides).toBe(4);
    expect(downloadCount).toBe(2);

    await mcpClient.close();
  });

  it("enforces LocalFileCache TTL expiration and LRU maxBytes size cap", () => {
    let now = 1_000_000;
    const cache = new LocalFileCache({
      cacheDir: makeTempDir("moodle-lru-test-"),
      ttlMs: 10_000,
      maxBytes: 3_400,
      nowFn: () => now,
    });

    const makePayload = (text: string) => ({
      filename: "doc.txt",
      contentType: "text/plain",
      size: text.length,
      url: "https://spectrum.um.edu.my/pluginfile.php/1/doc.txt",
      extracted: {
        supported: true as const,
        kind: "text" as const,
        metadata: {
          filename: "doc.txt",
          mimeType: "text/plain",
          extension: ".txt",
          sizeBytes: text.length,
          totalUnits: 1,
          unitType: "section" as const,
        },
        units: [{ unitNumber: 1, unitType: "section" as const, label: "Lines 1-1", text }],
        fullText: text,
      },
    });

    const key1 = { fileUrl: "https://spectrum.um.edu.my/pluginfile.php/1/a.txt", timeModified: 1, fileSize: 100 };
    const key2 = { fileUrl: "https://spectrum.um.edu.my/pluginfile.php/1/b.txt", timeModified: 1, fileSize: 100 };
    const key3 = { fileUrl: "https://spectrum.um.edu.my/pluginfile.php/1/c.txt", timeModified: 1, fileSize: 100 };

    cache.set(key1, makePayload("A".repeat(450)));
    now += 100;
    cache.set(key2, makePayload("B".repeat(450)));
    now += 100;
    // Touch key1 so key2 becomes LRU
    expect(cache.get(key1)).not.toBeNull();
    now += 100;
    // Adding key3 exceeds maxBytes=3400 -> should evict LRU (key2) while keeping key1 & key3
    cache.set(key3, makePayload("C".repeat(450)));
    expect(cache.get(key2)).toBeNull();
    expect(cache.get(key1)).not.toBeNull();
    expect(cache.get(key3)).not.toBeNull();
    expect(cache.getStats().totalBytes).toBeLessThanOrEqual(3_400);

    // Advance past TTL -> remaining entries expire
    now += 20_000;
    expect(cache.get(key3)).toBeNull();
  });
});

describe("Incremental Change Detection & Partial-Failure Resilience", () => {
  it("detects newly uploaded files, updated deadlines, and new forum posts across syncs", async () => {
    let phase = 1;

    const mockFetch = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      const params = new URLSearchParams(String(init?.body ?? ""));
      const fn = params.get("wsfunction");

      if (fn === "core_webservice_get_site_info") {
        return new Response(
          JSON.stringify({
            sitename: "UM SPeCTRUM",
            userid: 7,
            fullname: "Student One",
            functions: [],
          }),
          { status: 200 }
        );
      }

      if (fn === "core_enrol_get_users_courses") {
        return new Response(
          JSON.stringify([
            { id: 101, shortname: "SIM1002", fullname: "Calculus I" },
            { id: 102, shortname: "SIX1016", fullname: "Statistics (Restricted)" },
          ]),
          { status: 200 }
        );
      }

      if (fn === "core_course_get_contents") {
        const cid = Number(params.get("courseid"));
        if (cid === 102) {
          // Simulate accessexception on course 102 -> should produce structured warning without failing sync!
          return new Response(
            JSON.stringify({
              exception: "webservice_access_exception",
              errorcode: "accessexception",
              message: "Access control exception for course 102",
            }),
            { status: 200 }
          );
        }

        const modules = [
          {
            id: 501,
            name: "Week 1 Slides",
            modname: "resource",
            contents: [
              {
                type: "file",
                filename: "week1.pdf",
                filepath: "/",
                filesize: phase === 1 ? 1000 : 1200,
                timemodified: phase === 1 ? 1700000100 : 1700000900,
                fileurl: "https://spectrum.um.edu.my/webservice/pluginfile.php/1/week1.pdf",
              },
            ],
          },
        ];

        if (phase === 2) {
          modules.push({
            id: 502,
            name: "Week 2 Notes",
            modname: "resource",
            contents: [
              {
                type: "file",
                filename: "week2_notes.pdf",
                filepath: "/",
                filesize: 2500,
                timemodified: 1700005000,
                fileurl: "https://spectrum.um.edu.my/webservice/pluginfile.php/1/week2_notes.pdf",
              },
            ],
          });
        }

        return new Response(
          JSON.stringify([{ id: 1, section: 1, name: "Week 1-2", modules }]),
          { status: 200 }
        );
      }

      if (fn === "mod_assign_get_assignments") {
        return new Response(
          JSON.stringify({
            courses: [
              {
                id: 101,
                fullname: "Calculus I",
                shortname: "SIM1002",
                assignments: [
                  {
                    id: 901,
                    cmid: 91,
                    course: 101,
                    name: "Assignment 1",
                    duedate: phase === 1 ? 1760000000 : 1760500000,
                    allowsubmissionsfromdate: 1759000000,
                    cutoffdate: 0,
                    grade: 100,
                    timemodified: phase === 1 ? 1759000100 : 1759900000,
                  },
                ],
              },
            ],
          }),
          { status: 200 }
        );
      }

      if (fn === "mod_quiz_get_quizzes_by_courses") {
        return new Response(JSON.stringify({ quizzes: [] }), { status: 200 });
      }

      if (fn === "mod_forum_get_forums_by_courses") {
        return new Response(
          JSON.stringify([
            { id: 701, cmid: 71, course: 101, type: "news", name: "Announcements" },
          ]),
          { status: 200 }
        );
      }

      if (fn === "mod_forum_get_forum_discussions") {
        const discussions = [
          {
            id: 801,
            discussion: 801,
            name: "Welcome",
            subject: "Welcome to Calculus",
            message: "<p>Welcome!</p>",
            created: 1700000000,
            modified: 1700000000,
            timemodified: 1700000000,
            numreplies: 0,
          },
        ];
        if (phase === 2) {
          discussions.push({
            id: 802,
            discussion: 802,
            name: "Midterm Venue",
            subject: "Midterm Exam Hall Updated",
            message: "<p>Moved to DK2.</p>",
            created: 1700008000,
            modified: 1700008000,
            timemodified: 1700008000,
            numreplies: 0,
          });
        }
        return new Response(JSON.stringify({ discussions }), { status: 200 });
      }

      return new Response("{}", { status: 200 });
    }) as unknown as typeof fetch;

    const cfg = createBaseConfig();
    const { server } = createMoodleMcpServer(cfg, { fetchFn: mockFetch });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const mcpClient = new Client({ name: "sync-test", version: "1.0.0" });

    await Promise.all([
      server.connect(serverTransport),
      mcpClient.connect(clientTransport),
    ]);

    // Sync 1: establishes baseline snapshot + reports partial warning for course 102
    const run1 = await mcpClient.callTool({
      name: "moodle_get_changes_since_last_sync",
      arguments: {},
    });
    const json1 = JSON.parse((run1.content as Array<{ text: string }>)[0].text);
    expect(json1.isFirstSync).toBe(true);
    expect(json1.snapshotSaved).toBe(true);
    expect(json1.warnings).toHaveLength(1);
    expect(json1.warnings[0]).toMatchObject({
      scope: "course_contents",
      itemId: 102,
      code: "PERMISSION_ERROR",
      moodleErrorCode: "accessexception",
    });
    expect(json1.warnings[0].hint).toBeTruthy();

    // Sync 2 (no changes): reports zero changes
    const run2 = await mcpClient.callTool({
      name: "moodle_get_changes_since_last_sync",
      arguments: {},
    });
    const json2 = JSON.parse((run2.content as Array<{ text: string }>)[0].text);
    expect(json2.isFirstSync).toBe(false);
    expect(json2.hasChanges).toBe(false);

    // Phase 2: new file, updated file, updated deadline, new announcement
    phase = 2;

    // Peek via read-only resource (does NOT overwrite baseline!)
    const resourceRes = await mcpClient.readResource({
      uri: "moodle://changes/since-last-sync",
    });
    const resourceJson = JSON.parse(
      (resourceRes.contents[0] as { text: string }).text
    );
    expect(resourceJson.hasChanges).toBe(true);
    expect(resourceJson.snapshotSaved).toBe(false);
    expect(resourceJson.summary).toMatchObject({
      newFilesCount: 1,
      updatedFilesCount: 1,
      updatedDeadlinesCount: 1,
      newForumPostsCount: 1,
    });

    // Now run tool with saveSnapshot=true -> sees the same diff and advances snapshot
    const run3 = await mcpClient.callTool({
      name: "moodle_get_changes_since_last_sync",
      arguments: {},
    });
    const json3 = JSON.parse((run3.content as Array<{ text: string }>)[0].text);
    expect(json3.hasChanges).toBe(true);
    expect(json3.newFiles[0].filename).toBe("week2_notes.pdf");
    expect(json3.updatedFiles[0].filename).toBe("week1.pdf");
    expect(json3.updatedDeadlines[0].changeType).toBe("deadline_updated");
    expect(json3.newForumPosts[0].subject).toBe("Midterm Exam Hall Updated");

    // Subsequent sync has zero changes again
    const run4 = await mcpClient.callTool({
      name: "moodle_get_changes_since_last_sync",
      arguments: {},
    });
    const json4 = JSON.parse((run4.content as Array<{ text: string }>)[0].text);
    expect(json4.hasChanges).toBe(false);

    await mcpClient.close();
  });

  it("returns structured per-item warnings on partial accessexception/403 errors across batch tools", async () => {
    const mockFetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes("restricted.pdf")) {
        return new Response("Forbidden", { status: 403, statusText: "Forbidden" });
      }
      if (url.includes("public.txt")) {
        return new Response("Integration by parts notes.", {
          status: 200,
          headers: { "Content-Type": "text/plain" },
        });
      }

      const params = new URLSearchParams(String(init?.body ?? ""));
      const fn = params.get("wsfunction");

      if (fn === "core_webservice_get_site_info") {
        return new Response(
          JSON.stringify({ sitename: "UM", userid: 7, fullname: "Student", functions: [] }),
          { status: 200 }
        );
      }
      if (fn === "core_enrol_get_users_courses") {
        return new Response(
          JSON.stringify([
            { id: 101, shortname: "SIM1002", fullname: "Calculus I" },
            { id: 102, shortname: "GKP1002", fullname: "Restricted Course" },
          ]),
          { status: 200 }
        );
      }
      if (fn === "core_course_get_contents") {
        const cid = Number(params.get("courseid"));
        if (cid === 102) {
          return new Response(
            JSON.stringify({
              exception: "webservice_access_exception",
              errorcode: "accessexception",
              message: "Course contents access denied",
            }),
            { status: 200 }
          );
        }
        return new Response(
          JSON.stringify([
            {
              id: 1,
              section: 1,
              name: "Week 1: Integration",
              modules: [
                {
                  id: 11,
                  name: "Integration Notes",
                  modname: "resource",
                  contents: [
                    {
                      type: "file",
                      filename: "public.txt",
                      filepath: "/",
                      filesize: 30,
                      fileurl:
                        "https://spectrum.um.edu.my/webservice/pluginfile.php/1/public.txt",
                      mimetype: "text/plain",
                    },
                    {
                      type: "file",
                      filename: "restricted.pdf",
                      filepath: "/",
                      filesize: 5000,
                      fileurl:
                        "https://spectrum.um.edu.my/webservice/pluginfile.php/1/restricted.pdf",
                      mimetype: "application/pdf",
                    },
                  ],
                },
              ],
            },
          ]),
          { status: 200 }
        );
      }
      if (fn === "gradereport_user_get_grade_items") {
        const cid = Number(params.get("courseid"));
        if (cid === 102) {
          return new Response("Forbidden", { status: 403, statusText: "Forbidden" });
        }
        return new Response(
          JSON.stringify({
            usergrades: [
              {
                courseid: 101,
                userid: 7,
                gradeitems: [
                  {
                    id: 1,
                    itemname: "Quiz 1",
                    itemtype: "mod",
                    itemmodule: "quiz",
                    graderaw: 18,
                    grademax: 20,
                  },
                ],
              },
            ],
          }),
          { status: 200 }
        );
      }
      return new Response("{}", { status: 200 });
    }) as unknown as typeof fetch;

    const cfg = createBaseConfig();
    const { server } = createMoodleMcpServer(cfg, { fetchFn: mockFetch });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const mcpClient = new Client({ name: "partial-fail-test", version: "1.0.0" });

    await Promise.all([
      server.connect(serverTransport),
      mcpClient.connect(clientTransport),
    ]);

    // 1. moodle_search_course_content succeeds with matches from 101 + warning for 102
    const searchRes = await mcpClient.callTool({
      name: "moodle_search_course_content",
      arguments: { query: "Integration" },
    });
    const searchJson = JSON.parse((searchRes.content as Array<{ text: string }>)[0].text);
    expect(searchJson.totalMatches).toBe(1);
    expect(searchJson.warnings).toHaveLength(1);
    expect(searchJson.warnings[0]).toMatchObject({
      itemId: 102,
      code: "PERMISSION_ERROR",
      moodleErrorCode: "accessexception",
    });

    // 2. moodle_get_grade_report returns 101 grades + structured 403 warning for 102
    const gradeRes = await mcpClient.callTool({
      name: "moodle_get_grade_report",
      arguments: {},
    });
    const gradeJson = JSON.parse((gradeRes.content as Array<{ text: string }>)[0].text);
    expect(gradeJson.reports).toHaveLength(2);
    expect(gradeJson.reports[0].accessible).toBe(true);
    expect(gradeJson.reports[1].accessible).toBe(false);
    expect(gradeJson.warnings).toHaveLength(1);
    expect(gradeJson.warnings[0]).toMatchObject({
      itemId: 102,
      httpStatus: 403,
    });

    // 3. moodle_prepare_revision_materials extracts public.txt + warns on 403 restricted.pdf
    const revRes = await mcpClient.callTool({
      name: "moodle_prepare_revision_materials",
      arguments: { courseId: 101, topic: "Integration", extractTopFiles: 2 },
    });
    const revJson = JSON.parse((revRes.content as Array<{ text: string }>)[0].text);
    expect(revJson.extractedDocuments).toHaveLength(2);
    expect(revJson.warnings).toHaveLength(1);
    expect(revJson.warnings[0]).toMatchObject({
      scope: "file_download",
      itemName: "restricted.pdf",
      code: "PERMISSION_ERROR",
      httpStatus: 403,
    });
    expect(revJson.warnings[0].hint).toContain("Can download files");

    await mcpClient.close();
  });
});
