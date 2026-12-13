import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { studyNotes } from "@/lib/db/schema";

const UpdateNoteSchema = z.object({
  title: z.string().trim().min(1).optional(),
  topic: z.string().trim().min(1).optional(),
  contentMarkdown: z.string().optional(),
  isAiDraft: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid note ID" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = UpdateNoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const db = getDb();
  const existing = db.select().from(studyNotes).where(eq(studyNotes.id, id)).get();
  if (!existing) {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }

  const now = Math.floor(Date.now() / 1000);
  const updated = db
    .update(studyNotes)
    .set({
      ...parsed.data,
      updatedAt: now,
    })
    .where(eq(studyNotes.id, id))
    .returning()
    .get();

  return NextResponse.json({
    note: {
      ...updated,
      sourceRefs: JSON.parse(updated.sourceRefsJson || "[]"),
    },
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid note ID" }, { status: 400 });
  }

  const db = getDb();
  db.delete(studyNotes).where(eq(studyNotes.id, id)).run();
  return NextResponse.json({ ok: true });
}
