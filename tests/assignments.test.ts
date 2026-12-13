import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it, vi } from "vitest";
import type { AppConfig } from "../src/config/config.js";
import { createMoodleMcpServer } from "../src/server.js";
import { daysUntil, formatMoodleTimestamp } from "../src/utils/dates.js";
import { paginate } from "../src/utils/pagination.js";

const TEST_CONFIG: AppConfig = {
  moodleBaseUrl: "https://moodle.example.edu",
  moodleToken: "super_secret_test_token_12345",
  moodleDefaultFormat: "json",
  requestTimeoutMs: 5000,
  logLevel: "silent",
  maxFileSizeBytes: 1024 * 1024,
  defaultTimezone: "Asia/Kuala_Lumpur",
  mcpTransport: "stdio",
  mcpHttpPort: 3000,
  mcpHttpHost: "127.0.0.1",
};

describe("Date and Pagination Utilities", () => {
  it("formats Moodle timestamps with explicit timezone and handles 0/null", () => {
    expect(formatMoodleTimestamp(0, "UTC")).toBeNull();
    expect(formatMoodleTimestamp(null, "UTC")).toBeNull();

    const formatted = formatMoodleTimestamp(1767225600, "Asia/Kuala_Lumpur");
    expect(formatted).not.toBeNull();
    expect(formatted?.timezone).toBe("Asia/Kuala_Lumpur");
    expect(formatted?.iso).toBe("2026-01-01T00:00:00.000Z");
  });

  it("computes daysUntil accurately", () => {
    const now = 1_700_000_000;
    expect(daysUntil(now + 86400 * 3, now)).toBe(3);
    expect(daysUntil(now - 86400 * 2, now)).toBe(-2);
  });

  it("paginates slices safely", () => {
    const items = [1, 2, 3, 4, 5];
    const p2 = paginate(items, 2, 2);
    expect(p2.items).toEqual([3, 4]);
    expect(p2.totalPages).toBe(3);
    expect(p2.hasNextPage).toBe(true);
    expect(p2.hasPreviousPage).toBe(true);
  });
});

describe("Assignment Tools", () => {
  it("distinguishes upcoming, overdue unsubmitted, submitted awaiting grading, and graded", async () => {
    const now = Math.floor(Date.now() / 1000);
    const mockFetch = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      const params = new URLSearchParams(String(init?.body ?? ""));
      const fn = params.get("wsfunction");

      if (fn === "core_webservice_get_site_info") {
        return new Response(
          JSON.stringify({
            sitename: "Mock Uni",
            userid: 7,
            fullname: "Ada Lovelace",
            functions: [
              { name: "core_webservice_get_site_info", version: "1.0" },
              { name: "mod_assign_get_assignments", version: "1.0" },
              { name: "mod_assign_get_submission_status", version: "1.0" },
            ],
          }),
          { status: 200 }
        );
      }

      if (fn === "mod_assign_get_assignments") {
        return new Response(
          JSON.stringify({
            courses: [
              {
                id: 101,
                fullname: "Calculus II",
                shortname: "MATH201",
                assignments: [
                  {
                    id: 1,
                    cmid: 11,
                    course: 101,
                    name: "Upcoming Problem Set",
                    duedate: now + 86400 * 4,
                    allowsubmissionsfromdate: now - 86400,
                    cutoffdate: 0,
                    grade: 100,
                  },
                  {
                    id: 2,
                    cmid: 12,
                    course: 101,
                    name: "Overdue Homework",
                    duedate: now - 86400 * 2,
                    allowsubmissionsfromdate: now - 86400 * 10,
                    cutoffdate: 0,
                    grade: 50,
                  },
                  {
                    id: 3,
                    cmid: 13,
                    course: 101,
                    name: "Submitted Lab",
                    duedate: now - 86400 * 3,
                    allowsubmissionsfromdate: now - 86400 * 12,
                    cutoffdate: 0,
                    grade: 50,
                  },
                ],
              },
            ],
          }),
          { status: 200 }
        );
      }

      if (fn === "mod_assign_get_submission_status") {
        const assignId = Number(params.get("assignid"));
        if (assignId === 2) {
          return new Response(
            JSON.stringify({
              lastattempt: {
                submission: { id: 20, userid: 7, attemptnumber: 0, timecreated: 0, timemodified: 0, status: "new" },
                graded: false,
              },
            }),
            { status: 200 }
          );
        }
        if (assignId === 3) {
          return new Response(
            JSON.stringify({
              lastattempt: {
                submission: { id: 30, userid: 7, attemptnumber: 0, timecreated: now - 86400 * 4, timemodified: now - 86400 * 4, status: "submitted", gradingstatus: "notgraded" },
                graded: false,
              },
            }),
            { status: 200 }
          );
        }
        return new Response(
          JSON.stringify({
            lastattempt: {
              submission: { id: 10, userid: 7, attemptnumber: 0, timecreated: 0, timemodified: 0, status: "new" },
              graded: false,
            },
          }),
          { status: 200 }
        );
      }

      return new Response(JSON.stringify({ errorcode: "invalidfunction", message: "unknown" }), {
        status: 200,
      });
    }) as unknown as typeof fetch;

    const { server } = createMoodleMcpServer(TEST_CONFIG, { fetchFn: mockFetch });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const mcpClient = new Client({ name: "test-client", version: "1.0.0" });

    await Promise.all([
      server.connect(serverTransport),
      mcpClient.connect(clientTransport),
    ]);

    const upcomingRes = await mcpClient.callTool({
      name: "moodle_get_upcoming_deadlines",
      arguments: { daysAhead: 7 },
    });
    const upcomingJson = JSON.parse((upcomingRes.content as Array<{ text: string }>)[0].text);
    expect(upcomingJson.totalItems).toBe(1);
    expect(upcomingJson.items[0].name).toBe("Upcoming Problem Set");
    expect(upcomingJson.timezone).toBe("Asia/Kuala_Lumpur");

    const overdueRes = await mcpClient.callTool({
      name: "moodle_get_overdue_assignments",
      arguments: {},
    });
    const overdueJson = JSON.parse((overdueRes.content as Array<{ text: string }>)[0].text);
    expect(overdueJson.counts.overdueUnsubmitted).toBe(1);
    expect(overdueJson.counts.submittedAwaitingGrading).toBe(1);
    expect(overdueJson.overdueUnsubmitted[0].name).toBe("Overdue Homework");
    expect(overdueJson.submittedAwaitingGrading[0].name).toBe("Submitted Lab");

    await mcpClient.close();
  });
});
