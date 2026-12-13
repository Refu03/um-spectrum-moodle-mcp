import type {
  MoodleAssignmentsResponse,
  MoodleCalendarEventsResponse,
  MoodleCourse,
  MoodleCourseSection,
  MoodleForum,
  MoodleForumDiscussionsResponse,
  MoodleGradeItemsResponse,
  MoodleQuizzesResponse,
} from "@moodle-core/moodle/types.js";
import { htmlToPlainText } from "@moodle-core/moodle/validators.js";
import { daysUntil, formatMoodleTimestamp } from "@moodle-core/utils/dates.js";
import { NextResponse } from "next/server";
import { getMoodleService } from "@/lib/moodle-service";

export async function GET(
  _req: Request,
  context: { params: Promise<{ courseId: string }> }
) {
  const { courseId: rawId } = await context.params;
  const courseId = Number(rawId);
  if (!Number.isInteger(courseId) || courseId <= 0) {
    return NextResponse.json({ error: "Invalid courseId" }, { status: 400 });
  }

  const moodle = getMoodleService();
  if (!moodle.configured) {
    return NextResponse.json({ configured: false, error: moodle.error }, { status: 400 });
  }

  try {
    const tz = moodle.config.defaultTimezone;
    const userId = await moodle.discovery.getUserId();
    const courses = await moodle.client.call<MoodleCourse[]>("core_enrol_get_users_courses", {
      userid: userId,
    });
    const course = (Array.isArray(courses) ? courses : []).find((c) => c.id === courseId);
    if (!course) {
      return NextResponse.json({ error: "Course not found in your enrolments" }, { status: 404 });
    }

    const sectionsRaw = await moodle.client.call<MoodleCourseSection[]>(
      "core_course_get_contents",
      { courseid: courseId }
    );
    const sections = (Array.isArray(sectionsRaw) ? sectionsRaw : []).map((s) => ({
      id: s.id,
      sectionNumber: s.section,
      name: s.name,
      summary: htmlToPlainText(s.summary),
      visible: s.visible !== 0 && s.uservisible !== false,
      modules: (s.modules ?? []).map((m) => ({
        cmid: m.id,
        instanceId: m.instance ?? null,
        name: m.name,
        modname: m.modname,
        description: htmlToPlainText(m.description),
        url: m.url ?? null,
        visible: m.visible !== 0 && m.uservisible !== false,
        files: (m.contents ?? []).map((f) => ({
          filename: f.filename,
          filesize: f.filesize,
          mimetype: f.mimetype ?? null,
          fileurl: f.fileurl ?? null,
          timeModified: formatMoodleTimestamp(f.timemodified, tz),
        })),
      })),
    }));

    // Learning objectives extracted strictly from Moodle text
    const objRegex =
      /(learning\s+objectives?|learning\s+outcomes?|course\s+objectives?|aims|syllabus|by\s+the\s+end\s+of\s+this)/i;
    const explicitObjectives: Array<{ source: string; text: string }> = [];
    const courseSummary = htmlToPlainText(course.summary);
    if (courseSummary && objRegex.test(courseSummary)) {
      explicitObjectives.push({ source: "Course Summary", text: courseSummary });
    }
    for (const s of sections) {
      if (s.summary && objRegex.test(`${s.name} ${s.summary}`)) {
        explicitObjectives.push({ source: `Section ${s.sectionNumber}: ${s.name}`, text: s.summary });
      }
    }

    // Assignments
    let assignments: Array<Record<string, unknown>> = [];
    try {
      const assignRes = await moodle.client.call<MoodleAssignmentsResponse>(
        "mod_assign_get_assignments",
        { courseids: [courseId] }
      );
      assignments = (assignRes.courses?.[0]?.assignments ?? []).map((a) => ({
        id: a.id,
        cmid: a.cmid,
        name: a.name,
        description: htmlToPlainText(a.intro),
        dueDate: formatMoodleTimestamp(a.duedate, tz),
        daysRemaining: a.duedate > 0 ? daysUntil(a.duedate) : null,
        maxGrade: a.grade,
        url: `${moodle.config.moodleBaseUrl}/mod/assign/view.php?id=${a.cmid}`,
      }));
    } catch {
      // Optional
    }

    // Quizzes
    let quizzes: Array<Record<string, unknown>> = [];
    try {
      const quizRes = await moodle.client.call<MoodleQuizzesResponse>(
        "mod_quiz_get_quizzes_by_courses",
        { courseids: [courseId] }
      );
      quizzes = (quizRes.quizzes ?? []).map((q) => ({
        id: q.id,
        cmid: q.coursemodule,
        name: q.name,
        openingDate: formatMoodleTimestamp(q.timeopen, tz),
        closingDate: formatMoodleTimestamp(q.timeclose, tz),
        timeLimitSeconds: q.timelimit ?? 0,
        attemptsAllowed: q.attempts ?? 0,
        url: `${moodle.config.moodleBaseUrl}/mod/quiz/view.php?id=${q.coursemodule}`,
      }));
    } catch {
      // Optional
    }

    // Grades
    let gradeItems: Array<Record<string, unknown>> = [];
    try {
      const gradeRes = await moodle.client.call<MoodleGradeItemsResponse>(
        "gradereport_user_get_grade_items",
        { courseid: courseId, userid: userId }
      );
      gradeItems = (gradeRes.usergrades?.[0]?.gradeitems ?? []).map((g) => ({
        id: g.id,
        itemName: g.itemname,
        itemModule: g.itemmodule,
        rawGrade: g.graderaw ?? null,
        gradeMax: g.grademax ?? null,
        percentageFormatted: g.percentageformatted ? htmlToPlainText(g.percentageformatted) : null,
        weightFormatted: g.weightformatted ? htmlToPlainText(g.weightformatted) : null,
        feedback: g.feedback ? htmlToPlainText(g.feedback) : null,
      }));
    } catch {
      // Optional
    }

    // Announcements
    const announcements: Array<Record<string, unknown>> = [];
    try {
      const forums = await moodle.client.call<MoodleForum[]>(
        "mod_forum_get_forums_by_courses",
        { courseids: [courseId] }
      );
      for (const f of (Array.isArray(forums) ? forums : []).filter(
        (x) => x.type === "news" || x.name.toLowerCase().includes("announcement")
      )) {
        const disc = await moodle.client.call<MoodleForumDiscussionsResponse>(
          "mod_forum_get_forum_discussions",
          { forumid: f.id, page: 0, perpage: 5 }
        );
        for (const d of disc.discussions ?? []) {
          announcements.push({
            subject: d.subject || d.name,
            author: d.userfullname ?? null,
            created: formatMoodleTimestamp(d.created, tz),
            message: htmlToPlainText(d.message),
          });
        }
      }
    } catch {
      // Optional
    }

    // Calendar
    let calendarEvents: Array<Record<string, unknown>> = [];
    try {
      const now = Math.floor(Date.now() / 1000);
      const calRes = await moodle.client.call<MoodleCalendarEventsResponse>(
        "core_calendar_get_calendar_events",
        {
          events: { courseids: [courseId] },
          options: { timestart: now, timeend: now + 60 * 86400, ignorehidden: 1 },
        }
      );
      calendarEvents = (calRes.events ?? []).map((e) => ({
        id: e.id,
        name: e.name,
        eventType: e.eventtype,
        startTime: formatMoodleTimestamp(e.timestart, tz),
      }));
    } catch {
      // Optional
    }

    return NextResponse.json({
      configured: true,
      timezone: tz,
      course: {
        id: course.id,
        fullname: course.fullname,
        shortname: course.shortname,
        summary: courseSummary,
        progress: course.progress ?? null,
        startDate: formatMoodleTimestamp(course.startdate, tz),
        endDate: formatMoodleTimestamp(course.enddate, tz),
        courseUrl: `${moodle.config.moodleBaseUrl}/course/view.php?id=${course.id}`,
      },
      explicitObjectives,
      sections,
      assignments,
      quizzes,
      gradeItems,
      announcements,
      calendarEvents,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load course details" },
      { status: 502 }
    );
  }
}
