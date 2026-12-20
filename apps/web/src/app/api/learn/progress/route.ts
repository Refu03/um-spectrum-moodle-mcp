import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { learningProgress } from "@/lib/db/schema";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const subjectSlug = searchParams.get("subject") || "calculus";

    const db = getDb();
    const rows = db
      .select()
      .from(learningProgress)
      .where(eq(learningProgress.subjectSlug, subjectSlug))
      .all();

    const byTopic: Record<
      string,
      {
        status: "not_started" | "in_progress" | "completed";
        checksPassed: number;
        checksTotal: number;
        lastViewedAt: number;
        updatedAt: number;
      }
    > = {};

    let completedCount = 0;
    let inProgressCount = 0;
    let lastViewedTopic: string | null = null;
    let maxViewedAt = 0;

    for (const r of rows) {
      const status =
        r.status === "completed"
          ? "completed"
          : r.status === "in_progress"
            ? "in_progress"
            : "not_started";
      byTopic[r.topicSlug] = {
        status,
        checksPassed: r.checksPassed,
        checksTotal: r.checksTotal,
        lastViewedAt: r.lastViewedAt,
        updatedAt: r.updatedAt,
      };
      if (status === "completed") completedCount++;
      else if (status === "in_progress") inProgressCount++;

      if (r.lastViewedAt > maxViewedAt) {
        maxViewedAt = r.lastViewedAt;
        lastViewedTopic = r.topicSlug;
      }
    }

    return NextResponse.json({
      subjectSlug,
      completedCount,
      inProgressCount,
      lastViewedTopic,
      byTopic,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load learning progress" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      subjectSlug?: string;
      topicSlug?: string;
      status?: "not_started" | "in_progress" | "completed";
      checksPassed?: number;
      checksTotal?: number;
    };

    const subjectSlug = (body.subjectSlug || "calculus").trim();
    const topicSlug = (body.topicSlug || "").trim();
    if (!topicSlug) {
      return NextResponse.json({ error: "topicSlug is required" }, { status: 400 });
    }

    const now = Date.now();
    const db = getDb();
    const existing = db
      .select()
      .from(learningProgress)
      .where(
        and(
          eq(learningProgress.subjectSlug, subjectSlug),
          eq(learningProgress.topicSlug, topicSlug),
        ),
      )
      .get();

    const nextStatus =
      body.status ??
      (existing?.status as "not_started" | "in_progress" | "completed" | undefined) ??
      "in_progress";
    const nextPassed =
      typeof body.checksPassed === "number" ? body.checksPassed : (existing?.checksPassed ?? 0);
    const nextTotal =
      typeof body.checksTotal === "number" ? body.checksTotal : (existing?.checksTotal ?? 0);

    if (existing) {
      db.update(learningProgress)
        .set({
          status: nextStatus,
          checksPassed: nextPassed,
          checksTotal: nextTotal,
          lastViewedAt: now,
          updatedAt: now,
        })
        .where(eq(learningProgress.id, existing.id))
        .run();
    } else {
      db.insert(learningProgress)
        .values({
          subjectSlug,
          topicSlug,
          status: nextStatus,
          checksPassed: nextPassed,
          checksTotal: nextTotal,
          lastViewedAt: now,
          updatedAt: now,
        })
        .run();
    }

    return NextResponse.json({
      ok: true,
      subjectSlug,
      topicSlug,
      status: nextStatus,
      checksPassed: nextPassed,
      checksTotal: nextTotal,
      updatedAt: now,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save learning progress" },
      { status: 500 },
    );
  }
}
