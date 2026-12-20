import { loadConfig } from "../src/config/config.js";
import { MoodleClient } from "../src/moodle/client.js";
import { MoodleDiscovery } from "../src/moodle/discovery.js";
import type { MoodleCourse } from "../src/moodle/types.js";
import { redactSecrets } from "../src/utils/logger.js";

const EXPECTED_FUNCTIONS = [
  "core_webservice_get_site_info",
  "core_enrol_get_users_courses",
  "core_course_get_contents",
  "core_course_search_courses",
  "mod_assign_get_assignments",
  "mod_assign_get_submission_status",
  "mod_quiz_get_quizzes_by_courses",
  "mod_quiz_get_user_best_grade",
  "gradereport_overview_get_course_grades",
  "gradereport_user_get_grade_items",
  "core_calendar_get_calendar_events",
  "core_calendar_get_action_events_by_timesort",
  "mod_forum_get_forums_by_courses",
  "mod_forum_get_forum_discussions",
  "mod_forum_get_discussion_posts",
  "core_completion_get_activities_completion_status",
  "mod_page_get_pages_by_courses",
];

async function main(): Promise<void> {
  console.log("Validating Moodle Study MCP configuration and connectivity...\n");
  const config = loadConfig();
  const client = new MoodleClient({ config });
  const discovery = new MoodleDiscovery(client);

  const siteInfo = await discovery.getSiteInfo(true);
  console.log(`Site Name      : ${siteInfo.sitename}`);
  console.log(`Site URL       : ${siteInfo.siteurl}`);
  console.log(`Auth Mode      : ${client.getPrimaryAuthMode()} (session fallback: ${client.hasSessionFallback() ? "yes" : "no"})`);
  console.log(`Moodle Release : ${siteInfo.release ?? "unknown"}`);
  console.log(`Moodle Version : ${siteInfo.version ?? "unknown"}`);
  console.log(`Authenticated  : ${siteInfo.fullname} (userid=${siteInfo.userid})`);
  console.log(`Download Files : ${siteInfo.downloadfiles === 1 ? "Yes" : "No"}`);

  const available = await discovery.getAvailableFunctions();
  console.log(`\nExposed Web Service Functions: ${available.size}`);
  for (const fn of EXPECTED_FUNCTIONS) {
    const status = available.size === 0 ? "UNKNOWN" : available.has(fn) ? "OK" : "MISSING";
    console.log(`  [${status.padEnd(7)}] ${fn}`);
  }

  const courses = await client.call<MoodleCourse[]>("core_enrol_get_users_courses", {
    userid: siteInfo.userid,
  });
  console.log(`\nEnrolled Courses Found: ${Array.isArray(courses) ? courses.length : 0}`);
  for (const c of (Array.isArray(courses) ? courses : []).slice(0, 10)) {
    console.log(`  - [${c.id}] ${c.shortname}: ${c.fullname}`);
  }

  console.log("\nConnection validation complete.");
}

main().catch((err) => {
  const raw = err instanceof Error ? err.message : String(err);
  const safe = String(
    redactSecrets(raw, [process.env.MOODLE_TOKEN, process.env.MOODLE_SESSION_COOKIE])
  );
  console.error("Connection validation failed:", safe);
  process.exit(1);
});
