import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { type StructuredWarning, toStructuredWarning } from "../moodle/errors.js";
import type { MoodleCourseModule, MoodleCourseSection } from "../moodle/types.js";
import { htmlToPlainText } from "../moodle/validators.js";
import { formatMoodleTimestamp } from "../utils/dates.js";
import {
  fetchEnrolledCourses,
  sanitizeMoodleUrl,
  type ToolContext,
  toolError,
  toolSuccess,
} from "./helpers.js";

function normalizeModule(mod: MoodleCourseModule, timezone: string) {
  return {
    cmid: mod.id,
    instanceId: mod.instance ?? null,
    name: mod.name,
    modname: mod.modname,
    modplural: mod.modplural ?? null,
    description: htmlToPlainText(mod.description),
    url: sanitizeMoodleUrl(mod.url) ?? null,
    visible: mod.visible !== 0 && mod.uservisible !== false,
    availabilityInfo: mod.availabilityinfo ? htmlToPlainText(mod.availabilityinfo) : null,
    completion: mod.completiondata
      ? {
          state: mod.completiondata.state,
          completed: mod.completiondata.state > 0,
          timeCompleted: formatMoodleTimestamp(mod.completiondata.timecompleted, timezone),
        }
      : null,
    dates: (mod.dates ?? []).map((d) => ({
      label: d.label,
      date: formatMoodleTimestamp(d.timestamp, timezone),
    })),
    contents: (mod.contents ?? []).map((file) => ({
      type: file.type,
      filename: file.filename,
      filepath: file.filepath,
      filesize: file.filesize,
      mimetype: file.mimetype ?? null,
      fileurl: sanitizeMoodleUrl(file.fileurl) ?? null,
      timeModified: formatMoodleTimestamp(file.timemodified, timezone),
    })),
  };
}

function normalizeSection(section: MoodleCourseSection, timezone: string) {
  return {
    id: section.id,
    sectionNumber: section.section,
    name: section.name,
    summary: htmlToPlainText(section.summary),
    visible: section.visible !== 0 && section.uservisible !== false,
    availabilityInfo: section.availabilityinfo ? htmlToPlainText(section.availabilityinfo) : null,
    modules: (section.modules ?? []).map((m) => normalizeModule(m, timezone)),
  };
}

export function registerContentTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "moodle_get_course_contents",
    {
      title: "Get Course Contents",
      description:
        "Retrieve the complete structured course outline (sections, weekly topics, activities, resources, file URLs, and availability) for a course.",
      inputSchema: {
        courseId: z.number().int().positive().describe("Moodle course ID."),
        includeHidden: z
          .boolean()
          .default(false)
          .describe("Include sections or modules marked as hidden/unavailable if exposed."),
      },
    },
    async ({ courseId, includeHidden }) => {
      try {
        const sections = await ctx.client.call<MoodleCourseSection[]>(
          "core_course_get_contents",
          { courseid: courseId }
        );
        const tz = ctx.client.config.defaultTimezone;

        const normalized = (Array.isArray(sections) ? sections : [])
          .map((s) => normalizeSection(s, tz))
          .filter((s) => includeHidden || s.visible)
          .map((s) => ({
            ...s,
            modules: includeHidden ? s.modules : s.modules.filter((m) => m.visible),
          }));

        return toolSuccess(
          {
            courseId,
            timezone: tz,
            sectionCount: normalized.length,
            sections: normalized,
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_course_section",
    {
      title: "Get Course Section",
      description:
        "Retrieve a specific section/week of a course by section number (e.g. 0 for General, 4 for Week 4) or section ID.",
      inputSchema: {
        courseId: z.number().int().positive().describe("Moodle course ID."),
        sectionNumber: z
          .number()
          .int()
          .min(0)
          .optional()
          .describe("0-based section number (e.g. 1 for Week 1)."),
        sectionId: z.number().int().positive().optional().describe("Moodle section ID."),
      },
    },
    async ({ courseId, sectionNumber, sectionId }) => {
      try {
        if (sectionNumber === undefined && sectionId === undefined) {
          return toolSuccess({
            found: false,
            message: "Provide either sectionNumber or sectionId.",
          });
        }

        const sections = await ctx.client.call<MoodleCourseSection[]>(
          "core_course_get_contents",
          { courseid: courseId }
        );
        const tz = ctx.client.config.defaultTimezone;
        const match = (Array.isArray(sections) ? sections : []).find((s) =>
          sectionId !== undefined ? s.id === sectionId : s.section === sectionNumber
        );

        if (!match) {
          return toolSuccess({
            found: false,
            courseId,
            sectionNumber: sectionNumber ?? null,
            sectionId: sectionId ?? null,
            message: "Requested section was not found in this course.",
          });
        }

        return toolSuccess(
          {
            found: true,
            courseId,
            timezone: tz,
            section: normalizeSection(match, tz),
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_course_modules",
    {
      title: "Get Course Modules",
      description:
        "Retrieve modules and activities in a course, optionally filtered by module type (e.g. resource, folder, page, url, assign, quiz, forum) or section number.",
      inputSchema: {
        courseId: z.number().int().positive().describe("Moodle course ID."),
        modname: z
          .string()
          .optional()
          .describe("Optional module type filter (e.g. resource, page, folder, assign, quiz, forum, url)."),
        sectionNumber: z.number().int().min(0).optional().describe("Optional section number filter."),
      },
    },
    async ({ courseId, modname, sectionNumber }) => {
      try {
        const sections = await ctx.client.call<MoodleCourseSection[]>(
          "core_course_get_contents",
          { courseid: courseId }
        );
        const tz = ctx.client.config.defaultTimezone;

        const results: Array<{
          sectionId: number;
          sectionNumber: number;
          sectionName: string;
          module: ReturnType<typeof normalizeModule>;
        }> = [];

        for (const sec of Array.isArray(sections) ? sections : []) {
          if (sectionNumber !== undefined && sec.section !== sectionNumber) {
            continue;
          }
          for (const mod of sec.modules ?? []) {
            if (modname && mod.modname.toLowerCase() !== modname.toLowerCase()) {
              continue;
            }
            results.push({
              sectionId: sec.id,
              sectionNumber: sec.section,
              sectionName: sec.name,
              module: normalizeModule(mod, tz),
            });
          }
        }

        return toolSuccess(
          {
            courseId,
            filter: { modname: modname ?? null, sectionNumber: sectionNumber ?? null },
            totalModules: results.length,
            modules: results,
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_resource_details",
    {
      title: "Get Resource Details",
      description:
        "Retrieve detailed information about a specific course module/resource by its course module ID (cmid) and course ID, including HTML page content if it is a Moodle Page.",
      inputSchema: {
        courseId: z.number().int().positive().describe("Moodle course ID."),
        cmid: z.number().int().positive().describe("Course module ID (cmid)."),
      },
    },
    async ({ courseId, cmid }) => {
      try {
        const sections = await ctx.client.call<MoodleCourseSection[]>(
          "core_course_get_contents",
          { courseid: courseId }
        );
        const tz = ctx.client.config.defaultTimezone;

        let foundSection: MoodleCourseSection | undefined;
        let foundModule: MoodleCourseModule | undefined;

        for (const sec of Array.isArray(sections) ? sections : []) {
          const mod = (sec.modules ?? []).find((m) => m.id === cmid);
          if (mod) {
            foundSection = sec;
            foundModule = mod;
            break;
          }
        }

        if (!foundModule || !foundSection) {
          return toolSuccess({
            found: false,
            courseId,
            cmid,
            message: `Module cmid=${cmid} was not found in course ${courseId}.`,
          });
        }

        let pageContent: string | null = null;
        const warnings: StructuredWarning[] = [];
        if (
          foundModule.modname === "page" &&
          (await ctx.discovery.hasFunction("mod_page_get_pages_by_courses"))
        ) {
          try {
            const pagesRes = await ctx.client.call<{
              pages?: Array<{ coursemodule: number; content?: string }>;
            }>("mod_page_get_pages_by_courses", { courseids: [courseId] });
            const page = (pagesRes.pages ?? []).find((p) => p.coursemodule === cmid);
            if (page?.content) {
              pageContent = htmlToPlainText(page.content);
            }
          } catch (err) {
            warnings.push(
              toStructuredWarning(
                err,
                { scope: "page_content", itemId: cmid, itemName: foundModule.name },
                ctx.client.getKnownSecrets()
              )
            );
          }
        }

        return toolSuccess(
          {
            found: true,
            courseId,
            section: {
              id: foundSection.id,
              sectionNumber: foundSection.section,
              name: foundSection.name,
            },
            module: normalizeModule(foundModule, tz),
            pageContent,
            ...(warnings.length > 0 ? { warnings } : {}),
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_search_course_content",
    {
      title: "Search Course Content",
      description:
        "Search across enrolled Moodle courses (or a specific course) for topics, lecture notes, slides, sections, and activities matching keywords.",
      inputSchema: {
        query: z.string().trim().min(1).describe("Keyword or topic phrase to search for."),
        courseId: z
          .number()
          .int()
          .positive()
          .optional()
          .describe("Optional course ID to restrict the search."),
        modname: z
          .string()
          .optional()
          .describe("Optional module type filter (e.g. resource, page, folder, assign, quiz)."),
        limit: z.number().int().min(1).max(100).default(25).describe("Maximum matches to return."),
      },
    },
    async ({ query, courseId, modname, limit }) => {
      try {
        const courses = await fetchEnrolledCourses(ctx);
        const targetCourses = courseId
          ? courses.filter((c) => c.id === courseId)
          : courses;

        const terms = query
          .toLowerCase()
          .split(/\s+/)
          .filter((t) => t.length >= 2);
        const phrase = query.toLowerCase();

        interface SearchMatch {
          score: number;
          courseId: number;
          courseName: string;
          courseShortname: string;
          sectionId: number;
          sectionNumber: number;
          sectionName: string;
          cmid: number;
          resourceName: string;
          modname: string;
          description: string;
          url: string | null;
          files: Array<{
            filename: string;
            mimetype: string | null;
            filesize: number;
            fileurl: string | null;
          }>;
        }

        const matches: SearchMatch[] = [];
        const warnings: StructuredWarning[] = [];
        const secrets = ctx.client.getKnownSecrets();

        for (const course of targetCourses) {
          let sections: MoodleCourseSection[];
          try {
            sections = await ctx.client.call<MoodleCourseSection[]>(
              "core_course_get_contents",
              { courseid: course.id }
            );
          } catch (err) {
            warnings.push(
              toStructuredWarning(
                err,
                { scope: "course_contents", itemId: course.id, itemName: course.fullname },
                secrets
              )
            );
            continue;
          }

          for (const sec of Array.isArray(sections) ? sections : []) {
            const secText = `${sec.name} ${htmlToPlainText(sec.summary)}`.toLowerCase();

            for (const mod of sec.modules ?? []) {
              if (modname && mod.modname.toLowerCase() !== modname.toLowerCase()) {
                continue;
              }

              const modDesc = htmlToPlainText(mod.description);
              const fileNames = (mod.contents ?? []).map((f) => f.filename).join(" ");
              const searchable = `${mod.name} ${modDesc} ${fileNames} ${secText}`.toLowerCase();

              let score = 0;
              if (searchable.includes(phrase)) {
                score += 5;
              }
              for (const term of terms) {
                if (mod.name.toLowerCase().includes(term)) score += 3;
                else if (fileNames.toLowerCase().includes(term)) score += 2;
                else if (searchable.includes(term)) score += 1;
              }

              if (score > 0) {
                matches.push({
                  score,
                  courseId: course.id,
                  courseName: course.fullname,
                  courseShortname: course.shortname,
                  sectionId: sec.id,
                  sectionNumber: sec.section,
                  sectionName: sec.name,
                  cmid: mod.id,
                  resourceName: mod.name,
                  modname: mod.modname,
                  description: modDesc,
                  url: sanitizeMoodleUrl(mod.url) ?? null,
                  files: (mod.contents ?? []).map((f) => ({
                    filename: f.filename,
                    mimetype: f.mimetype ?? null,
                    filesize: f.filesize,
                    fileurl: sanitizeMoodleUrl(f.fileurl) ?? null,
                  })),
                });
              }
            }
          }
        }

        matches.sort((a, b) => b.score - a.score);
        const top = matches.slice(0, limit);

        return toolSuccess(
          {
            query,
            courseId: courseId ?? null,
            totalMatches: matches.length,
            returned: top.length,
            matches: top,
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
