import type { MoodleCourse, MoodleGradeItemsResponse } from "@moodle-core/moodle/types.js";
import { htmlToPlainText } from "@moodle-core/moodle/validators.js";
import { NextResponse } from "next/server";
import { getMoodleService } from "@/lib/moodle-service";

export async function GET() {
  const moodle = getMoodleService();
  if (!moodle.configured) {
    return NextResponse.json({ configured: false, error: moodle.error, courses: [] });
  }

  try {
    const userId = await moodle.discovery.getUserId();
    const courses = await moodle.client.call<MoodleCourse[]>("core_enrol_get_users_courses", {
      userid: userId,
    });

    const analyses = [];
    for (const c of Array.isArray(courses) ? courses : []) {
      try {
        const res = await moodle.client.call<MoodleGradeItemsResponse>(
          "gradereport_user_get_grade_items",
          { courseid: c.id, userid: userId }
        );
        const items = res.usergrades?.[0]?.gradeitems ?? [];
        const courseTotal = items.find((i) => i.itemtype === "course");
        const assessments = items.filter((i) => i.itemtype === "mod" || i.itemtype === "manual");
        const graded = assessments.filter(
          (i) => i.graderaw !== null && i.graderaw !== undefined && (i.grademax ?? 0) > 0
        );
        const ungraded = assessments.filter(
          (i) => i.graderaw === null || i.graderaw === undefined
        );

        const pcts = graded.map((i) => (Number(i.graderaw) / Number(i.grademax)) * 100);
        const estimatedMeanPct =
          pcts.length > 0
            ? Math.round((pcts.reduce((a, b) => a + b, 0) / pcts.length) * 100) / 100
            : null;

        analyses.push({
          courseId: c.id,
          courseName: c.fullname,
          shortname: c.shortname,
          accessible: true,
          officialCourseTotal: courseTotal?.gradeformatted
            ? htmlToPlainText(courseTotal.gradeformatted)
            : null,
          gradedCount: graded.length,
          ungradedCount: ungraded.length,
          estimatedMeanPct,
          items: assessments.map((i) => ({
            id: i.id,
            itemName: i.itemname,
            itemModule: i.itemmodule,
            rawGrade: i.graderaw ?? null,
            gradeMax: i.grademax ?? null,
            percentageFormatted: i.percentageformatted
              ? htmlToPlainText(i.percentageformatted)
              : null,
            weightFormatted: i.weightformatted ? htmlToPlainText(i.weightformatted) : null,
            feedback: i.feedback ? htmlToPlainText(i.feedback) : null,
          })),
        });
      } catch {
        analyses.push({
          courseId: c.id,
          courseName: c.fullname,
          shortname: c.shortname,
          accessible: false,
          officialCourseTotal: null,
          gradedCount: 0,
          ungradedCount: 0,
          estimatedMeanPct: null,
          items: [],
        });
      }
    }

    return NextResponse.json({
      configured: true,
      disclaimer:
        "Official Moodle grades only. Ungraded items are never treated as zero. Estimated means are not an official GPA.",
      courses: analyses,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load grades" },
      { status: 502 }
    );
  }
}
