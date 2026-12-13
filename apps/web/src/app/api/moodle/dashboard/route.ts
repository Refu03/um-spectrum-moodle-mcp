import type {
  MoodleAssignmentsResponse,
  MoodleCalendarEventsResponse,
  MoodleCourse,
  MoodleForum,
  MoodleForumDiscussionsResponse,
  MoodleQuizzesResponse,
} from "@moodle-core/moodle/types.js";
import { htmlToPlainText } from "@moodle-core/moodle/validators.js";
import { daysUntil, formatMoodleTimestamp } from "@moodle-core/utils/dates.js";
import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { flashcards, studyEvents, studyNotes, studyPlans } from "@/lib/db/schema";
import { getMoodleService } from "@/lib/moodle-service";

export async function GET() {
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);

  const recentNotes = db
    .select()
    .from(studyNotes)
    .orderBy(desc(studyNotes.updatedAt))
    .limit(5)
    .all();

  const dueFlashcardsCount = db
    .select()
    .from(flashcards)
    .all()
    .filter((f) => f.difficulty === "new" || f.difficulty === "difficult" || (f.nextReviewAt ?? 0) <= now)
    .length;

  const activePlans = db
    .select()
    .from(studyPlans)
    .orderBy(desc(studyPlans.createdAt))
    .limit(5)
    .all()
    .filter((p) => p.status !== "completed");

  const recentMaterials = db
    .select()
    .from(studyEvents)
    .orderBy(desc(studyEvents.createdAt))
    .limit(10)
    .all()
    .filter((e) => e.eventType === "material_accessed")
    .slice(0, 5)
    .map((e) => ({
      ...e,
      metadata: JSON.parse(e.metadataJson || "{}"),
    }));

  const moodle = getMoodleService();
  if (!moodle.configured) {
    return NextResponse.json({
      moodleConfigured: false,
      moodleError: moodle.error,
      timezone: "UTC",
      courses: [],
      upcomingAssignments: [],
      upcomingQuizzes: [],
      upcomingEvents: [],
      recentAnnouncements: [],
      local: {
        recentNotes,
        dueFlashcardsCount,
        activePlans,
        recentMaterials,
      },
    });
  }

  try {
    const tz = moodle.config.defaultTimezone;
    const userId = await moodle.discovery.getUserId();
    const courses = await moodle.client.call<MoodleCourse[]>("core_enrol_get_users_courses", {
      userid: userId,
    });
    const courseList = Array.isArray(courses) ? courses : [];
    const courseMap = new Map(courseList.map((c) => [c.id, c]));
    const cutoff = now + 21 * 86400;

    // Assignments
    const upcomingAssignments: Array<Record<string, unknown>> = [];
    try {
      const assignRes = await moodle.client.call<MoodleAssignmentsResponse>(
        "mod_assign_get_assignments"
      );
      for (const c of assignRes.courses ?? []) {
        for (const a of c.assignments ?? []) {
          if (a.duedate >= now && a.duedate <= cutoff) {
            upcomingAssignments.push({
              id: a.id,
              cmid: a.cmid,
              courseId: c.id,
              courseName: c.fullname,
              name: a.name,
              dueDate: formatMoodleTimestamp(a.duedate, tz),
              daysRemaining: daysUntil(a.duedate, now),
              maxGrade: a.grade,
              url: `${moodle.config.moodleBaseUrl}/mod/assign/view.php?id=${a.cmid}`,
            });
          }
        }
      }
      upcomingAssignments.sort(
        (a, b) => (a.daysRemaining as number) - (b.daysRemaining as number)
      );
    } catch {
      // Optional
    }

    // Quizzes
    const upcomingQuizzes: Array<Record<string, unknown>> = [];
    try {
      const quizRes = await moodle.client.call<MoodleQuizzesResponse>(
        "mod_quiz_get_quizzes_by_courses"
      );
      for (const q of quizRes.quizzes ?? []) {
        const ts = q.timeclose || q.timeopen || 0;
        if (ts >= now && ts <= cutoff) {
          upcomingQuizzes.push({
            id: q.id,
            cmid: q.coursemodule,
            courseId: q.course,
            courseName: courseMap.get(q.course)?.fullname ?? `Course ${q.course}`,
            name: q.name,
            openingDate: formatMoodleTimestamp(q.timeopen, tz),
            closingDate: formatMoodleTimestamp(q.timeclose, tz),
            daysRemaining: daysUntil(ts, now),
            isLikelyExam: /\b(exam|midterm|final|test)\b/i.test(q.name),
            url: `${moodle.config.moodleBaseUrl}/mod/quiz/view.php?id=${q.coursemodule}`,
          });
        }
      }
    } catch {
      // Optional
    }

    // Calendar events
    const upcomingEvents: Array<Record<string, unknown>> = [];
    try {
      const calRes = await moodle.client.call<MoodleCalendarEventsResponse>(
        "core_calendar_get_calendar_events",
        {
          options: { timestart: now, timeend: cutoff, userevents: 1, siteevents: 1, ignorehidden: 1 },
        }
      );
      for (const ev of (calRes.events ?? []).slice(0, 10)) {
        upcomingEvents.push({
          id: ev.id,
          name: ev.name,
          eventType: ev.eventtype,
          courseId: ev.courseid ?? null,
          startTime: formatMoodleTimestamp(ev.timestart, tz),
        });
      }
    } catch {
      // Optional
    }

    // Announcements
    const recentAnnouncements: Array<Record<string, unknown>> = [];
    try {
      const forums = await moodle.client.call<MoodleForum[]>("mod_forum_get_forums_by_courses");
      const newsForums = (Array.isArray(forums) ? forums : []).filter(
        (f) => f.type === "news" || f.name.toLowerCase().includes("announcement")
      );
      for (const f of newsForums.slice(0, 5)) {
        const disc = await moodle.client.call<MoodleForumDiscussionsResponse>(
          "mod_forum_get_forum_discussions",
          { forumid: f.id, page: 0, perpage: 2 }
        );
        for (const d of disc.discussions ?? []) {
          recentAnnouncements.push({
            courseId: f.course,
            courseName: courseMap.get(f.course)?.fullname ?? `Course ${f.course}`,
            subject: d.subject || d.name,
            created: formatMoodleTimestamp(d.created, tz),
            preview: htmlToPlainText(d.message).slice(0, 200),
          });
        }
      }
    } catch {
      // Optional
    }

    return NextResponse.json({
      moodleConfigured: true,
      timezone: tz,
      courses: courseList.map((c) => ({
        id: c.id,
        fullname: c.fullname,
        shortname: c.shortname,
        progress: c.progress ?? null,
        lastAccess: formatMoodleTimestamp(c.lastaccess, tz),
        url: `${moodle.config.moodleBaseUrl}/course/view.php?id=${c.id}`,
      })),
      upcomingAssignments,
      upcomingQuizzes,
      upcomingEvents,
      recentAnnouncements: recentAnnouncements.slice(0, 8),
      local: {
        recentNotes,
        dueFlashcardsCount,
        activePlans,
        recentMaterials,
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        moodleConfigured: true,
        moodleError: err instanceof Error ? err.message : "Failed to fetch Moodle dashboard",
        timezone: moodle.config.defaultTimezone,
        courses: [],
        upcomingAssignments: [],
        upcomingQuizzes: [],
        upcomingEvents: [],
        recentAnnouncements: [],
        local: {
          recentNotes,
          dueFlashcardsCount,
          activePlans,
          recentMaterials,
        },
      },
      { status: 200 }
    );
  }
}
