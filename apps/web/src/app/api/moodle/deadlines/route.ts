import type {
  MoodleAssignmentsResponse,
  MoodleCalendarEventsResponse,
  MoodleCourse,
  MoodleQuizzesResponse,
  MoodleSubmissionStatusResponse,
} from "@moodle-core/moodle/types.js";
import { htmlToPlainText } from "@moodle-core/moodle/validators.js";
import { daysUntil, formatMoodleTimestamp } from "@moodle-core/utils/dates.js";
import { NextResponse } from "next/server";
import { getMoodleService } from "@/lib/moodle-service";

export async function GET() {
  const moodle = getMoodleService();
  if (!moodle.configured) {
    return NextResponse.json({ configured: false, error: moodle.error });
  }

  try {
    const tz = moodle.config.defaultTimezone;
    const now = Math.floor(Date.now() / 1000);
    const userId = await moodle.discovery.getUserId();

    const courses = await moodle.client.call<MoodleCourse[]>("core_enrol_get_users_courses", {
      userid: userId,
    });
    const courseMap = new Map((Array.isArray(courses) ? courses : []).map((c) => [c.id, c]));

    const assignRes = await moodle.client.call<MoodleAssignmentsResponse>(
      "mod_assign_get_assignments"
    );

    const assignments: Array<Record<string, unknown>> = [];
    const canSubStatus = await moodle.discovery.hasFunction("mod_assign_get_submission_status");

    for (const c of assignRes.courses ?? []) {
      for (const a of c.assignments ?? []) {
        let subStatus: string | null = null;
        let graded = false;
        let feedbackText: string | null = null;
        let gradeDisplay: string | null = null;

        if (canSubStatus) {
          try {
            const st = await moodle.client.call<MoodleSubmissionStatusResponse>(
              "mod_assign_get_submission_status",
              { assignid: a.id, userid: userId }
            );
            subStatus = st.lastattempt?.submission?.status ?? null;
            graded = st.lastattempt?.graded ?? false;
            gradeDisplay = st.feedback?.gradefordisplay
              ? htmlToPlainText(st.feedback.gradefordisplay)
              : null;
            const comments = (st.feedback?.plugins ?? []).flatMap((p) =>
              (p.editorfields ?? []).map((ef) => htmlToPlainText(ef.text))
            );
            feedbackText = comments.filter(Boolean).join("\n") || null;
          } catch {
            // Optional
          }
        }

        const isPast = a.duedate > 0 && a.duedate < now;
        const state = graded
          ? "graded"
          : subStatus === "submitted"
          ? "submitted_awaiting_grading"
          : isPast
          ? "overdue"
          : "upcoming";

        assignments.push({
          id: a.id,
          cmid: a.cmid,
          courseId: c.id,
          courseName: c.fullname,
          name: a.name,
          description: htmlToPlainText(a.intro),
          dueDate: formatMoodleTimestamp(a.duedate, tz),
          dueUnix: a.duedate,
          cutOffDate: formatMoodleTimestamp(a.cutoffdate, tz),
          daysRemaining: a.duedate > 0 ? daysUntil(a.duedate, now) : null,
          maxGrade: a.grade,
          submissionStatus: subStatus,
          graded,
          state,
          gradeDisplay,
          feedbackText,
          url: `${moodle.config.moodleBaseUrl}/mod/assign/view.php?id=${a.cmid}`,
        });
      }
    }

    assignments.sort((a, b) => ((a.dueUnix as number) || 9e12) - ((b.dueUnix as number) || 9e12));

    let quizzes: Array<Record<string, unknown>> = [];
    try {
      const quizRes = await moodle.client.call<MoodleQuizzesResponse>(
        "mod_quiz_get_quizzes_by_courses"
      );
      quizzes = (quizRes.quizzes ?? []).map((q) => ({
        id: q.id,
        cmid: q.coursemodule,
        courseId: q.course,
        courseName: courseMap.get(q.course)?.fullname ?? `Course ${q.course}`,
        name: q.name,
        openingDate: formatMoodleTimestamp(q.timeopen, tz),
        closingDate: formatMoodleTimestamp(q.timeclose, tz),
        timeLimitSeconds: q.timelimit ?? 0,
        isLikelyExam: /\b(exam|midterm|final|test)\b/i.test(q.name),
        url: `${moodle.config.moodleBaseUrl}/mod/quiz/view.php?id=${q.coursemodule}`,
      }));
    } catch {
      // Optional
    }

    let calendarEvents: Array<Record<string, unknown>> = [];
    try {
      const calRes = await moodle.client.call<MoodleCalendarEventsResponse>(
        "core_calendar_get_calendar_events",
        {
          options: {
            timestart: now - 7 * 86400,
            timeend: now + 60 * 86400,
            userevents: 1,
            siteevents: 1,
            ignorehidden: 1,
          },
        }
      );
      calendarEvents = (calRes.events ?? []).map((e) => ({
        id: e.id,
        name: e.name,
        eventType: e.eventtype,
        courseId: e.courseid ?? null,
        startTime: formatMoodleTimestamp(e.timestart, tz),
        startUnix: e.timestart,
      }));
    } catch {
      // Optional
    }

    return NextResponse.json({
      configured: true,
      timezone: tz,
      assignments,
      quizzes,
      calendarEvents,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load deadlines" },
      { status: 502 }
    );
  }
}
