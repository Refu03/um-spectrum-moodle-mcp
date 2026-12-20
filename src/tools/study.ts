import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { chunkDocumentUnits, searchChunks } from "../document-processing/chunk.js";
import { type StructuredWarning, toStructuredWarning } from "../moodle/errors.js";
import type {
  MoodleAssignmentsResponse,
  MoodleCalendarEventsResponse,
  MoodleCourseSection,
  MoodleForum,
  MoodleForumDiscussionsResponse,
  MoodleOverviewGradesResponse,
  MoodleQuizzesResponse,
} from "../moodle/types.js";
import { htmlToPlainText } from "../moodle/validators.js";
import { daysUntil, formatMoodleTimestamp } from "../utils/dates.js";
import {
  downloadAndExtractMoodleFile,
  fetchEnrolledCourses,
  getCourseViewUrl,
  indexCoursesById,
  sanitizeMoodleUrl,
  type ToolContext,
  toolError,
  toolSuccess,
} from "./helpers.js";
import { collectAndDiffMoodleChanges } from "./sync.js";

export function registerStudyTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "moodle_get_study_dashboard",
    {
      title: "Get Personal Study Dashboard",
      description:
        "Produce a comprehensive academic overview across all enrolled courses: course progress, upcoming deadlines, upcoming quizzes, calendar events, recent announcements, and available grades.",
      inputSchema: {
        daysAhead: z.number().int().min(1).max(90).default(14).describe("Lookahead window in days."),
        includeChangesSinceLastSync: z
          .boolean()
          .default(false)
          .describe("When true, attaches an incremental diff of changes since the last saved local sync snapshot (read-only peek)."),
      },
    },
    async ({ daysAhead, includeChangesSinceLastSync }) => {
      const secrets = ctx.client.getKnownSecrets();
      try {
        const tz = ctx.client.config.defaultTimezone;
        const now = Math.floor(Date.now() / 1000);
        const cutoff = now + daysAhead * 86400;
        const userId = await ctx.discovery.getUserId();
        const courses = await fetchEnrolledCourses(ctx);
        const courseMap = indexCoursesById(courses);
        const warnings: StructuredWarning[] = [];

        // 1. Assignments
        const upcomingDeadlines: Array<Record<string, unknown>> = [];
        try {
          const assignRes = await ctx.client.call<MoodleAssignmentsResponse>(
            "mod_assign_get_assignments"
          );
          for (const c of assignRes.courses ?? []) {
            for (const a of c.assignments ?? []) {
              if (a.duedate >= now && a.duedate <= cutoff) {
                upcomingDeadlines.push({
                  assignmentId: a.id,
                  courseId: c.id,
                  courseName: c.fullname,
                  name: a.name,
                  dueDate: formatMoodleTimestamp(a.duedate, tz),
                  daysRemaining: daysUntil(a.duedate, now),
                  url: `${ctx.client.config.moodleBaseUrl}/mod/assign/view.php?id=${a.cmid}`,
                });
              }
            }
          }
        } catch (err) {
          warnings.push(toStructuredWarning(err, { scope: "assignments" }, secrets));
        }

        // 2. Quizzes
        const upcomingQuizzes: Array<Record<string, unknown>> = [];
        try {
          const quizRes = await ctx.client.call<MoodleQuizzesResponse>(
            "mod_quiz_get_quizzes_by_courses"
          );
          for (const q of quizRes.quizzes ?? []) {
            const relevantTs = q.timeclose || q.timeopen || 0;
            if (relevantTs >= now && relevantTs <= cutoff) {
              upcomingQuizzes.push({
                quizId: q.id,
                courseId: q.course,
                courseName: courseMap.get(q.course)?.fullname ?? `Course ${q.course}`,
                name: q.name,
                openingDate: formatMoodleTimestamp(q.timeopen, tz),
                closingDate: formatMoodleTimestamp(q.timeclose, tz),
                daysRemaining: daysUntil(relevantTs, now),
                url: `${ctx.client.config.moodleBaseUrl}/mod/quiz/view.php?id=${q.coursemodule}`,
              });
            }
          }
        } catch (err) {
          warnings.push(toStructuredWarning(err, { scope: "quizzes" }, secrets));
        }

        // 3. Calendar events
        const upcomingEvents: Array<Record<string, unknown>> = [];
        try {
          const calRes = await ctx.client.call<MoodleCalendarEventsResponse>(
            "core_calendar_get_calendar_events",
            {
              options: {
                timestart: now,
                timeend: cutoff,
                userevents: 1,
                siteevents: 1,
                ignorehidden: 1,
              },
            }
          );
          for (const ev of calRes.events ?? []) {
            upcomingEvents.push({
              id: ev.id,
              name: ev.name,
              eventType: ev.eventtype,
              courseId: ev.courseid ?? null,
              startTime: formatMoodleTimestamp(ev.timestart, tz),
            });
          }
        } catch (err) {
          warnings.push(toStructuredWarning(err, { scope: "calendar" }, secrets));
        }

        // 4. Recent announcements
        const recentAnnouncements: Array<Record<string, unknown>> = [];
        try {
          const forums = await ctx.client.call<MoodleForum[]>("mod_forum_get_forums_by_courses");
          const newsForums = (Array.isArray(forums) ? forums : []).filter(
            (f) => f.type === "news" || f.name.toLowerCase().includes("announcement")
          );
          for (const f of newsForums.slice(0, 6)) {
            try {
              const disc = await ctx.client.call<MoodleForumDiscussionsResponse>(
                "mod_forum_get_forum_discussions",
                { forumid: f.id, page: 0, perpage: 2 }
              );
              for (const d of disc.discussions ?? []) {
                recentAnnouncements.push({
                  courseId: f.course,
                  courseName: courseMap.get(f.course)?.fullname ?? `Course ${f.course}`,
                  subject: d.subject || d.name,
                  created: formatMoodleTimestamp(d.created, tz),
                  preview: htmlToPlainText(d.message).slice(0, 240),
                });
              }
            } catch (err) {
              warnings.push(
                toStructuredWarning(
                  err,
                  { scope: "forum_discussions", itemId: f.id, itemName: f.name },
                  secrets
                )
              );
            }
          }
        } catch (err) {
          warnings.push(toStructuredWarning(err, { scope: "announcements" }, secrets));
        }

        // 5. Course overview grades
        const gradeMap = new Map<number, string | null>();
        try {
          const gradeRes = await ctx.client.call<MoodleOverviewGradesResponse>(
            "gradereport_overview_get_course_grades",
            { userid: userId }
          );
          for (const g of gradeRes.grades ?? []) {
            gradeMap.set(g.courseid, g.grade ? htmlToPlainText(g.grade) : null);
          }
        } catch (err) {
          warnings.push(toStructuredWarning(err, { scope: "grades" }, secrets));
        }

        let changesSinceLastSync: unknown = undefined;
        if (includeChangesSinceLastSync) {
          try {
            const syncRes = await collectAndDiffMoodleChanges(ctx, { saveSnapshot: false });
            changesSinceLastSync = syncRes.diff;
            warnings.push(...syncRes.warnings);
          } catch (err) {
            warnings.push(toStructuredWarning(err, { scope: "incremental_diff" }, secrets));
          }
        }

        return toolSuccess(
          {
            timezone: tz,
            generatedAt: new Date().toISOString(),
            lookaheadDays: daysAhead,
            enrolledCourses: courses.map((c) => ({
              id: c.id,
              fullname: c.fullname,
              shortname: c.shortname,
              progress: c.progress ?? null,
              completed: c.completed ?? null,
              currentOverviewGrade: gradeMap.get(c.id) ?? null,
              courseUrl: getCourseViewUrl(ctx.client.config.moodleBaseUrl, c.id),
            })),
            upcomingDeadlines,
            upcomingQuizzes,
            upcomingEvents: upcomingEvents.slice(0, 20),
            recentAnnouncements: recentAnnouncements.slice(0, 10),
            ...(changesSinceLastSync !== undefined ? { changesSinceLastSync } : {}),
            ...(warnings.length > 0 ? { warnings } : {}),
          },
          secrets
        );
      } catch (err) {
        return toolError(err, secrets);
      }
    }
  );

  server.registerTool(
    "moodle_get_course_study_overview",
    {
      title: "Get Course Study Overview",
      description:
        "Generate a structured study overview for a single course: description, sections/topics, resource counts, assignments, quizzes, and progress.",
      inputSchema: {
        courseId: z.number().int().positive().describe("Moodle course ID."),
      },
    },
    async ({ courseId }) => {
      try {
        const tz = ctx.client.config.defaultTimezone;
        const courses = await fetchEnrolledCourses(ctx);
        const course = courses.find((c) => c.id === courseId);
        if (!course) {
          return toolSuccess({
            found: false,
            courseId,
            message: `Course ID ${courseId} was not found among your enrolled courses.`,
          });
        }

        const sections = await ctx.client.call<MoodleCourseSection[]>(
          "core_course_get_contents",
          { courseid: courseId }
        );

        const warnings: StructuredWarning[] = [];
        const secrets = ctx.client.getKnownSecrets();

        let assignments: Array<Record<string, unknown>> = [];
        try {
          const assignRes = await ctx.client.call<MoodleAssignmentsResponse>(
            "mod_assign_get_assignments",
            { courseids: [courseId] }
          );
          assignments = (assignRes.courses?.[0]?.assignments ?? []).map((a) => ({
            assignmentId: a.id,
            name: a.name,
            dueDate: formatMoodleTimestamp(a.duedate, tz),
            maxGrade: a.grade,
          }));
        } catch (err) {
          warnings.push(
            toStructuredWarning(
              err,
              { scope: "assignments", itemId: courseId, itemName: course.fullname },
              secrets
            )
          );
        }

        let quizzes: Array<Record<string, unknown>> = [];
        try {
          const quizRes = await ctx.client.call<MoodleQuizzesResponse>(
            "mod_quiz_get_quizzes_by_courses",
            { courseids: [courseId] }
          );
          quizzes = (quizRes.quizzes ?? []).map((q) => ({
            quizId: q.id,
            name: q.name,
            openingDate: formatMoodleTimestamp(q.timeopen, tz),
            closingDate: formatMoodleTimestamp(q.timeclose, tz),
          }));
        } catch (err) {
          warnings.push(
            toStructuredWarning(
              err,
              { scope: "quizzes", itemId: courseId, itemName: course.fullname },
              secrets
            )
          );
        }

        return toolSuccess(
          {
            found: true,
            timezone: tz,
            course: {
              id: course.id,
              fullname: course.fullname,
              shortname: course.shortname,
              summary: htmlToPlainText(course.summary),
              progress: course.progress ?? null,
              startDate: formatMoodleTimestamp(course.startdate, tz),
              endDate: formatMoodleTimestamp(course.enddate, tz),
              courseUrl: getCourseViewUrl(ctx.client.config.moodleBaseUrl, course.id),
            },
            sections: (Array.isArray(sections) ? sections : []).map((s) => ({
              sectionNumber: s.section,
              name: s.name,
              summary: htmlToPlainText(s.summary),
              moduleCount: (s.modules ?? []).length,
              resources: (s.modules ?? []).map((m) => ({
                cmid: m.id,
                name: m.name,
                modname: m.modname,
                url: sanitizeMoodleUrl(m.url) ?? null,
                fileCount: (m.contents ?? []).length,
              })),
            })),
            assignments,
            quizzes,
            ...(warnings.length > 0 ? { warnings } : {}),
          },
          secrets
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_weekly_study_overview",
    {
      title: "Get Weekly Study Overview",
      description:
        "Retrieve and organise all learning materials, topics, and activities for a specific week/section number in a course (or matching a week keyword across courses).",
      inputSchema: {
        weekNumber: z
          .number()
          .int()
          .min(0)
          .max(52)
          .describe("Week or section number (e.g. 4 for Week 4 / Section 4)."),
        courseId: z
          .number()
          .int()
          .positive()
          .optional()
          .describe("Optional course ID. If omitted, inspects that week/section across all enrolled courses."),
      },
    },
    async ({ weekNumber, courseId }) => {
      try {
        const tz = ctx.client.config.defaultTimezone;
        const courses = await fetchEnrolledCourses(ctx);
        const targets = courseId ? courses.filter((c) => c.id === courseId) : courses;
        const weekPattern = new RegExp(`\\bweek\\s*0?${weekNumber}\\b`, "i");

        const weeklyResults = [];
        const warnings: StructuredWarning[] = [];
        const secrets = ctx.client.getKnownSecrets();
        for (const c of targets) {
          let sections: MoodleCourseSection[];
          try {
            sections = await ctx.client.call<MoodleCourseSection[]>(
              "core_course_get_contents",
              { courseid: c.id }
            );
          } catch (err) {
            warnings.push(
              toStructuredWarning(
                err,
                { scope: "course_contents", itemId: c.id, itemName: c.fullname },
                secrets
              )
            );
            continue;
          }

          const matchingSections = (Array.isArray(sections) ? sections : []).filter(
            (s) => s.section === weekNumber || weekPattern.test(s.name)
          );

          for (const sec of matchingSections) {
            weeklyResults.push({
              courseId: c.id,
              courseName: c.fullname,
              courseShortname: c.shortname,
              sectionId: sec.id,
              sectionNumber: sec.section,
              sectionName: sec.name,
              summary: htmlToPlainText(sec.summary),
              activitiesAndMaterials: (sec.modules ?? []).map((m) => ({
                cmid: m.id,
                name: m.name,
                modname: m.modname,
                description: htmlToPlainText(m.description),
                url: sanitizeMoodleUrl(m.url) ?? null,
                dates: (m.dates ?? []).map((d) => ({
                  label: d.label,
                  date: formatMoodleTimestamp(d.timestamp, tz),
                })),
                files: (m.contents ?? []).map((f) => ({
                  filename: f.filename,
                  mimetype: f.mimetype ?? null,
                  filesize: f.filesize,
                  fileurl: sanitizeMoodleUrl(f.fileurl) ?? null,
                })),
              })),
            });
          }
        }

        return toolSuccess(
          {
            weekNumber,
            timezone: tz,
            matchedSections: weeklyResults.length,
            sections: weeklyResults,
            ...(warnings.length > 0 ? { warnings } : {}),
          },
          secrets
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_find_related_materials",
    {
      title: "Find Related Learning Materials",
      description:
        "Given a topic or concept, locate related lecture notes, slides, pages, sections, and activities across enrolled courses.",
      inputSchema: {
        topic: z.string().trim().min(1).describe("Topic or concept to find materials for."),
        courseId: z.number().int().positive().optional().describe("Optional course ID filter."),
        limit: z.number().int().min(1).max(50).default(20),
      },
    },
    async ({ topic, courseId, limit }) => {
      try {
        const courses = await fetchEnrolledCourses(ctx);
        const targets = courseId ? courses.filter((c) => c.id === courseId) : courses;
        const terms = topic
          .toLowerCase()
          .split(/\s+/)
          .filter((t) => t.length >= 2);
        const phrase = topic.toLowerCase();

        const hits: Array<Record<string, unknown> & { score: number }> = [];
        const warnings: StructuredWarning[] = [];
        const secrets = ctx.client.getKnownSecrets();

        for (const c of targets) {
          let sections: MoodleCourseSection[];
          try {
            sections = await ctx.client.call<MoodleCourseSection[]>(
              "core_course_get_contents",
              { courseid: c.id }
            );
          } catch (err) {
            warnings.push(
              toStructuredWarning(
                err,
                { scope: "course_contents", itemId: c.id, itemName: c.fullname },
                secrets
              )
            );
            continue;
          }

          for (const sec of Array.isArray(sections) ? sections : []) {
            const secText = `${sec.name} ${htmlToPlainText(sec.summary)}`.toLowerCase();
            for (const mod of sec.modules ?? []) {
              const desc = htmlToPlainText(mod.description);
              const fileNames = (mod.contents ?? []).map((f) => f.filename).join(" ");
              const hay = `${mod.name} ${desc} ${fileNames} ${secText}`.toLowerCase();

              let score = hay.includes(phrase) ? 5 : 0;
              for (const t of terms) {
                if (hay.includes(t)) score += 1;
              }
              if (score > 0) {
                hits.push({
                  score,
                  courseId: c.id,
                  courseName: c.fullname,
                  sectionNumber: sec.section,
                  sectionName: sec.name,
                  cmid: mod.id,
                  name: mod.name,
                  modname: mod.modname,
                  description: desc,
                  url: sanitizeMoodleUrl(mod.url) ?? null,
                  files: (mod.contents ?? []).map((f) => ({
                    filename: f.filename,
                    mimetype: f.mimetype ?? null,
                    fileurl: sanitizeMoodleUrl(f.fileurl) ?? null,
                  })),
                });
              }
            }
          }
        }

        hits.sort((a, b) => b.score - a.score);
        return toolSuccess(
          {
            topic,
            totalFound: hits.length,
            materials: hits.slice(0, limit),
            ...(warnings.length > 0 ? { warnings } : {}),
          },
          secrets
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_prepare_revision_materials",
    {
      title: "Prepare Revision Materials",
      description:
        "Collect course materials for a course or topic and optionally download and extract text chunks from the top matching Moodle files (PDF/PPTX/DOCX/TXT) with page/slide citations for revision notes, flashcards, or practice questions.",
      inputSchema: {
        courseId: z.number().int().positive().describe("Moodle course ID."),
        topic: z.string().optional().describe("Optional topic filter within the course."),
        sectionNumber: z.number().int().min(0).optional().describe("Optional section/week filter."),
        extractTopFiles: z
          .number()
          .int()
          .min(0)
          .max(5)
          .default(2)
          .describe("Number of top matching files to download and extract text from (0-5)."),
      },
    },
    async ({ courseId, topic, sectionNumber, extractTopFiles }) => {
      try {
        const courses = await fetchEnrolledCourses(ctx);
        const course = courses.find((c) => c.id === courseId);
        const courseName = course?.fullname ?? `Course ${courseId}`;
        const sections = await ctx.client.call<MoodleCourseSection[]>(
          "core_course_get_contents",
          { courseid: courseId }
        );

        const terms = (topic ?? "")
          .toLowerCase()
          .split(/\s+/)
          .filter((t) => t.length >= 2);

        const candidateFiles: Array<{
          score: number;
          sectionName: string;
          sectionNumber: number;
          moduleName: string;
          cmid: number;
          filename: string;
          fileurl: string;
          mimetype: string | null;
          filesize?: number;
          timemodified?: number;
        }> = [];

        const sectionSummaries: Array<{
          sectionNumber: number;
          sectionName: string;
          summary: string;
          moduleCount: number;
        }> = [];

        for (const sec of Array.isArray(sections) ? sections : []) {
          if (sectionNumber !== undefined && sec.section !== sectionNumber) {
            continue;
          }

          const secSummary = htmlToPlainText(sec.summary);
          sectionSummaries.push({
            sectionNumber: sec.section,
            sectionName: sec.name,
            summary: secSummary,
            moduleCount: (sec.modules ?? []).length,
          });

          for (const mod of sec.modules ?? []) {
            const hay = `${sec.name} ${mod.name} ${htmlToPlainText(mod.description)}`.toLowerCase();
            let score = terms.length === 0 ? 1 : 0;
            for (const t of terms) {
              if (hay.includes(t)) score += 2;
            }
            for (const f of mod.contents ?? []) {
              if (!f.fileurl) continue;
              const fileScore =
                score +
                terms.reduce(
                  (acc, t) => (f.filename.toLowerCase().includes(t) ? acc + 2 : acc),
                  0
                );
              if (terms.length === 0 || fileScore > 0) {
                candidateFiles.push({
                  score: fileScore,
                  sectionName: sec.name,
                  sectionNumber: sec.section,
                  moduleName: mod.name,
                  cmid: mod.id,
                  filename: f.filename,
                  fileurl: f.fileurl,
                  mimetype: f.mimetype ?? null,
                  filesize: f.filesize,
                  timemodified: f.timemodified,
                });
              }
            }
          }
        }

        candidateFiles.sort((a, b) => b.score - a.score);

        const extractedDocuments = [];
        const warnings: StructuredWarning[] = [];
        const secrets = ctx.client.getKnownSecrets();
        for (const file of candidateFiles.slice(0, extractTopFiles)) {
          try {
            const result = await downloadAndExtractMoodleFile(ctx, {
              fileUrl: file.fileurl,
              filename: file.filename,
              courseId,
              courseName,
              sectionName: file.sectionName,
              moduleId: file.cmid,
              moduleName: file.moduleName,
              timeModified: file.timemodified,
              fileSize: file.filesize,
            });
            const { extracted, url: safeSourceUrl, cacheHit } = result;

            if (extracted.supported && extracted.kind === "text") {
              const chunks = chunkDocumentUnits(extracted.units, extracted.metadata, {
                maxCharsPerChunk: 2000,
                overlapChars: 150,
              });
              const selectedChunks =
                topic && topic.trim()
                  ? searchChunks(chunks, topic.trim(), 6)
                  : chunks.slice(0, 6);

              extractedDocuments.push({
                filename: file.filename,
                sectionName: file.sectionName,
                moduleName: file.moduleName,
                sourceUrl: safeSourceUrl,
                cacheHit,
                totalUnits: extracted.metadata.totalUnits ?? null,
                ...(extracted.metadata.totalPages !== undefined
                  ? { totalPages: extracted.metadata.totalPages }
                  : {}),
                ...(extracted.metadata.totalSlides !== undefined
                  ? { totalSlides: extracted.metadata.totalSlides }
                  : {}),
                unitType: extracted.metadata.unitType ?? null,
                truncated: selectedChunks.length < chunks.length,
                excerptChunks: selectedChunks.map((ch) => ({
                  unitLabel: ch.unitLabel,
                  unitNumber: ch.unitNumber,
                  text: ch.text,
                })),
              });
            }
          } catch (err) {
            const warning = toStructuredWarning(
              err,
              { scope: "file_download", itemId: file.cmid, itemName: file.filename },
              secrets
            );
            warnings.push(warning);
            extractedDocuments.push({
              filename: file.filename,
              sectionName: file.sectionName,
              moduleName: file.moduleName,
              extractionError: warning.message,
              warning,
            });
          }
        }

        return toolSuccess(
          {
            courseId,
            courseName,
            topic: topic ?? null,
            sectionNumber: sectionNumber ?? null,
            sectionSummaries,
            availableFiles: candidateFiles.map((f) => ({
              filename: f.filename,
              sectionName: f.sectionName,
              moduleName: f.moduleName,
              mimetype: f.mimetype,
              fileurl: sanitizeMoodleUrl(f.fileurl) ?? null,
            })),
            extractedDocuments,
            ...(warnings.length > 0 ? { warnings } : {}),
          },
          secrets
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_course_learning_objectives",
    {
      title: "Get Course Learning Objectives",
      description:
        "Retrieve explicit learning objectives or outcomes from a course's summary, syllabus modules, and section summaries. Reports clearly when objectives are not explicitly listed rather than fabricating them.",
      inputSchema: {
        courseId: z.number().int().positive().describe("Moodle course ID."),
      },
    },
    async ({ courseId }) => {
      try {
        const courses = await fetchEnrolledCourses(ctx);
        const course = courses.find((c) => c.id === courseId);
        if (!course) {
          return toolSuccess({
            found: false,
            courseId,
            message: `Course ID ${courseId} was not found among your enrolled courses.`,
          });
        }

        const sections = await ctx.client.call<MoodleCourseSection[]>(
          "core_course_get_contents",
          { courseid: courseId }
        );

        const objectiveRegex =
          /(learning\s+objectives?|learning\s+outcomes?|course\s+objectives?|aims|syllabus|by\s+the\s+end\s+of\s+this)/i;

        const explicitSources: Array<{
          source: string;
          text: string;
          url?: string | null;
        }> = [];

        const courseSummary = htmlToPlainText(course.summary);
        if (courseSummary && objectiveRegex.test(courseSummary)) {
          explicitSources.push({
            source: "Course Summary",
            text: courseSummary,
            url: getCourseViewUrl(ctx.client.config.moodleBaseUrl, course.id),
          });
        }

        for (const sec of Array.isArray(sections) ? sections : []) {
          const secSummary = htmlToPlainText(sec.summary);
          if (secSummary && objectiveRegex.test(`${sec.name} ${secSummary}`)) {
            explicitSources.push({
              source: `Section ${sec.section}: ${sec.name}`,
              text: secSummary,
            });
          }
          for (const mod of sec.modules ?? []) {
            const modDesc = htmlToPlainText(mod.description);
            if (objectiveRegex.test(`${mod.name} ${modDesc}`)) {
              explicitSources.push({
                source: `Module (${sec.name}): ${mod.name}`,
                text: modDesc || mod.name,
                url: sanitizeMoodleUrl(mod.url) ?? null,
              });
            }
          }
        }

        return toolSuccess(
          {
            found: true,
            courseId,
            courseName: course.fullname,
            hasExplicitObjectives: explicitSources.length > 0,
            explicitSources,
            note:
              explicitSources.length === 0
                ? "Moodle did not expose explicit learning objectives in the course or section text. Check attached syllabus PDFs if present, or label any inferred objectives clearly as AI-inferred."
                : "Extracted directly from Moodle course metadata.",
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );
}
