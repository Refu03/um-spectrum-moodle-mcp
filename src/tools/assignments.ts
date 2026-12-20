import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { type StructuredWarning, toStructuredWarning } from "../moodle/errors.js";
import type {
  MoodleAssignment,
  MoodleAssignmentsResponse,
  MoodleSubmissionStatusResponse,
} from "../moodle/types.js";
import { htmlToPlainText } from "../moodle/validators.js";
import { daysUntil, formatMoodleTimestamp } from "../utils/dates.js";
import { paginate } from "../utils/pagination.js";
import { sanitizeMoodleUrl, type ToolContext, toolError, toolSuccess } from "./helpers.js";

function getAssignmentUrl(baseUrl: string, cmid: number): string {
  return `${baseUrl}/mod/assign/view.php?id=${cmid}`;
}

function normalizeAssignment(
  a: MoodleAssignment,
  courseName: string,
  baseUrl: string,
  timezone: string,
  submission?: MoodleSubmissionStatusResponse | null
) {
  const lastAttempt = submission?.lastattempt;
  const subStatus = lastAttempt?.submission?.status ?? null;
  const gradingStatus = lastAttempt?.submission?.gradingstatus ?? null;
  const graded = lastAttempt?.graded ?? false;
  const feedbackAvailable = Boolean(
    submission?.feedback?.gradefordisplay ||
      (submission?.feedback?.plugins && submission.feedback.plugins.length > 0)
  );

  const effectiveDueDate = lastAttempt?.extensionduedate || a.duedate;

  return {
    assignmentId: a.id,
    cmid: a.cmid,
    courseId: a.course,
    courseName,
    name: a.name,
    description: htmlToPlainText(a.intro),
    instructions: htmlToPlainText(a.activity),
    openingDate: formatMoodleTimestamp(a.allowsubmissionsfromdate, timezone),
    dueDate: formatMoodleTimestamp(a.duedate, timezone),
    extensionDueDate: lastAttempt?.extensionduedate
      ? formatMoodleTimestamp(lastAttempt.extensionduedate, timezone)
      : null,
    cutOffDate: formatMoodleTimestamp(a.cutoffdate, timezone),
    daysUntilDue: effectiveDueDate > 0 ? daysUntil(effectiveDueDate) : null,
    maxGrade: a.grade,
    submissionStatus: subStatus,
    gradingStatus,
    graded,
    feedbackAvailable,
    assignmentUrl: getAssignmentUrl(baseUrl, a.cmid),
    attachments: [...(a.introattachments ?? []), ...(a.activityattachments ?? [])].map((f) => ({
      filename: f.filename,
      filesize: f.filesize,
      mimetype: f.mimetype ?? null,
      fileurl: sanitizeMoodleUrl(f.fileurl) ?? null,
    })),
  };
}

async function fetchSubmissionStatusSafe(
  ctx: ToolContext,
  assignId: number,
  userId: number,
  assignmentName?: string
): Promise<{
  status: MoodleSubmissionStatusResponse | null;
  warning?: StructuredWarning;
}> {
  if (!(await ctx.discovery.hasFunction("mod_assign_get_submission_status"))) {
    return { status: null };
  }
  try {
    const status = await ctx.client.call<MoodleSubmissionStatusResponse>(
      "mod_assign_get_submission_status",
      { assignid: assignId, userid: userId }
    );
    return { status };
  } catch (err) {
    return {
      status: null,
      warning: toStructuredWarning(
        err,
        { scope: "assignment_submission", itemId: assignId, itemName: assignmentName },
        ctx.client.getKnownSecrets()
      ),
    };
  }
}

export function registerAssignmentTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "moodle_get_assignments",
    {
      title: "Get Moodle Assignments",
      description:
        "Retrieve assignments across enrolled courses (or a specific course), including due dates, instructions, max grade, and submission/grading status where permitted.",
      inputSchema: {
        courseId: z.number().int().positive().optional().describe("Optional course ID filter."),
        includeSubmissionStatus: z
          .boolean()
          .default(true)
          .describe("Fetch per-assignment submission and grading status."),
      },
    },
    async ({ courseId, includeSubmissionStatus }) => {
      try {
        const params: Record<string, unknown> = {};
        if (courseId !== undefined) {
          params.courseids = [courseId];
        }

        const res = await ctx.client.call<MoodleAssignmentsResponse>(
          "mod_assign_get_assignments",
          params
        );
        const tz = ctx.client.config.defaultTimezone;
        const userId = includeSubmissionStatus ? await ctx.discovery.getUserId() : 0;

        const assignments = [];
        const warnings: StructuredWarning[] = [];
        for (const w of res.warnings ?? []) {
          warnings.push({
            scope: "assignments",
            itemId: w.itemid,
            code: "MOODLE_WARNING",
            moodleErrorCode: w.warningcode,
            message: w.message,
          });
        }
        for (const course of res.courses ?? []) {
          for (const a of course.assignments ?? []) {
            const subRes = includeSubmissionStatus
              ? await fetchSubmissionStatusSafe(ctx, a.id, userId, a.name)
              : { status: null };
            if (subRes.warning) warnings.push(subRes.warning);
            assignments.push(
              normalizeAssignment(
                a,
                course.fullname,
                ctx.client.config.moodleBaseUrl,
                tz,
                subRes.status
              )
            );
          }
        }

        return toolSuccess(
          {
            timezone: tz,
            totalAssignments: assignments.length,
            assignments,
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
    "moodle_get_assignment_details",
    {
      title: "Get Assignment Details",
      description:
        "Retrieve detailed information, instructions, attachments, and submission status for a single assignment by assignment ID (and optional course ID).",
      inputSchema: {
        assignmentId: z.number().int().positive().describe("Moodle assignment instance ID."),
        courseId: z.number().int().positive().optional().describe("Optional course ID."),
      },
    },
    async ({ assignmentId, courseId }) => {
      try {
        const res = await ctx.client.call<MoodleAssignmentsResponse>(
          "mod_assign_get_assignments",
          courseId !== undefined ? { courseids: [courseId] } : {}
        );
        const tz = ctx.client.config.defaultTimezone;
        const userId = await ctx.discovery.getUserId();

        for (const course of res.courses ?? []) {
          const found = (course.assignments ?? []).find((a) => a.id === assignmentId);
          if (found) {
            const subRes = await fetchSubmissionStatusSafe(ctx, found.id, userId, found.name);
            return toolSuccess(
              {
                found: true,
                timezone: tz,
                assignment: normalizeAssignment(
                  found,
                  course.fullname,
                  ctx.client.config.moodleBaseUrl,
                  tz,
                  subRes.status
                ),
                ...(subRes.warning ? { warnings: [subRes.warning] } : {}),
              },
              ctx.client.getKnownSecrets()
            );
          }
        }

        return toolSuccess(
          {
            found: false,
            assignmentId,
            message: `Assignment ID ${assignmentId} was not found.`,
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_assignment_submissions",
    {
      title: "Get Assignment Submission Status",
      description:
        "Retrieve the authenticated student's own submission status, attempt number, lock state, and grading status for an assignment.",
      inputSchema: {
        assignmentId: z.number().int().positive().describe("Moodle assignment instance ID."),
      },
    },
    async ({ assignmentId }) => {
      try {
        await ctx.discovery.assertFunctionAvailable("mod_assign_get_submission_status");
        const userId = await ctx.discovery.getUserId();
        const tz = ctx.client.config.defaultTimezone;
        const status = await ctx.client.call<MoodleSubmissionStatusResponse>(
          "mod_assign_get_submission_status",
          { assignid: assignmentId, userid: userId }
        );

        const sub = status.lastattempt?.submission;
        return toolSuccess(
          {
            assignmentId,
            timezone: tz,
            submission: sub
              ? {
                  id: sub.id,
                  attemptNumber: sub.attemptnumber,
                  status: sub.status,
                  gradingStatus: sub.gradingstatus ?? null,
                  timeCreated: formatMoodleTimestamp(sub.timecreated, tz),
                  timeModified: formatMoodleTimestamp(sub.timemodified, tz),
                }
              : null,
            locked: status.lastattempt?.locked ?? null,
            graded: status.lastattempt?.graded ?? null,
            extensionDueDate: status.lastattempt?.extensionduedate
              ? formatMoodleTimestamp(status.lastattempt.extensionduedate, tz)
              : null,
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_assignment_feedback",
    {
      title: "Get Assignment Feedback",
      description:
        "Retrieve lecturer feedback comments and marks for the authenticated student's assignment submission, where available.",
      inputSchema: {
        assignmentId: z.number().int().positive().describe("Moodle assignment instance ID."),
      },
    },
    async ({ assignmentId }) => {
      try {
        await ctx.discovery.assertFunctionAvailable("mod_assign_get_submission_status");
        const userId = await ctx.discovery.getUserId();
        const tz = ctx.client.config.defaultTimezone;
        const status = await ctx.client.call<MoodleSubmissionStatusResponse>(
          "mod_assign_get_submission_status",
          { assignid: assignmentId, userid: userId }
        );

        const fb = status.feedback;
        const comments = (fb?.plugins ?? []).flatMap((plugin) =>
          (plugin.editorfields ?? []).map((ef) => ({
            plugin: plugin.name,
            field: ef.description || ef.name,
            text: htmlToPlainText(ef.text),
          }))
        );

        return toolSuccess(
          {
            assignmentId,
            timezone: tz,
            hasFeedback: Boolean(fb?.gradefordisplay || comments.length > 0),
            gradeForDisplay: fb?.gradefordisplay ? htmlToPlainText(fb.gradefordisplay) : null,
            rawGrade: fb?.grade?.grade ?? null,
            gradedDate: formatMoodleTimestamp(fb?.gradeddate, tz),
            comments,
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_upcoming_deadlines",
    {
      title: "Get Upcoming Assignment Deadlines",
      description:
        "Retrieve upcoming assignment deadlines within a specified number of days, sorted by due date with days-remaining calculations.",
      inputSchema: {
        daysAhead: z.number().int().min(1).max(365).default(30).describe("Lookahead window in days."),
        courseId: z.number().int().positive().optional().describe("Optional course ID filter."),
        includeSubmitted: z
          .boolean()
          .default(true)
          .describe("Include assignments already marked as submitted."),
        page: z.number().int().min(1).default(1),
        perPage: z.number().int().min(1).max(100).default(25),
      },
    },
    async ({ daysAhead, courseId, includeSubmitted, page, perPage }) => {
      try {
        const res = await ctx.client.call<MoodleAssignmentsResponse>(
          "mod_assign_get_assignments",
          courseId !== undefined ? { courseids: [courseId] } : {}
        );
        const tz = ctx.client.config.defaultTimezone;
        const userId = await ctx.discovery.getUserId();
        const now = Math.floor(Date.now() / 1000);
        const cutoff = now + daysAhead * 86400;

        const upcoming = [];
        const warnings: StructuredWarning[] = [];
        for (const course of res.courses ?? []) {
          for (const a of course.assignments ?? []) {
            const subRes = await fetchSubmissionStatusSafe(ctx, a.id, userId, a.name);
            if (subRes.warning) warnings.push(subRes.warning);
            const sub = subRes.status;
            const effectiveDue = sub?.lastattempt?.extensionduedate || a.duedate;
            if (!effectiveDue || effectiveDue < now || effectiveDue > cutoff) {
              continue;
            }
            const norm = normalizeAssignment(
              a,
              course.fullname,
              ctx.client.config.moodleBaseUrl,
              tz,
              sub
            );
            if (!includeSubmitted && norm.submissionStatus === "submitted") {
              continue;
            }
            upcoming.push({ ...norm, _sortDue: effectiveDue });
          }
        }

        upcoming.sort((a, b) => a._sortDue - b._sortDue);
        const cleaned = upcoming.map(({ _sortDue, ...rest }) => rest);
        const paged = paginate(cleaned, page, perPage);

        return toolSuccess(
          {
            timezone: tz,
            daysAhead,
            ...paged,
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
    "moodle_get_overdue_assignments",
    {
      title: "Get Overdue Assignments",
      description:
        "Identify assignments whose due date has passed and distinguish overdue/unsubmitted, submitted awaiting grading, and graded assignments.",
      inputSchema: {
        courseId: z.number().int().positive().optional().describe("Optional course ID filter."),
      },
    },
    async ({ courseId }) => {
      try {
        const res = await ctx.client.call<MoodleAssignmentsResponse>(
          "mod_assign_get_assignments",
          courseId !== undefined ? { courseids: [courseId] } : {}
        );
        const tz = ctx.client.config.defaultTimezone;
        const userId = await ctx.discovery.getUserId();
        const now = Math.floor(Date.now() / 1000);

        const overdueUnsubmitted = [];
        const submittedAwaitingGrading = [];
        const pastAndGraded = [];
        const warnings: StructuredWarning[] = [];

        for (const course of res.courses ?? []) {
          for (const a of course.assignments ?? []) {
            const subRes = await fetchSubmissionStatusSafe(ctx, a.id, userId, a.name);
            if (subRes.warning) warnings.push(subRes.warning);
            const sub = subRes.status;
            const effectiveDue = sub?.lastattempt?.extensionduedate || a.duedate;
            if (!effectiveDue || effectiveDue >= now) {
              continue;
            }
            const norm = normalizeAssignment(
              a,
              course.fullname,
              ctx.client.config.moodleBaseUrl,
              tz,
              sub
            );

            if (norm.graded) {
              pastAndGraded.push(norm);
            } else if (norm.submissionStatus === "submitted") {
              submittedAwaitingGrading.push(norm);
            } else {
              overdueUnsubmitted.push(norm);
            }
          }
        }

        return toolSuccess(
          {
            timezone: tz,
            counts: {
              overdueUnsubmitted: overdueUnsubmitted.length,
              submittedAwaitingGrading: submittedAwaitingGrading.length,
              pastAndGraded: pastAndGraded.length,
            },
            overdueUnsubmitted,
            submittedAwaitingGrading,
            pastAndGraded,
            ...(warnings.length > 0 ? { warnings } : {}),
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );
}
