import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { studyEvents, studyNotes } from "@/lib/db/schema";

const CreateNoteSchema = z.object({
  courseId: z.number().int().positive().nullable().optional(),
  courseName: z.string().nullable().optional(),
  topic: z.string().trim().min(1).default("General"),
  title: z.string().trim().min(1),
  contentMarkdown: z.string().default(""),
  sourceRefs: z
    .array(
      z.object({
        courseName: z.string().optional(),
        sectionName: z.string().optional(),
        resourceName: z.string().optional(),
        unitLabel: z.string().optional(),
        url: z.string().optional(),
      })
    )
    .default([]),
  isAiDraft: z.boolean().default(false),
});

export async function GET() {
  const db = getDb();
  const rows = db.select().from(studyNotes).orderBy(desc(studyNotes.updatedAt)).all();
  return NextResponse.json({
    notes: rows.map((r) => ({
      ...r,
      sourceRefs: JSON.parse(r.sourceRefsJson || "[]"),
    })),
  });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = CreateNoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  const inserted = db
    .insert(studyNotes)
    .values({
      courseId: parsed.data.courseId ?? null,
      courseName: parsed.data.courseName ?? null,
      topic: parsed.data.topic,
      title: parsed.data.title,
      contentMarkdown: parsed.data.contentMarkdown,
      sourceRefsJson: JSON.stringify(parsed.data.sourceRefs),
      isAiDraft: parsed.data.isAiDraft,
      createdAt: now,
      updatedAt: now,
    })
    .returning()
    .get();

  db.insert(studyEvents)
    .values({
      eventType: "note_created",
      courseId: parsed.data.courseId ?? null,
      topic: parsed.data.topic,
      metadataJson: JSON.stringify({ noteId: inserted.id, title: inserted.title }),
      createdAt: now,
    })
    .run();

  return NextResponse.json({
    note: {
      ...inserted,
      sourceRefs: parsed.data.sourceRefs,
    },
  });
}
