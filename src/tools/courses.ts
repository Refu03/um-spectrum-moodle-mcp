import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { type StructuredWarning, toStructuredWarning } from "../moodle/errors.js";
import type { MoodleCourse } from "../moodle/types.js";
import { htmlToPlainText } from "../moodle/validators.js";
import { formatMoodleTimestamp } from "../utils/dates.js";
import { paginate } from "../utils/pagination.js";
import {
  fetchEnrolledCourses,
  getCourseViewUrl,
  type ToolContext,
  toolError,
  toolSuccess,
} from "./helpers.js";

function normalizeCourse(course: MoodleCourse, baseUrl: string, timezone: string) {
  return {
    id: course.id,
    fullname: course.fullname,
    shortname: course.shortname,
    displayname: course.displayname ?? course.fullname,
    idnumber: course.idnumber || null,
    categoryId: course.category ?? null,
    summary: htmlToPlainText(course.summary),
    courseUrl: getCourseViewUrl(baseUrl, course.id),
    startDate: formatMoodleTimestamp(course.startdate, timezone),
    endDate: formatMoodleTimestamp(course.enddate, timezone),
    progress: course.progress ?? null,
    completed: course.completed ?? null,
    enableCompletion: course.enablecompletion ?? null,
    visible: course.visible !== 0 && !course.hidden,
    isFavourite: course.isfavourite ?? false,
    lastAccess: formatMoodleTimestamp(course.lastaccess, timezone),
  };
}

export function registerCourseTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "moodle_get_my_courses",
    {
      title: "Get My Enrolled Courses",
      description:
        "Retrieve all courses the authenticated student is enrolled in, with optional filtering (active/past/future/all or keyword) and pagination.",
      inputSchema: {
        status: z
          .enum(["all", "inprogress", "future", "past"])
          .default("all")
          .describe("Filter courses by timeline relative to start/end dates."),
        search: z
          .string()
          .optional()
          .describe("Optional case-insensitive substring filter on course name or shortname."),
        page: z.number().int().min(1).default(1).describe("1-based page number."),
        perPage: z.number().int().min(1).max(100).default(25).describe("Items per page."),
      },
    },
    async ({ status, search, page, perPage }) => {
      try {
        const rawCourses = await fetchEnrolledCourses(ctx);
        const now = Math.floor(Date.now() / 1000);
        const tz = ctx.client.config.defaultTimezone;

        let filtered = rawCourses;
        if (status === "inprogress") {
          filtered = filtered.filter(
            (c) => (!c.startdate || c.startdate <= now) && (!c.enddate || c.enddate >= now)
          );
        } else if (status === "future") {
          filtered = filtered.filter((c) => Boolean(c.startdate && c.startdate > now));
        } else if (status === "past") {
          filtered = filtered.filter((c) => Boolean(c.enddate && c.enddate < now));
        }

        if (search && search.trim()) {
          const q = search.trim().toLowerCase();
          filtered = filtered.filter(
            (c) =>
              c.fullname.toLowerCase().includes(q) ||
              c.shortname.toLowerCase().includes(q) ||
              (c.idnumber ?? "").toLowerCase().includes(q) ||
              htmlToPlainText(c.summary).toLowerCase().includes(q)
          );
        }

        const normalized = filtered.map((c) =>
          normalizeCourse(c, ctx.client.config.moodleBaseUrl, tz)
        );
        const paged = paginate(normalized, page, perPage);

        return toolSuccess(
          {
            timezone: tz,
            ...paged,
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_course_details",
    {
      title: "Get Course Details",
      description:
        "Retrieve detailed information for a specific enrolled course by its course ID, including summary, dates, and activity completion summary where supported.",
      inputSchema: {
        courseId: z.number().int().positive().describe("Moodle course ID."),
      },
    },
    async ({ courseId }) => {
      try {
        const courses = await fetchEnrolledCourses(ctx);
        const match = courses.find((c) => c.id === courseId);
        if (!match) {
          return toolSuccess({
            found: false,
            courseId,
            message: `Course ID ${courseId} was not found among your enrolled courses.`,
          });
        }

        const tz = ctx.client.config.defaultTimezone;
        const normalized = normalizeCourse(match, ctx.client.config.moodleBaseUrl, tz);

        let completionSummary: {
          available: boolean;
          totalTracked?: number;
          completedCount?: number;
          note?: string;
          warning?: StructuredWarning;
        } = { available: false };
        const secrets = ctx.client.getKnownSecrets();

        if (await ctx.discovery.hasFunction("core_completion_get_activities_completion_status")) {
          try {
            const userId = await ctx.discovery.getUserId();
            const comp = await ctx.client.call<{
              statuses?: Array<{ state: number }>;
            }>("core_completion_get_activities_completion_status", {
              courseid: courseId,
              userid: userId,
            });
            const statuses = comp.statuses ?? [];
            completionSummary = {
              available: true,
              totalTracked: statuses.length,
              completedCount: statuses.filter((s) => s.state > 0).length,
            };
          } catch (err) {
            completionSummary = {
              available: false,
              note: "Activity completion tracking is not enabled or permitted for this course.",
              warning: toStructuredWarning(
                err,
                { scope: "course_completion", itemId: courseId, itemName: match.fullname },
                secrets
              ),
            };
          }
        }

        return toolSuccess(
          {
            found: true,
            course: normalized,
            completionSummary,
          },
          secrets
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_search_courses",
    {
      title: "Search Courses",
      description:
        "Search accessible Moodle courses by partial name, keyword, shortname, or course code/idnumber.",
      inputSchema: {
        query: z.string().trim().min(1).describe("Search keyword or course code."),
        limitToEnrolled: z
          .boolean()
          .default(true)
          .describe("When true, searches only enrolled courses. When false, also queries Moodle's course search if permitted."),
      },
    },
    async ({ query, limitToEnrolled }) => {
      try {
        const tz = ctx.client.config.defaultTimezone;
        const enrolled = await fetchEnrolledCourses(ctx);
        const q = query.toLowerCase();

        const enrolledMatches = enrolled
          .filter(
            (c) =>
              c.fullname.toLowerCase().includes(q) ||
              c.shortname.toLowerCase().includes(q) ||
              (c.idnumber ?? "").toLowerCase().includes(q) ||
              htmlToPlainText(c.summary).toLowerCase().includes(q)
          )
          .map((c) => ({
            ...normalizeCourse(c, ctx.client.config.moodleBaseUrl, tz),
            enrolled: true,
          }));

        if (limitToEnrolled) {
          return toolSuccess({
            query,
            limitToEnrolled: true,
            totalMatches: enrolledMatches.length,
            courses: enrolledMatches,
          });
        }

        const enrolledIds = new Set(enrolled.map((c) => c.id));
        const extraMatches: Array<ReturnType<typeof normalizeCourse> & { enrolled: boolean }> = [];
        const warnings: StructuredWarning[] = [];
        const secrets = ctx.client.getKnownSecrets();

        if (await ctx.discovery.hasFunction("core_course_search_courses")) {
          try {
            const res = await ctx.client.call<{ courses?: MoodleCourse[] }>(
              "core_course_search_courses",
              {
                criterianame: "search",
                criteriavalue: query,
                page: 0,
                perpage: 25,
                limittoenrolled: 0,
              }
            );
            for (const c of res.courses ?? []) {
              if (!enrolledIds.has(c.id)) {
                extraMatches.push({
                  ...normalizeCourse(c, ctx.client.config.moodleBaseUrl, tz),
                  enrolled: false,
                });
              }
            }
          } catch (err) {
            warnings.push(
              toStructuredWarning(err, { scope: "course_search", itemName: query }, secrets)
            );
          }
        }

        const combined = [...enrolledMatches, ...extraMatches];
        return toolSuccess(
          {
            query,
            limitToEnrolled: false,
            totalMatches: combined.length,
            courses: combined,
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
