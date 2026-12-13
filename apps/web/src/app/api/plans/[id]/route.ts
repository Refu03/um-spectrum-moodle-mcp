import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { studyPlans } from "@/lib/db/schema";

const UpdatePlanSchema = z.object({
  status: z.enum(["planned", "in_progress", "completed"]).optional(),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  durationMinutes: z.number().int().min(10).max(480).optional(),
  notes: z.string().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid plan ID" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = UpdatePlanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const db = getDb();
  const updated = db
    .update(studyPlans)
    .set(parsed.data)
    .where(eq(studyPlans.id, id))
    .returning()
    .get();

  if (!updated) {
    return NextResponse.json({ error: "Study plan not found" }, { status: 404 });
  }
  return NextResponse.json({ plan: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid plan ID" }, { status: 400 });
  }
  const db = getDb();
  db.delete(studyPlans).where(eq(studyPlans.id, id)).run();
  return NextResponse.json({ ok: true });
}
