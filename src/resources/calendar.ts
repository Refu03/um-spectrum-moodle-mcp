import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { MoodleCalendarEventsResponse } from "../moodle/types.js";
import type { ToolContext } from "../tools/helpers.js";
import { formatMoodleTimestamp } from "../utils/dates.js";
import { redactSecrets } from "../utils/logger.js";

export function registerCalendarResource(server: McpServer, ctx: ToolContext): void {
  server.registerResource(
    "moodle-calendar-upcoming",
    "moodle://calendar/upcoming",
    {
      title: "Upcoming Moodle Calendar Events",
      description: "Upcoming Moodle calendar events for the next 14 days.",
      mimeType: "application/json",
    },
    async (uri) => {
      const tz = ctx.client.config.defaultTimezone;
      const now = Math.floor(Date.now() / 1000);
      const res = await ctx.client.call<MoodleCalendarEventsResponse>(
        "core_calendar_get_calendar_events",
        {
          options: {
            timestart: now,
            timeend: now + 14 * 86400,
            userevents: 1,
            siteevents: 1,
            ignorehidden: 1,
          },
        }
      );

      const events = (res.events ?? [])
        .sort((a, b) => a.timestart - b.timestart)
        .slice(0, 30)
        .map((e) => ({
          id: e.id,
          name: e.name,
          eventType: e.eventtype,
          courseId: e.courseid ?? null,
          startTime: formatMoodleTimestamp(e.timestart, tz),
        }));

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(
              redactSecrets({ timezone: tz, events }, ctx.client.getKnownSecrets()),
              null,
              2
            ),
          },
        ],
      };
    }
  );
}
