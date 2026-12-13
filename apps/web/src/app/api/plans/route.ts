import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { studyPlans } from "@/lib/db/schema";

const CreatePlanSchema = z.object({
  courseId: z.number().int().positive().nullable().optional(),
  courseName: z.string().nullable().optional(),
  assignmentId: z.number().int().positive().nullable().optional(),
  title: z.string().trim().min(1),
  planType: z.enum(["daily", "weekly", "semester", "assignment"]).default("daily"),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().optional(),
  durationMinutes: z.number().int().min(10).max(480).default(60),
  notes: z.string().default(""),
});

export async function GET() {
  const db = getDb();
  const plans = db.select().from(studyPlans).orderBy(desc(studyPlans.scheduledDate)).all();

  // Compute daily workload warnings (> 8 hours/day)
  const minutesByDate: Record<string, number> = {};
  for (const p of plans) {
    if (p.status !== "completed") {
      minutesByDate[p.scheduledDate] = (minutesByDate[p.scheduledDate] ?? 0) + p.durationMinutes;
    }
  }
  const overloadedDates = Object.entries(minutesByDate)
    .filter(([, mins]) => mins > 480)
    .map(([date, mins]) => ({ date, totalMinutes: mins }));

  return NextResponse.json({ plans, overloadedDates });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = CreatePlanSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  const inserted = db
    .insert(studyPlans)
    .values({
      courseId: parsed.data.courseId ?? null,
      courseName: parsed.data.courseName ?? null,
      assignmentId: parsed.data.assignmentId ?? null,
      title: parsed.data.title,
      planType: parsed.data.planType,
      scheduledDate: parsed.data.scheduledDate,
      startTime: parsed.data.startTime ?? null,
      durationMinutes: parsed.data.durationMinutes,
      status: "planned",
      notes: parsed.data.notes,
      createdAt: now,
    })
    .returning()
    .get();

  return NextResponse.json({ plan: inserted });
}
