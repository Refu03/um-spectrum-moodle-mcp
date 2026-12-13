import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { flashcards } from "@/lib/db/schema";

const CreateFlashcardSchema = z.object({
  courseId: z.number().int().positive().nullable().optional(),
  courseName: z.string().nullable().optional(),
  topic: z.string().trim().min(1).default("General"),
  cardType: z
    .enum(["qa", "formula", "definition", "theorem", "concept", "application"])
    .default("concept"),
  front: z.string().trim().min(1),
  back: z.string().trim().min(1),
  sourceRef: z.string().trim().min(1).default("User-authored"),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const format = searchParams.get("format");
  const db = getDb();
  const rows = db.select().from(flashcards).orderBy(desc(flashcards.createdAt)).all();

  if (format === "csv") {
    const escapeCsv = (s: string) => `"${s.replace(/"/g, '""')}"`;
    const lines = [
      "Front,Back,Type,Course,Topic,Source",
      ...rows.map((r) =>
        [
          escapeCsv(r.front),
          escapeCsv(r.back),
          escapeCsv(r.cardType),
          escapeCsv(r.courseName ?? ""),
          escapeCsv(r.topic),
          escapeCsv(r.sourceRef),
        ].join(",")
      ),
    ];
    return new NextResponse(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="moodle-flashcards.csv"',
      },
    });
  }

  return NextResponse.json({ flashcards: rows });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = CreateFlashcardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  const inserted = db
    .insert(flashcards)
    .values({
      courseId: parsed.data.courseId ?? null,
      courseName: parsed.data.courseName ?? null,
      topic: parsed.data.topic,
      cardType: parsed.data.cardType,
      front: parsed.data.front,
      back: parsed.data.back,
      sourceRef: parsed.data.sourceRef,
      difficulty: "new",
      reviewCount: 0,
      nextReviewAt: now,
      createdAt: now,
    })
    .returning()
    .get();

  return NextResponse.json({ flashcard: inserted });
}
