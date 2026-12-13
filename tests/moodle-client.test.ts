import { describe, expect, it, vi } from "vitest";
import type { AppConfig } from "../src/config/config.js";
import { encodeMoodleParams } from "../src/moodle/auth.js";
import { MoodleClient } from "../src/moodle/client.js";
import { MoodleError } from "../src/moodle/errors.js";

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

describe("encodeMoodleParams", () => {
  it("encodes arrays and nested objects in Moodle REST format", () => {
    const encoded = encodeMoodleParams({
      wstoken: "abc",
      wsfunction: "core_calendar_get_calendar_events",
      courseids: [10, 20],
      options: { timestart: 1000, ignorehidden: true },
    });

    expect(encoded.get("wstoken")).toBe("abc");
    expect(encoded.get("courseids[0]")).toBe("10");
    expect(encoded.get("courseids[1]")).toBe("20");
    expect(encoded.get("options[timestart]")).toBe("1000");
    expect(encoded.get("options[ignorehidden]")).toBe("1");
  });
});

describe("MoodleClient", () => {
  it("sends POST request to /webservice/rest/server.php and parses JSON", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      expect(String(input)).toBe("https://moodle.example.edu/webservice/rest/server.php");
      expect(init?.method).toBe("POST");
      const bodyStr = String(init?.body ?? "");
      expect(bodyStr).toContain("wsfunction=core_webservice_get_site_info");
      expect(bodyStr).toContain("moodlewsrestformat=json");
      return new Response(JSON.stringify({ sitename: "Test University", userid: 42 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    });

    const client = new MoodleClient({ config: TEST_CONFIG, fetchFn: fetchMock as typeof fetch });
    const res = await client.call<{ sitename: string; userid: number }>(
      "core_webservice_get_site_info"
    );
    expect(res.sitename).toBe("Test University");
    expect(res.userid).toBe(42);
  });

  it("maps Moodle invalidtoken exception to AUTH_ERROR without leaking token", async () => {
    const fetchMock = vi.fn(async () => {
      return new Response(
        JSON.stringify({
          exception: "moodle_exception",
          errorcode: "invalidtoken",
          message: `Invalid token ${TEST_CONFIG.moodleToken}`,
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    });

    const client = new MoodleClient({ config: TEST_CONFIG, fetchFn: fetchMock as typeof fetch });
    await expect(client.call("core_webservice_get_site_info")).rejects.toMatchObject({
      name: "MoodleError",
      code: "AUTH_ERROR",
      moodleErrorCode: "invalidtoken",
    });

    try {
      await client.call("core_webservice_get_site_info");
    } catch (err) {
      expect((err as Error).message).not.toContain(TEST_CONFIG.moodleToken);
    }
  });

  it("maps accessexception and invalidfunction appropriately", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            exception: "webservice_access_exception",
            errorcode: "accessexception",
            message: "Access control exception",
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            exception: "moodle_exception",
            errorcode: "invalidfunction",
            message: "Function does not exist",
          }),
          { status: 200 }
        )
      );

    const client = new MoodleClient({ config: TEST_CONFIG, fetchFn: fetchMock as typeof fetch });

    await expect(client.call("mod_assign_get_assignments")).rejects.toMatchObject({
      code: "PERMISSION_ERROR",
    });
    await expect(client.call("nonexistent_fn")).rejects.toMatchObject({
      code: "UNSUPPORTED_FUNCTION",
    });
  });

  it("retries transient 503 errors and throws MoodleError on persistent failure", async () => {
    const fetchMock = vi.fn(
      async () => new Response("Service Unavailable", { status: 503, statusText: "Unavailable" })
    );

    const client = new MoodleClient({ config: TEST_CONFIG, fetchFn: fetchMock as typeof fetch });
    await expect(client.call("core_webservice_get_site_info")).rejects.toBeInstanceOf(MoodleError);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("throws INVALID_RESPONSE on empty or malformed JSON", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response("", { status: 200 }))
      .mockResolvedValueOnce(new Response("<html>Not JSON</html>", { status: 200 }));

    const client = new MoodleClient({ config: TEST_CONFIG, fetchFn: fetchMock as typeof fetch });
    await expect(client.call("core_webservice_get_site_info")).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
    await expect(client.call("core_webservice_get_site_info")).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
  });
});
