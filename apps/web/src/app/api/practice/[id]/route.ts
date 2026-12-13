import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { practiceQuestions, practiceSessions, studyEvents } from "@/lib/db/schema";

const AnswerSchema = z.object({
  action: z.enum(["answer", "end"]),
  questionId: z.number().int().positive().optional(),
  userAnswer: z.string().optional(),
  selfMarkCorrect: z.boolean().optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await context.params;
  const sessionId = Number(rawId);
  if (!Number.isInteger(sessionId) || sessionId <= 0) {
    return NextResponse.json({ error: "Invalid session ID" }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = AnswerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const db = getDb();
  const session = db
    .select()
    .from(practiceSessions)
    .where(eq(practiceSessions.id, sessionId))
    .get();
  if (!session) {
    return NextResponse.json({ error: "Practice session not found" }, { status: 404 });
  }

  const now = Math.floor(Date.now() / 1000);

  if (parsed.data.action === "end") {
    const updated = db
      .update(practiceSessions)
      .set({ status: "completed", completedAt: now })
      .where(eq(practiceSessions.id, sessionId))
      .returning()
      .get();
    return NextResponse.json({ session: updated });
  }

  const { questionId, userAnswer, selfMarkCorrect } = parsed.data;
  if (!questionId || userAnswer === undefined) {
    return NextResponse.json({ error: "questionId and userAnswer are required" }, { status: 400 });
  }

  const question = db
    .select()
    .from(practiceQuestions)
    .where(eq(practiceQuestions.id, questionId))
    .get();
  if (!question || question.sessionId !== sessionId) {
    return NextResponse.json({ error: "Question not found in session" }, { status: 404 });
  }

  const isCorrect =
    selfMarkCorrect !== undefined
      ? selfMarkCorrect
      : userAnswer.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();

  const updatedQ = db
    .update(practiceQuestions)
    .set({
      userAnswer,
      isCorrect,
      answeredAt: now,
    })
    .where(eq(practiceQuestions.id, questionId))
    .returning()
    .get();

  const allQs = db
    .select()
    .from(practiceQuestions)
    .where(eq(practiceQuestions.sessionId, sessionId))
    .all();

  const correctCount = allQs.filter((q) => q.isCorrect === true).length;
  const allAnswered = allQs.every((q) => q.userAnswer !== null);

  db.update(practiceSessions)
    .set({
      correctCount,
      status: allAnswered ? "completed" : "active",
      completedAt: allAnswered ? now : null,
    })
    .where(eq(practiceSessions.id, sessionId))
    .run();

  db.insert(studyEvents)
    .values({
      eventType: "practice_answered",
      courseId: session.courseId ?? null,
      topic: session.topic,
      metadataJson: JSON.stringify({ sessionId, questionId, isCorrect }),
      createdAt: now,
    })
    .run();

  return NextResponse.json({
    question: {
      ...updatedQ,
      options: JSON.parse(updatedQ.optionsJson || "[]"),
    },
    correctCount,
    allAnswered,
  });
}
