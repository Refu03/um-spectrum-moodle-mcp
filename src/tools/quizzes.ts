import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { type StructuredWarning, toStructuredWarning } from "../moodle/errors.js";
import type {
  MoodleQuiz,
  MoodleQuizBestGradeResponse,
  MoodleQuizzesResponse,
} from "../moodle/types.js";
import { htmlToPlainText } from "../moodle/validators.js";
import { daysUntil, formatMoodleTimestamp } from "../utils/dates.js";
import {
  fetchEnrolledCourses,
  indexCoursesById,
  type ToolContext,
  toolError,
  toolSuccess,
} from "./helpers.js";

function normalizeQuiz(quiz: MoodleQuiz, courseName: string, baseUrl: string, timezone: string) {
  return {
    quizId: quiz.id,
    cmid: quiz.coursemodule,
    courseId: quiz.course,
    courseName,
    name: quiz.name,
    description: htmlToPlainText(quiz.intro),
    openingDate: formatMoodleTimestamp(quiz.timeopen, timezone),
    closingDate: formatMoodleTimestamp(quiz.timeclose, timezone),
    daysUntilClose: quiz.timeclose && quiz.timeclose > 0 ? daysUntil(quiz.timeclose) : null,
    timeLimitSeconds: quiz.timelimit ?? 0,
    attemptsAllowed: quiz.attempts ?? 0,
    maxGrade: quiz.grade ?? null,
    sumGrades: quiz.sumgrades ?? null,
    visible: quiz.visible !== 0,
    quizUrl: `${baseUrl}/mod/quiz/view.php?id=${quiz.coursemodule}`,
  };
}

export function registerQuizTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "moodle_get_quizzes",
    {
      title: "Get Moodle Quizzes",
      description:
        "Retrieve quizzes across enrolled courses (or a specific course), including opening/closing dates, time limits, and attempt allowances.",
      inputSchema: {
        courseId: z.number().int().positive().optional().describe("Optional course ID filter."),
      },
    },
    async ({ courseId }) => {
      try {
        const courses = await fetchEnrolledCourses(ctx);
        const courseMap = indexCoursesById(courses);
        const res = await ctx.client.call<MoodleQuizzesResponse>(
          "mod_quiz_get_quizzes_by_courses",
          courseId !== undefined ? { courseids: [courseId] } : {}
        );
        const tz = ctx.client.config.defaultTimezone;

        const quizzes = (res.quizzes ?? []).map((q) =>
          normalizeQuiz(
            q,
            courseMap.get(q.course)?.fullname ?? `Course ${q.course}`,
            ctx.client.config.moodleBaseUrl,
            tz
          )
        );

        return toolSuccess(
          {
            timezone: tz,
            totalQuizzes: quizzes.length,
            quizzes,
            ...(res.warnings && res.warnings.length > 0 ? { moodleWarnings: res.warnings } : {}),
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_quiz_details",
    {
      title: "Get Quiz Details",
      description:
        "Retrieve detailed metadata and available best grade for a specific Moodle quiz.",
      inputSchema: {
        quizId: z.number().int().positive().describe("Moodle quiz instance ID."),
        courseId: z.number().int().positive().optional().describe("Optional course ID."),
      },
    },
    async ({ quizId, courseId }) => {
      try {
        const courses = await fetchEnrolledCourses(ctx);
        const courseMap = indexCoursesById(courses);
        const res = await ctx.client.call<MoodleQuizzesResponse>(
          "mod_quiz_get_quizzes_by_courses",
          courseId !== undefined ? { courseids: [courseId] } : {}
        );
        const quiz = (res.quizzes ?? []).find((q) => q.id === quizId);
        if (!quiz) {
          return toolSuccess({
            found: false,
            quizId,
            message: `Quiz ID ${quizId} was not found.`,
          });
        }

        const tz = ctx.client.config.defaultTimezone;
        const secrets = ctx.client.getKnownSecrets();
        const warnings: StructuredWarning[] = [];
        let bestGrade: MoodleQuizBestGradeResponse | null = null;
        if (await ctx.discovery.hasFunction("mod_quiz_get_user_best_grade")) {
          try {
            const userId = await ctx.discovery.getUserId();
            bestGrade = await ctx.client.call<MoodleQuizBestGradeResponse>(
              "mod_quiz_get_user_best_grade",
              { quizid: quizId, userid: userId }
            );
          } catch (err) {
            bestGrade = null;
            warnings.push(
              toStructuredWarning(
                err,
                { scope: "quiz_best_grade", itemId: quizId, itemName: quiz.name },
                secrets
              )
            );
          }
        }

        return toolSuccess(
          {
            found: true,
            timezone: tz,
            quiz: normalizeQuiz(
              quiz,
              courseMap.get(quiz.course)?.fullname ?? `Course ${quiz.course}`,
              ctx.client.config.moodleBaseUrl,
              tz
            ),
            bestGrade: bestGrade
              ? { hasGrade: bestGrade.hasgrade, grade: bestGrade.grade ?? null }
              : null,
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
    "moodle_get_quiz_grades",
    {
      title: "Get Quiz Grade",
      description: "Retrieve the authenticated student's best grade for a specific quiz.",
      inputSchema: {
        quizId: z.number().int().positive().describe("Moodle quiz instance ID."),
      },
    },
    async ({ quizId }) => {
      try {
        await ctx.discovery.assertFunctionAvailable("mod_quiz_get_user_best_grade");
        const userId = await ctx.discovery.getUserId();
        const res = await ctx.client.call<MoodleQuizBestGradeResponse>(
          "mod_quiz_get_user_best_grade",
          { quizid: quizId, userid: userId }
        );
        return toolSuccess(
          {
            quizId,
            hasGrade: res.hasgrade,
            grade: res.hasgrade ? res.grade ?? null : null,
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_upcoming_exams",
    {
      title: "Get Upcoming Quizzes and Potential Exams",
      description:
        "Identify upcoming quizzes and examination-like activities with future open or close dates. Clearly distinguishes formal exam-named activities from general quizzes.",
      inputSchema: {
        daysAhead: z.number().int().min(1).max(365).default(60),
        courseId: z.number().int().positive().optional(),
      },
    },
    async ({ daysAhead, courseId }) => {
      try {
        const courses = await fetchEnrolledCourses(ctx);
        const courseMap = indexCoursesById(courses);
        const res = await ctx.client.call<MoodleQuizzesResponse>(
          "mod_quiz_get_quizzes_by_courses",
          courseId !== undefined ? { courseids: [courseId] } : {}
        );

        const tz = ctx.client.config.defaultTimezone;
        const now = Math.floor(Date.now() / 1000);
        const cutoff = now + daysAhead * 86400;
        const examKeywordRe = /\b(exam|midterm|final|test|assessment)\b/i;

        const upcoming = (res.quizzes ?? [])
          .filter((q) => {
            const openInRange = q.timeopen && q.timeopen >= now && q.timeopen <= cutoff;
            const closeInRange = q.timeclose && q.timeclose >= now && q.timeclose <= cutoff;
            return Boolean(openInRange || closeInRange);
          })
          .map((q) => {
            const norm = normalizeQuiz(
              q,
              courseMap.get(q.course)?.fullname ?? `Course ${q.course}`,
              ctx.client.config.moodleBaseUrl,
              tz
            );
            const isLikelyExam = examKeywordRe.test(`${q.name} ${norm.description}`);
            return {
              ...norm,
              isLikelyFormalExam: isLikelyExam,
              classificationNote: isLikelyExam
                ? "Title/description contains examination keywords; verify official exam timetable."
                : "Moodle quiz activity (not confirmed as a formal examination).",
            };
          });

        return toolSuccess(
          {
            timezone: tz,
            daysAhead,
            note: "Moodle exposes quizzes generically; formal university exams may also appear in course announcements or external timetables.",
            totalUpcoming: upcoming.length,
            items: upcoming,
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );
}
