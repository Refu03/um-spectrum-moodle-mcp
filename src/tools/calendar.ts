import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { type StructuredWarning, toStructuredWarning } from "../moodle/errors.js";
import type {
  MoodleActionEventsResponse,
  MoodleAssignmentsResponse,
  MoodleCalendarEvent,
  MoodleCalendarEventsResponse,
  MoodleCourseSection,
  MoodleQuizzesResponse,
} from "../moodle/types.js";
import { htmlToPlainText } from "../moodle/validators.js";
import { daysUntil, formatMoodleTimestamp } from "../utils/dates.js";
import { sanitizeMoodleUrl, type ToolContext, toolError, toolSuccess } from "./helpers.js";

function normalizeCalendarEvent(ev: MoodleCalendarEvent, timezone: string) {
  return {
    id: ev.id,
    name: ev.name,
    description: htmlToPlainText(ev.description),
    eventType: ev.eventtype,
    courseId: ev.courseid ?? ev.course?.id ?? null,
    courseName: ev.course?.fullname ?? null,
    modulename: ev.modulename ?? null,
    instanceId: ev.instance ?? null,
    startTime: formatMoodleTimestamp(ev.timestart, timezone),
    durationSeconds: ev.timeduration,
    daysUntilStart: daysUntil(ev.timestart),
    url: sanitizeMoodleUrl(ev.url ?? ev.action?.url) ?? null,
    actionable: ev.action?.actionable ?? false,
  };
}

export function registerCalendarTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "moodle_get_calendar_events",
    {
      title: "Get Moodle Calendar Events",
      description:
        "Retrieve Moodle calendar events within a date range, optionally filtered by course ID.",
      inputSchema: {
        daysBack: z.number().int().min(0).max(365).default(0).describe("Days in the past to include."),
        daysAhead: z.number().int().min(1).max(365).default(30).describe("Days ahead to include."),
        courseId: z.number().int().positive().optional().describe("Optional course ID filter."),
      },
    },
    async ({ daysBack, daysAhead, courseId }) => {
      try {
        const tz = ctx.client.config.defaultTimezone;
        const now = Math.floor(Date.now() / 1000);
        const timestart = now - daysBack * 86400;
        const timeend = now + daysAhead * 86400;

        const events: Record<string, unknown> = {};
        if (courseId !== undefined) {
          events.courseids = [courseId];
        }

        const res = await ctx.client.call<MoodleCalendarEventsResponse>(
          "core_calendar_get_calendar_events",
          {
            events,
            options: {
              timestart,
              timeend,
              userevents: 1,
              siteevents: 1,
              ignorehidden: 1,
            },
          }
        );

        const normalized = (res.events ?? [])
          .sort((a, b) => a.timestart - b.timestart)
          .map((e) => normalizeCalendarEvent(e, tz));

        return toolSuccess(
          {
            timezone: tz,
            totalEvents: normalized.length,
            events: normalized,
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_upcoming_events",
    {
      title: "Get Upcoming Action Events",
      description:
        "Retrieve upcoming Moodle action events (assignment deadlines, quiz openings/closings, calendar events) sorted chronologically.",
      inputSchema: {
        daysAhead: z.number().int().min(1).max(365).default(14),
        limit: z.number().int().min(1).max(50).default(20),
      },
    },
    async ({ daysAhead, limit }) => {
      try {
        const tz = ctx.client.config.defaultTimezone;
        const now = Math.floor(Date.now() / 1000);
        const timesortto = now + daysAhead * 86400;

        if (await ctx.discovery.hasFunction("core_calendar_get_action_events_by_timesort")) {
          const res = await ctx.client.call<MoodleActionEventsResponse>(
            "core_calendar_get_action_events_by_timesort",
            {
              timesortfrom: now,
              timesortto,
              limitnum: limit,
              limittononsuspendedevents: true,
            }
          );
          const events = (res.events ?? []).map((e) => normalizeCalendarEvent(e, tz));
          return toolSuccess(
            {
              timezone: tz,
              source: "core_calendar_get_action_events_by_timesort",
              totalEvents: events.length,
              events,
            },
            ctx.client.getKnownSecrets()
          );
        }

        const fallback = await ctx.client.call<MoodleCalendarEventsResponse>(
          "core_calendar_get_calendar_events",
          {
            options: {
              timestart: now,
              timeend: timesortto,
              userevents: 1,
              siteevents: 1,
              ignorehidden: 1,
            },
          }
        );
        const events = (fallback.events ?? [])
          .sort((a, b) => a.timestart - b.timestart)
          .slice(0, limit)
          .map((e) => normalizeCalendarEvent(e, tz));

        return toolSuccess(
          {
            timezone: tz,
            source: "core_calendar_get_calendar_events",
            totalEvents: events.length,
            events,
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_course_activity_dates",
    {
      title: "Get Course Activity Dates",
      description:
        "Retrieve activity opening/closing/due dates for a specific course by combining course module dates, assignments, and quizzes.",
      inputSchema: {
        courseId: z.number().int().positive().describe("Moodle course ID."),
      },
    },
    async ({ courseId }) => {
      try {
        const tz = ctx.client.config.defaultTimezone;
        const items: Array<{
          source: string;
          name: string;
          modname: string;
          label: string;
          date: ReturnType<typeof formatMoodleTimestamp>;
          unix: number;
        }> = [];

        const sections = await ctx.client.call<MoodleCourseSection[]>(
          "core_course_get_contents",
          { courseid: courseId }
        );
        for (const sec of Array.isArray(sections) ? sections : []) {
          for (const mod of sec.modules ?? []) {
            for (const d of mod.dates ?? []) {
              if (d.timestamp > 0) {
                items.push({
                  source: "course_module",
                  name: mod.name,
                  modname: mod.modname,
                  label: d.label,
                  date: formatMoodleTimestamp(d.timestamp, tz),
                  unix: d.timestamp,
                });
              }
            }
          }
        }

        const warnings: StructuredWarning[] = [];
        const secrets = ctx.client.getKnownSecrets();

        // Enrich with assignment & quiz dates if module dates array was empty
        if (await ctx.discovery.hasFunction("mod_assign_get_assignments")) {
          try {
            const assignRes = await ctx.client.call<MoodleAssignmentsResponse>(
              "mod_assign_get_assignments",
              { courseids: [courseId] }
            );
            for (const c of assignRes.courses ?? []) {
              for (const a of c.assignments ?? []) {
                if (a.duedate > 0) {
                  items.push({
                    source: "assignment",
                    name: a.name,
                    modname: "assign",
                    label: "Due date",
                    date: formatMoodleTimestamp(a.duedate, tz),
                    unix: a.duedate,
                  });
                }
              }
            }
          } catch (err) {
            warnings.push(
              toStructuredWarning(err, { scope: "assignments", itemId: courseId }, secrets)
            );
          }
        }

        if (await ctx.discovery.hasFunction("mod_quiz_get_quizzes_by_courses")) {
          try {
            const quizRes = await ctx.client.call<MoodleQuizzesResponse>(
              "mod_quiz_get_quizzes_by_courses",
              { courseids: [courseId] }
            );
            for (const q of quizRes.quizzes ?? []) {
              if (q.timeclose && q.timeclose > 0) {
                items.push({
                  source: "quiz",
                  name: q.name,
                  modname: "quiz",
                  label: "Closes",
                  date: formatMoodleTimestamp(q.timeclose, tz),
                  unix: q.timeclose,
                });
              }
            }
          } catch (err) {
            warnings.push(
              toStructuredWarning(err, { scope: "quizzes", itemId: courseId }, secrets)
            );
          }
        }

        items.sort((a, b) => a.unix - b.unix);
        return toolSuccess(
          {
            courseId,
            timezone: tz,
            totalDates: items.length,
            dates: items.map(({ unix: _u, ...rest }) => rest),
            ...(warnings.length > 0 ? { warnings } : {}),
          },
          secrets
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );
}
