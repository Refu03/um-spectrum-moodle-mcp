import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { MoodleAssignmentsResponse } from "../moodle/types.js";
import { toStructuredWarning } from "../moodle/errors.js";
import { fetchEnrolledCourses, type ToolContext } from "../tools/helpers.js";
import { collectAndDiffMoodleChanges } from "../tools/sync.js";
import { daysUntil, formatMoodleTimestamp } from "../utils/dates.js";
import { redactSecrets } from "../utils/logger.js";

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
      const secrets = ctx.client.getKnownSecrets();
      const now = Math.floor(Date.now() / 1000);
      const cutoff = now + 14 * 86400;
      const courses = await fetchEnrolledCourses(ctx);
      const warnings = [];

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
      } catch (err) {
        warnings.push(toStructuredWarning(err, { scope: "assignments" }, secrets));
      }

      const payload = redactSecrets(
        {
          timezone: tz,
          courses: courses.map((c) => ({
            id: c.id,
            fullname: c.fullname,
            shortname: c.shortname,
            progress: c.progress ?? null,
          })),
          upcomingDeadlines,
          ...(warnings.length > 0 ? { warnings } : {}),
        },
        secrets
      );

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(payload, null, 2),
          },
        ],
      };
    }
  );

  server.registerResource(
    "moodle-changes-since-last-sync",
    "moodle://changes/since-last-sync",
    {
      title: "Changes Since Last Sync",
      description:
        "Read-only incremental diff reporting newly uploaded files, updated deadlines, and new forum posts since the last saved local sync snapshot.",
      mimeType: "application/json",
    },
    async (uri) => {
      const secrets = ctx.client.getKnownSecrets();
      const result = await collectAndDiffMoodleChanges(ctx, {
        saveSnapshot: false,
      });
      const payload = redactSecrets(
        {
          snapshotSaved: false,
          snapshotCounts: result.snapshotCounts,
          ...result.diff,
          ...(result.diff.isFirstSync
            ? {
                note: "No previous local snapshot found. Call moodle_get_changes_since_last_sync once to establish a baseline snapshot.",
              }
            : {}),
          ...(result.warnings.length > 0 ? { warnings: result.warnings } : {}),
        },
        secrets
      );

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(payload, null, 2),
          },
        ],
      };
    }
  );
}
