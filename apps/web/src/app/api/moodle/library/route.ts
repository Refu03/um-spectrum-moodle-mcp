import { listCourseworkFiles } from "@moodle-core/coursework/registry.js";
import type { MoodleCourse, MoodleCourseSection } from "@moodle-core/moodle/types.js";
import { htmlToPlainText } from "@moodle-core/moodle/validators.js";
import { formatMoodleTimestamp } from "@moodle-core/utils/dates.js";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { flashcards, studyNotes } from "@/lib/db/schema";
import { getMoodleService } from "@/lib/moodle-service";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const query = (searchParams.get("q") ?? "").trim().toLowerCase();
  const courseFilter = searchParams.get("courseId")
    ? Number(searchParams.get("courseId"))
    : null;

  const db = getDb();
  const moodle = getMoodleService();

  const localNotes = query
    ? db
        .select()
        .from(studyNotes)
        .all()
        .filter(
          (n) =>
            n.title.toLowerCase().includes(query) ||
            n.topic.toLowerCase().includes(query) ||
            n.contentMarkdown.toLowerCase().includes(query)
        )
    : [];

  const localFlashcards = query
    ? db
        .select()
        .from(flashcards)
        .all()
        .filter(
          (f) =>
            f.front.toLowerCase().includes(query) ||
            f.back.toLowerCase().includes(query) ||
            f.topic.toLowerCase().includes(query)
        )
    : [];

  const localCourseworkItems = courseFilter
    ? []
    : listCourseworkFiles({ query: query || undefined })
        .filter((f) => f.category !== "asset")
        .map((f) => ({
          id: f.id,
          source: "local" as const,
          relativePath: f.relativePath,
          isInteractiveHtml: f.isInteractiveHtml,
          courseId: 0,
          courseName: f.courseName,
          courseShortname: f.courseCode,
          sectionNumber: 0,
          sectionName: f.sectionName,
          cmid: 0,
          moduleName: f.displayTitle,
          modname: f.isInteractiveHtml ? "interactive_guide" : "local_coursework",
          filename: f.filename,
          mimetype: f.mimeType,
          filesize: f.sizeBytes,
          fileurl: f.rawUrl,
          moduleUrl: `/coursework?project=${encodeURIComponent(f.projectId)}&file=${encodeURIComponent(f.relativePath)}`,
          description: f.projectTitle,
          timeModified: f.modifiedAt,
        }));

  if (!moodle.configured) {
    return NextResponse.json({
      configured: false,
      error: moodle.error,
      totalItems: localCourseworkItems.length,
      items: localCourseworkItems,
      localNotes,
      localFlashcards,
    });
  }

  try {
    const tz = moodle.config.defaultTimezone;
    const userId = await moodle.discovery.getUserId();
    const courses = await moodle.client.call<MoodleCourse[]>("core_enrol_get_users_courses", {
      userid: userId,
    });
    const targets = (Array.isArray(courses) ? courses : []).filter(
      (c) => !courseFilter || c.id === courseFilter
    );

    const items: Array<Record<string, unknown>> = [];

    for (const c of targets) {
      let sections: MoodleCourseSection[];
      try {
        sections = await moodle.client.call<MoodleCourseSection[]>(
          "core_course_get_contents",
          { courseid: c.id }
        );
      } catch {
        continue;
      }

      for (const sec of Array.isArray(sections) ? sections : []) {
        for (const mod of sec.modules ?? []) {
          const desc = htmlToPlainText(mod.description);
          const files = mod.contents ?? [];

          if (files.length === 0 && mod.modname !== "page" && mod.modname !== "url") {
            continue;
          }

          if (files.length === 0) {
            const hay = `${c.fullname} ${sec.name} ${mod.name} ${desc}`.toLowerCase();
            if (!query || hay.includes(query)) {
              items.push({
                id: `${c.id}-${mod.id}`,
                courseId: c.id,
                courseName: c.fullname,
                courseShortname: c.shortname,
                sectionNumber: sec.section,
                sectionName: sec.name,
                cmid: mod.id,
                moduleName: mod.name,
                modname: mod.modname,
                filename: mod.name,
                mimetype: mod.modname === "page" ? "text/html" : "text/uri-list",
                filesize: 0,
                fileurl: null,
                moduleUrl: mod.url ?? null,
                description: desc,
                timeModified: null,
              });
            }
            continue;
          }

          for (const f of files) {
            const hay = `${c.fullname} ${sec.name} ${mod.name} ${f.filename} ${desc}`.toLowerCase();
            if (!query || hay.includes(query)) {
              items.push({
                id: `${c.id}-${mod.id}-${f.filename}`,
                courseId: c.id,
                courseName: c.fullname,
                courseShortname: c.shortname,
                sectionNumber: sec.section,
                sectionName: sec.name,
                cmid: mod.id,
                moduleName: mod.name,
                modname: mod.modname,
                filename: f.filename,
                mimetype: f.mimetype ?? "application/octet-stream",
                filesize: f.filesize,
                fileurl: f.fileurl ?? null,
                moduleUrl: mod.url ?? null,
                description: desc,
                timeModified: formatMoodleTimestamp(f.timemodified, tz),
              });
            }
          }
        }
      }
    }

    const combinedItems = [...localCourseworkItems, ...items];

    return NextResponse.json({
      configured: true,
      timezone: tz,
      totalItems: combinedItems.length,
      items: combinedItems,
      localNotes,
      localFlashcards,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load library" },
      { status: 502 }
    );
  }
}
