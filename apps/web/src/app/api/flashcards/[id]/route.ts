import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { flashcards, studyEvents } from "@/lib/db/schema";

const ReviewFlashcardSchema = z.object({
  rating: z.enum(["difficult", "understood"]),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid flashcard ID" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = ReviewFlashcardSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const db = getDb();
  const card = db.select().from(flashcards).where(eq(flashcards.id, id)).get();
  if (!card) {
    return NextResponse.json({ error: "Flashcard not found" }, { status: 404 });
  }

  const now = Math.floor(Date.now() / 1000);
  const nextCount = card.reviewCount + 1;
  // Simple honest spaced interval: difficult = 1 day, understood = 3 * reviewCount days (max 30d)
  const intervalDays =
    parsed.data.rating === "difficult" ? 1 : Math.min(30, Math.max(2, nextCount * 3));
  const nextReviewAt = now + intervalDays * 86400;

  const updated = db
    .update(flashcards)
    .set({
      difficulty: parsed.data.rating,
      reviewCount: nextCount,
      lastReviewedAt: now,
      nextReviewAt,
    })
    .where(eq(flashcards.id, id))
    .returning()
    .get();

  db.insert(studyEvents)
    .values({
      eventType: "flashcard_reviewed",
      courseId: card.courseId ?? null,
      topic: card.topic,
      metadataJson: JSON.stringify({ flashcardId: id, rating: parsed.data.rating }),
      createdAt: now,
    })
    .run();

  return NextResponse.json({ flashcard: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid flashcard ID" }, { status: 400 });
  }
  const db = getDb();
  db.delete(flashcards).where(eq(flashcards.id, id)).run();
  return NextResponse.json({ ok: true });
}
