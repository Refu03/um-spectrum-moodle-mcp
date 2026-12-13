import { readAndExtractCourseworkFile } from "@moodle-core/coursework/registry.js";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { studyEvents } from "@/lib/db/schema";

const ExtractRequestSchema = z.object({
  relativePath: z.string().min(3),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = ExtractRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  try {
    const result = await readAndExtractCourseworkFile(parsed.data.relativePath);
    if (!result) {
      return NextResponse.json(
        { error: "Coursework file not found or path is invalid." },
        { status: 404 }
      );
    }

    const { item, extracted } = result;
    const db = getDb();
    const now = Math.floor(Date.now() / 1000);
    db.insert(studyEvents)
      .values({
        eventType: "material_accessed",
        courseId: null,
        topic: item.displayTitle,
        metadataJson: JSON.stringify({
          filename: item.filename,
          courseName: item.courseName,
          sectionName: item.sectionName,
          fileUrl: item.rawUrl,
          relativePath: item.relativePath,
          source: "local-coursework",
        }),
        createdAt: now,
      })
      .run();

    return NextResponse.json({
      item,
      ...extracted,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to extract local file" },
      { status: 500 }
    );
  }
}
