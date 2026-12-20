import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { type StructuredWarning, toStructuredWarning } from "../moodle/errors.js";
import type {
  MoodleGradeItem,
  MoodleGradeItemsResponse,
  MoodleOverviewGradesResponse,
} from "../moodle/types.js";
import { htmlToPlainText } from "../moodle/validators.js";
import { formatMoodleTimestamp } from "../utils/dates.js";
import {
  fetchEnrolledCourses,
  indexCoursesById,
  type ToolContext,
  toolError,
  toolSuccess,
} from "./helpers.js";

function normalizeGradeItem(item: MoodleGradeItem, timezone: string) {
  const hasRawGrade = item.graderaw !== null && item.graderaw !== undefined;
  const max = item.grademax ?? null;
  const computedPercentage =
    hasRawGrade && max !== null && max > 0
      ? Math.round((Number(item.graderaw) / max) * 10000) / 100
      : null;

  return {
    id: item.id,
    itemName: item.itemname,
    itemType: item.itemtype,
    itemModule: item.itemmodule,
    itemInstance: item.iteminstance,
    cmid: item.cmid ?? null,
    rawGrade: hasRawGrade ? item.graderaw : null,
    gradeMin: item.grademin ?? null,
    gradeMax: max,
    gradeFormatted: item.gradeformatted ? htmlToPlainText(item.gradeformatted) : null,
    percentageFormatted: item.percentageformatted
      ? htmlToPlainText(item.percentageformatted)
      : null,
    computedPercentage,
    weightRaw: item.weightraw ?? null,
    weightFormatted: item.weightformatted ? htmlToPlainText(item.weightformatted) : null,
    feedback: item.feedback ? htmlToPlainText(item.feedback) : null,
    dateSubmitted: formatMoodleTimestamp(item.gradedatesubmitted, timezone),
    dateGraded: formatMoodleTimestamp(item.gradedategraded, timezone),
    hidden: Boolean(item.gradeishidden || item.gradehiddenbydate),
  };
}

export function registerGradeTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "moodle_get_my_grades",
    {
      title: "Get My Course Grades Overview",
      description:
        "Retrieve available final/overall course grades across all enrolled courses using gradereport_overview_get_course_grades.",
      inputSchema: {},
    },
    async () => {
      try {
        const userId = await ctx.discovery.getUserId();
        const courses = await fetchEnrolledCourses(ctx);
        const courseMap = indexCoursesById(courses);

        const res = await ctx.client.call<MoodleOverviewGradesResponse>(
          "gradereport_overview_get_course_grades",
          { userid: userId }
        );

        const grades = (res.grades ?? []).map((g) => {
          const course = courseMap.get(g.courseid);
          return {
            courseId: g.courseid,
            courseName: course?.fullname ?? `Course ${g.courseid}`,
            courseShortname: course?.shortname ?? null,
            grade: g.grade ? htmlToPlainText(g.grade) : null,
            rawGrade: g.rawgrade,
            rank: g.rank ?? null,
          };
        });

        return toolSuccess(
          {
            totalCourses: grades.length,
            grades,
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
    "moodle_get_course_grades",
    {
      title: "Get Course Grade Items",
      description:
        "Retrieve detailed gradebook items (assignments, quizzes, course total, weights, feedback) for a single course.",
      inputSchema: {
        courseId: z.number().int().positive().describe("Moodle course ID."),
      },
    },
    async ({ courseId }) => {
      try {
        const userId = await ctx.discovery.getUserId();
        const tz = ctx.client.config.defaultTimezone;
        const res = await ctx.client.call<MoodleGradeItemsResponse>(
          "gradereport_user_get_grade_items",
          { courseid: courseId, userid: userId }
        );

        const userGrade = (res.usergrades ?? [])[0];
        const items = (userGrade?.gradeitems ?? []).map((item) =>
          normalizeGradeItem(item, tz)
        );

        return toolSuccess(
          {
            courseId,
            timezone: tz,
            totalItems: items.length,
            gradeItems: items,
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
    "moodle_get_assignment_grades",
    {
      title: "Get Assignment Grades",
      description:
        "Retrieve available gradebook entries specifically for assignment modules across one or all enrolled courses.",
      inputSchema: {
        courseId: z.number().int().positive().optional().describe("Optional course ID filter."),
      },
    },
    async ({ courseId }) => {
      try {
        const userId = await ctx.discovery.getUserId();
        const tz = ctx.client.config.defaultTimezone;
        const courses = await fetchEnrolledCourses(ctx);
        const targets = courseId ? courses.filter((c) => c.id === courseId) : courses;

        const results = [];
        const warnings: StructuredWarning[] = [];
        const secrets = ctx.client.getKnownSecrets();
        for (const c of targets) {
          try {
            const res = await ctx.client.call<MoodleGradeItemsResponse>(
              "gradereport_user_get_grade_items",
              { courseid: c.id, userid: userId }
            );
            const items = (res.usergrades?.[0]?.gradeitems ?? [])
              .filter((i) => i.itemmodule === "assign")
              .map((i) => ({
                courseId: c.id,
                courseName: c.fullname,
                ...normalizeGradeItem(i, tz),
              }));
            results.push(...items);
          } catch (err) {
            warnings.push(
              toStructuredWarning(
                err,
                { scope: "course_grades", itemId: c.id, itemName: c.fullname },
                secrets
              )
            );
          }
        }

        return toolSuccess(
          {
            timezone: tz,
            totalAssignmentGrades: results.length,
            assignmentGrades: results,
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
    "moodle_get_grade_report",
    {
      title: "Get Grade Report",
      description:
        "Retrieve full grade report items across all enrolled courses (or a specific course) where permitted.",
      inputSchema: {
        courseId: z.number().int().positive().optional().describe("Optional course ID filter."),
      },
    },
    async ({ courseId }) => {
      try {
        const userId = await ctx.discovery.getUserId();
        const tz = ctx.client.config.defaultTimezone;
        const courses = await fetchEnrolledCourses(ctx);
        const targets = courseId ? courses.filter((c) => c.id === courseId) : courses;

        const reports = [];
        const warnings: StructuredWarning[] = [];
        const secrets = ctx.client.getKnownSecrets();
        for (const c of targets) {
          try {
            const res = await ctx.client.call<MoodleGradeItemsResponse>(
              "gradereport_user_get_grade_items",
              { courseid: c.id, userid: userId }
            );
            const items = (res.usergrades?.[0]?.gradeitems ?? []).map((i) =>
              normalizeGradeItem(i, tz)
            );
            reports.push({
              courseId: c.id,
              courseName: c.fullname,
              courseShortname: c.shortname,
              accessible: true,
              gradeItems: items,
            });
          } catch (err) {
            const warning = toStructuredWarning(
              err,
              { scope: "course_grades", itemId: c.id, itemName: c.fullname },
              secrets
            );
            warnings.push(warning);
            reports.push({
              courseId: c.id,
              courseName: c.fullname,
              courseShortname: c.shortname,
              accessible: false,
              warning,
              gradeItems: [],
            });
          }
        }

        return toolSuccess(
          {
            timezone: tz,
            courseCount: reports.length,
            reports,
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
    "moodle_analyse_academic_performance",
    {
      title: "Analyse Academic Performance",
      description:
        "Analyse available Moodle grades across courses: raw marks vs percentages, graded vs ungraded items, weighted averages only when Moodle supplies weights, and courses needing attention. Never fabricates missing grades or treats ungraded items as zero.",
      inputSchema: {
        courseId: z.number().int().positive().optional().describe("Optional course ID filter."),
      },
    },
    async ({ courseId }) => {
      try {
        const userId = await ctx.discovery.getUserId();
        const tz = ctx.client.config.defaultTimezone;
        const courses = await fetchEnrolledCourses(ctx);
        const targets = courseId ? courses.filter((c) => c.id === courseId) : courses;

        const courseAnalyses = [];
        const warnings: StructuredWarning[] = [];
        const secrets = ctx.client.getKnownSecrets();

        for (const c of targets) {
          let items: MoodleGradeItem[] = [];
          try {
            const res = await ctx.client.call<MoodleGradeItemsResponse>(
              "gradereport_user_get_grade_items",
              { courseid: c.id, userid: userId }
            );
            items = res.usergrades?.[0]?.gradeitems ?? [];
          } catch (err) {
            const warning = toStructuredWarning(
              err,
              { scope: "course_grades", itemId: c.id, itemName: c.fullname },
              secrets
            );
            warnings.push(warning);
            courseAnalyses.push({
              courseId: c.id,
              courseName: c.fullname,
              accessible: false,
              note: "Gradebook is hidden or not accessible via API for this course.",
              warning,
            });
            continue;
          }

          const courseTotal = items.find((i) => i.itemtype === "course");
          const assessments = items.filter(
            (i) => i.itemtype === "mod" || i.itemtype === "manual"
          );

          const graded = assessments.filter(
            (i) => i.graderaw !== null && i.graderaw !== undefined && (i.grademax ?? 0) > 0
          );
          const ungraded = assessments.filter(
            (i) => i.graderaw === null || i.graderaw === undefined
          );

          // Simple unweighted mean of graded items (explicitly labeled as estimated)
          const gradedPercentages = graded.map(
            (i) => (Number(i.graderaw) / Number(i.grademax)) * 100
          );
          const estimatedUnweightedMeanPct =
            gradedPercentages.length > 0
              ? Math.round(
                  (gradedPercentages.reduce((sum, p) => sum + p, 0) / gradedPercentages.length) *
                    100
                ) / 100
              : null;

          // Weighted calculation ONLY if Moodle exposes weightraw > 0 on graded items
          const weightedItems = graded.filter(
            (i) => typeof i.weightraw === "number" && i.weightraw > 0
          );
          let estimatedWeightedPct: number | null = null;
          let weightCoveragePct = 0;

          if (weightedItems.length > 0) {
            const totalWeight = weightedItems.reduce((s, i) => s + (i.weightraw ?? 0), 0);
            weightCoveragePct = Math.round(totalWeight * 10000) / 100;
            if (totalWeight > 0) {
              const weightedSum = weightedItems.reduce(
                (s, i) =>
                  s + ((Number(i.graderaw) / Number(i.grademax)) * 100) * (i.weightraw ?? 0),
                0
              );
              estimatedWeightedPct = Math.round((weightedSum / totalWeight) * 100) / 100;
            }
          }

          courseAnalyses.push({
            courseId: c.id,
            courseName: c.fullname,
            accessible: true,
            officialCourseTotal: courseTotal
              ? normalizeGradeItem(courseTotal, tz)
              : null,
            counts: {
              totalAssessments: assessments.length,
              gradedCount: graded.length,
              ungradedCount: ungraded.length,
            },
            estimates: {
              disclaimer:
                "Estimated from currently graded Moodle items only; ungraded items are NOT counted as zero. Not an official institutional GPA.",
              estimatedUnweightedMeanPercentage: estimatedUnweightedMeanPct,
              estimatedWeightedPercentageFromExposedWeights: estimatedWeightedPct,
              exposedWeightCoveragePercentage: weightCoveragePct,
            },
            gradedItems: graded.map((i) => normalizeGradeItem(i, tz)),
            ungradedItems: ungraded.map((i) => ({
              id: i.id,
              itemName: i.itemname,
              itemModule: i.itemmodule,
              gradeMax: i.grademax ?? null,
            })),
          });
        }

        return toolSuccess(
          {
            timezone: tz,
            rulesApplied: [
              "No missing grades fabricated",
              "Ungraded assessments are excluded from averages (never treated as zero)",
              "Raw marks and percentages are reported separately",
              "Weights are applied only when Moodle exposes weightraw",
              "No official cumulative GPA is claimed",
            ],
            courses: courseAnalyses,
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
