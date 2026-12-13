import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { MoodleAssignmentsResponse } from "../moodle/types.js";
import { fetchEnrolledCourses, type ToolContext } from "../tools/helpers.js";
import { daysUntil, formatMoodleTimestamp } from "../utils/dates.js";

export function registerDashboardResource(server: McpServer, ctx: ToolContext): void {
  server.registerResource(
    "moodle-study-dashboard",
    "moodle://dashboard",
    {
      title: "Personal Study Dashboard",
      description: "Bounded snapshot of enrolled courses and upcoming 14-day assignment deadlines.",
      mimeType: "application/json",
    },
    async (uri) => {
      const tz = ctx.client.config.defaultTimezone;
      const now = Math.floor(Date.now() / 1000);
      const cutoff = now + 14 * 86400;
      const courses = await fetchEnrolledCourses(ctx);

      const upcomingDeadlines: Array<Record<string, unknown>> = [];
      try {
        const assignRes = await ctx.client.call<MoodleAssignmentsResponse>(
          "mod_assign_get_assignments"
        );
        for (const c of assignRes.courses ?? []) {
          for (const a of c.assignments ?? []) {
            if (a.duedate >= now && a.duedate <= cutoff) {
              upcomingDeadlines.push({
                courseName: c.fullname,
                name: a.name,
                dueDate: formatMoodleTimestamp(a.duedate, tz),
                daysRemaining: daysUntil(a.duedate, now),
              });
            }
          }
        }
      } catch {
        // Optional
      }

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(
              {
                timezone: tz,
                courses: courses.map((c) => ({
                  id: c.id,
                  fullname: c.fullname,
                  shortname: c.shortname,
                  progress: c.progress ?? null,
                })),
                upcomingDeadlines,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );
}
