import type { MoodleCourse } from "@moodle-core/moodle/types.js";
import { htmlToPlainText } from "@moodle-core/moodle/validators.js";
import { formatMoodleTimestamp } from "@moodle-core/utils/dates.js";
import { NextResponse } from "next/server";
import { getMoodleService } from "@/lib/moodle-service";

export async function GET() {
  const moodle = getMoodleService();
  if (!moodle.configured) {
    return NextResponse.json({ configured: false, error: moodle.error, courses: [] });
  }

  try {
    const userId = await moodle.discovery.getUserId();
    const tz = moodle.config.defaultTimezone;
    const raw = await moodle.client.call<MoodleCourse[]>("core_enrol_get_users_courses", {
      userid: userId,
    });

    const courses = (Array.isArray(raw) ? raw : []).map((c) => ({
      id: c.id,
      fullname: c.fullname,
      shortname: c.shortname,
      summary: htmlToPlainText(c.summary),
      progress: c.progress ?? null,
      completed: c.completed ?? null,
      startDate: formatMoodleTimestamp(c.startdate, tz),
      endDate: formatMoodleTimestamp(c.enddate, tz),
      lastAccess: formatMoodleTimestamp(c.lastaccess, tz),
      lastAccessUnix: c.lastaccess ?? 0,
      courseUrl: `${moodle.config.moodleBaseUrl}/course/view.php?id=${c.id}`,
    }));

    return NextResponse.json({
      configured: true,
      timezone: tz,
      courses,
    });
  } catch (err) {
    return NextResponse.json(
      {
        configured: true,
        error: err instanceof Error ? err.message : "Failed to load courses",
        courses: [],
      },
      { status: 502 }
    );
  }
}
