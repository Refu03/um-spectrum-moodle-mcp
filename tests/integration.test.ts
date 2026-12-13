import "dotenv/config";
import { describe, expect, it } from "vitest";
import { loadConfig } from "../src/config/config.js";
import { MoodleClient } from "../src/moodle/client.js";
import { MoodleDiscovery } from "../src/moodle/discovery.js";
import type {
  MoodleAssignmentsResponse,
  MoodleCalendarEventsResponse,
  MoodleCourse,
  MoodleCourseSection,
  MoodleOverviewGradesResponse,
} from "../src/moodle/types.js";

const hasLiveCredentials = Boolean(
  process.env.MOODLE_BASE_URL &&
    process.env.MOODLE_TOKEN &&
    !process.env.MOODLE_BASE_URL.includes("your-moodle-domain")
);

describe.skipIf(!hasLiveCredentials)("Live Moodle Integration Tests (Read-Only)", () => {
  it("retrieves site info, courses, contents, assignments, calendar, and grades where permitted", async () => {
    const config = loadConfig();
    const client = new MoodleClient({ config });
    const discovery = new MoodleDiscovery(client);

    // 1. Site info
    const siteInfo = await discovery.getSiteInfo(true);
    expect(siteInfo.userid).toBeGreaterThan(0);
    expect(siteInfo.sitename).toBeTruthy();

    // 2. Enrolled courses
    const courses = await client.call<MoodleCourse[]>("core_enrol_get_users_courses", {
      userid: siteInfo.userid,
    });
    expect(Array.isArray(courses)).toBe(true);

    // 3. Course contents (if at least one course exists)
    if (courses.length > 0) {
      const sections = await client.call<MoodleCourseSection[]>(
        "core_course_get_contents",
        { courseid: courses[0].id }
      );
      expect(Array.isArray(sections)).toBe(true);
    }

    // 4. Assignments (skip cleanly if function not enabled)
    if (await discovery.hasFunction("mod_assign_get_assignments")) {
      const assignRes = await client.call<MoodleAssignmentsResponse>(
        "mod_assign_get_assignments"
      );
      expect(Array.isArray(assignRes.courses)).toBe(true);
    }

    // 5. Calendar events
    if (await discovery.hasFunction("core_calendar_get_calendar_events")) {
      const now = Math.floor(Date.now() / 1000);
      const calRes = await client.call<MoodleCalendarEventsResponse>(
        "core_calendar_get_calendar_events",
        { options: { timestart: now, timeend: now + 30 * 86400 } }
      );
      expect(Array.isArray(calRes.events)).toBe(true);
    }

    // 6. Overview grades
    if (await discovery.hasFunction("gradereport_overview_get_course_grades")) {
      const gradesRes = await client.call<MoodleOverviewGradesResponse>(
        "gradereport_overview_get_course_grades",
        { userid: siteInfo.userid }
      );
      expect(Array.isArray(gradesRes.grades)).toBe(true);
    }
  });
});
