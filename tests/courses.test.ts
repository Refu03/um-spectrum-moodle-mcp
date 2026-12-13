import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { describe, expect, it, vi } from "vitest";
import type { AppConfig } from "../src/config/config.js";
import { createMoodleMcpServer } from "../src/server.js";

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

function createMockFetch(handlers: Record<string, unknown>): typeof fetch {
  return vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
    const params = new URLSearchParams(String(init?.body ?? ""));
    const wsfunction = params.get("wsfunction") ?? "";
    if (wsfunction in handlers) {
      return new Response(JSON.stringify(handlers[wsfunction]), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return new Response(
      JSON.stringify({
        exception: "moodle_exception",
        errorcode: "invalidfunction",
        message: `Unmocked function ${wsfunction}`,
      }),
      { status: 200 }
    );
  }) as unknown as typeof fetch;
}

describe("Courses, Content, and Grade Analysis Tools", () => {
  it("filters courses, searches content, and analyses grades without treating ungraded items as zero", async () => {
    const now = Math.floor(Date.now() / 1000);
    const mockFetch = createMockFetch({
      core_webservice_get_site_info: {
        sitename: "Mock Uni",
        username: "student1",
        firstname: "Ada",
        lastname: "Lovelace",
        fullname: "Ada Lovelace",
        lang: "en",
        userid: 7,
        siteurl: "https://moodle.example.edu",
        functions: [
          { name: "core_webservice_get_site_info", version: "1.0" },
          { name: "core_enrol_get_users_courses", version: "1.0" },
          { name: "core_course_get_contents", version: "1.0" },
          { name: "gradereport_user_get_grade_items", version: "1.0" },
        ],
      },
      core_enrol_get_users_courses: [
        {
          id: 101,
          shortname: "FIN301",
          fullname: "Financial Mathematics",
          summary: "<p>Options, Black-Scholes, and stochastic calculus.</p>",
          startdate: now - 86400 * 30,
          enddate: now + 86400 * 60,
          progress: 50,
        },
        {
          id: 102,
          shortname: "CS101",
          fullname: "Past Algorithms",
          startdate: now - 86400 * 200,
          enddate: now - 86400 * 50,
          progress: 100,
        },
      ],
      core_course_get_contents: [
        {
          id: 1,
          section: 4,
          name: "Week 4: Option Pricing",
          summary: "<p>Introduction to Black-Scholes PDE</p>",
          visible: 1,
          modules: [
            {
              id: 555,
              name: "Lecture 4: Black-Scholes Derivation",
              modname: "resource",
              description: "<p>Derives the Black-Scholes formula.</p>",
              url: "https://moodle.example.edu/mod/resource/view.php?id=555",
              visible: 1,
              contents: [
                {
                  type: "file",
                  filename: "week4_black_scholes.pdf",
                  filepath: "/",
                  filesize: 120000,
                  fileurl: "https://moodle.example.edu/webservice/pluginfile.php/1/mod_resource/content/1/week4_black_scholes.pdf",
                  mimetype: "application/pdf",
                },
              ],
            },
          ],
        },
      ],
      gradereport_user_get_grade_items: {
        usergrades: [
          {
            courseid: 101,
            userid: 7,
            gradeitems: [
              {
                id: 1,
                itemname: "Midterm Quiz",
                itemtype: "mod",
                itemmodule: "quiz",
                iteminstance: 10,
                itemnumber: 0,
                idnumber: null,
                categoryid: 1,
                outcomeid: null,
                scaleid: null,
                locked: false,
                graderaw: 80,
                grademin: 0,
                grademax: 100,
                weightraw: 0.4,
              },
              {
                id: 2,
                itemname: "Final Exam",
                itemtype: "mod",
                itemmodule: "quiz",
                iteminstance: 11,
                itemnumber: 0,
                idnumber: null,
                categoryid: 1,
                outcomeid: null,
                scaleid: null,
                locked: false,
                graderaw: null,
                grademin: 0,
                grademax: 100,
                weightraw: 0.6,
              },
            ],
          },
        ],
      },
    });

    const { server } = createMoodleMcpServer(TEST_CONFIG, { fetchFn: mockFetch });
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    const mcpClient = new Client({ name: "test-client", version: "1.0.0" });

    await Promise.all([
      server.connect(serverTransport),
      mcpClient.connect(clientTransport),
    ]);

    // 1. Test moodle_get_my_courses with status=inprogress
    const coursesRes = await mcpClient.callTool({
      name: "moodle_get_my_courses",
      arguments: { status: "inprogress" },
    });
    const coursesJson = JSON.parse((coursesRes.content as Array<{ text: string }>)[0].text);
    expect(coursesJson.totalItems).toBe(1);
    expect(coursesJson.items[0].shortname).toBe("FIN301");

    // 2. Test moodle_search_course_content
    const searchRes = await mcpClient.callTool({
      name: "moodle_search_course_content",
      arguments: { query: "Black-Scholes", courseId: 101 },
    });
    const searchJson = JSON.parse((searchRes.content as Array<{ text: string }>)[0].text);
    expect(searchJson.totalMatches).toBe(1);
    expect(searchJson.matches[0].resourceName).toContain("Black-Scholes");

    // 3. Test moodle_analyse_academic_performance (ungraded Final Exam must NOT be treated as 0)
    const perfRes = await mcpClient.callTool({
      name: "moodle_analyse_academic_performance",
      arguments: { courseId: 101 },
    });
    const perfJson = JSON.parse((perfRes.content as Array<{ text: string }>)[0].text);
    const fin = perfJson.courses[0];
    expect(fin.counts.gradedCount).toBe(1);
    expect(fin.counts.ungradedCount).toBe(1);
    expect(fin.estimates.estimatedUnweightedMeanPercentage).toBe(80);
    expect(fin.estimates.estimatedWeightedPercentageFromExposedWeights).toBe(80);

    await mcpClient.close();
  });
});
