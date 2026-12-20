import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it, vi } from "vitest";
import { type AppConfig, ConfigurationError, loadConfig } from "../src/config/config.js";
import { buildAuthenticatedFileUrl } from "../src/moodle/auth.js";
import { validateMoodleFileUrl } from "../src/moodle/validators.js";
import { createMoodleMcpServer } from "../src/server.js";
import { redactSecrets } from "../src/utils/logger.js";

const TEST_CONFIG: AppConfig = {
  moodleBaseUrl: "https://moodle.example.edu",
  moodleToken: "super_secret_test_token_12345",
  moodleDefaultFormat: "json",
  requestTimeoutMs: 5000,
  logLevel: "silent",
  maxFileSizeBytes: 1024 * 1024,
  defaultTimezone: "UTC",
  mcpTransport: "stdio",
  mcpHttpPort: 3000,
  mcpHttpHost: "127.0.0.1",
};

describe("Configuration & Secret Redaction", () => {
  it("throws ConfigurationError on missing or invalid env without exposing token", () => {
    expect(() =>
      loadConfig({
        MOODLE_BASE_URL: "not-a-url",
        MOODLE_TOKEN: "secret_token_99999",
      })
    ).toThrow(ConfigurationError);

    try {
      loadConfig({
        MOODLE_BASE_URL: "not-a-url",
        MOODLE_TOKEN: "secret_token_99999",
      });
    } catch (err) {
      expect((err as Error).message).not.toContain("secret_token_99999");
    }
  });

  it("redacts tokens in strings, URLs, and nested objects", () => {
    const secret = "my_moodle_secret_98765";
    const redacted = redactSecrets(
      {
        wstoken: secret,
        url: `https://moodle.example.edu/webservice/pluginfile.php/1/file.pdf?token=${secret}&forcedownload=1`,
        nested: {
          message: `Failed with token ${secret}`,
        },
      },
      [secret]
    ) as Record<string, unknown>;

    expect(redacted.wstoken).toBe("[REDACTED]");
    expect(String(redacted.url)).not.toContain(secret);
    expect(String(redacted.url)).toContain("token=[REDACTED]");
    expect((redacted.nested as Record<string, unknown>).message).toBe(
      "Failed with token [REDACTED]"
    );
  });
});

describe("SSRF Protection for Moodle File URLs", () => {
  it("allows valid pluginfile.php URLs on the configured Moodle host", () => {
    const url = buildAuthenticatedFileUrl(
      "https://moodle.example.edu/pluginfile.php/42/mod_resource/content/1/notes.pdf",
      "https://moodle.example.edu",
      "tok_12345678"
    );
    expect(url.pathname).toBe("/webservice/pluginfile.php/42/mod_resource/content/1/notes.pdf");
    expect(url.searchParams.get("token")).toBe("tok_12345678");
  });

  it("blocks external hosts, non-HTTP protocols, and non-pluginfile paths", () => {
    expect(() =>
      validateMoodleFileUrl("https://evil.attacker.com/webservice/pluginfile.php/1/a.pdf", "https://moodle.example.edu")
    ).toThrow(/SSRF|Blocked/i);

    expect(() =>
      validateMoodleFileUrl("http://169.254.169.254/latest/meta-data/", "https://moodle.example.edu")
    ).toThrow(/Blocked/i);

    expect(() =>
      validateMoodleFileUrl("file:///etc/passwd", "https://moodle.example.edu")
    ).toThrow(/Blocked/i);

    expect(() =>
      validateMoodleFileUrl("https://moodle.example.edu/admin/settings.php", "https://moodle.example.edu")
    ).toThrow(/Blocked/i);
  });
});

describe("MCP Server Handshake & Discovery", () => {
  it("exposes all expected tools, resources, resource templates, and prompts", async () => {
    const mockFetch = vi.fn(async () => new Response("{}", { status: 200 })) as unknown as typeof fetch;
    const { server } = createMoodleMcpServer(TEST_CONFIG, { fetchFn: mockFetch });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const mcpClient = new Client({ name: "validation-client", version: "1.0.0" });

    await Promise.all([
      server.connect(serverTransport),
      mcpClient.connect(clientTransport),
    ]);

    const tools = await mcpClient.listTools();
    const toolNames = tools.tools.map((t) => t.name);
    expect(toolNames).toContain("moodle_get_site_info");
    expect(toolNames).toContain("moodle_get_my_courses");
    expect(toolNames).toContain("moodle_get_course_contents");
    expect(toolNames).toContain("moodle_get_file");
    expect(toolNames).toContain("moodle_get_assignments");
    expect(toolNames).toContain("moodle_get_quizzes");
    expect(toolNames).toContain("moodle_analyse_academic_performance");
    expect(toolNames).toContain("moodle_get_study_dashboard");
    expect(toolNames).toContain("moodle_prepare_revision_materials");
    expect(toolNames).toContain("moodle_get_changes_since_last_sync");

    const resources = await mcpClient.listResources();
    const resourceUris = resources.resources.map((r) => r.uri);
    expect(resourceUris).toContain("moodle://me/site-info");
    expect(resourceUris).toContain("moodle://me/courses");
    expect(resourceUris).toContain("moodle://dashboard");
    expect(resourceUris).toContain("moodle://changes/since-last-sync");
    expect(resourceUris).toContain("moodle://calendar/upcoming");

    const templates = await mcpClient.listResourceTemplates();
    const templateUris = templates.resourceTemplates.map((t) => t.uriTemplate);
    expect(templateUris).toContain("moodle://course/{courseId}");
    expect(templateUris).toContain("moodle://course/{courseId}/contents");

    const prompts = await mcpClient.listPrompts();
    const promptNames = prompts.prompts.map((p) => p.name);
    expect(promptNames).toContain("study_course");
    expect(promptNames).toContain("revise_topic");
    expect(promptNames).toContain("prepare_for_exam");
    expect(promptNames).toContain("assignment_planner");
    expect(promptNames).toContain("weekly_academic_review");
    expect(promptNames).toContain("test_my_knowledge");
    expect(promptNames).toContain("explain_lecture");

    await mcpClient.close();
  });
});
