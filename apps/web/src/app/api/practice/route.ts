import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  generateTutorCompletion,
  getAiProviderConfig,
  isAiProviderConfigured,
} from "@/lib/ai-provider";
import { getDb } from "@/lib/db";
import { documentCache, practiceQuestions, practiceSessions } from "@/lib/db/schema";

const CreatePracticeSchema = z.object({
  courseId: z.number().int().positive().nullable().optional(),
  courseName: z.string().nullable().optional(),
  topic: z.string().trim().min(1),
  difficulty: z.enum(["introductory", "intermediate", "challenging"]).default("intermediate"),
  questionType: z.enum(["mcq", "short_answer", "math", "mixed"]).default("mixed"),
  count: z.number().int().min(1).max(15).default(5),
  manualQuestions: z
    .array(
      z.object({
        questionText: z.string().min(1),
        options: z.array(z.string()).default([]),
        correctAnswer: z.string().min(1),
        explanation: z.string().min(1),
        sourceRef: z.string().default("User / Moodle Material"),
      })
    )
    .optional(),
});

export async function GET() {
  const db = getDb();
  const sessions = db
    .select()
    .from(practiceSessions)
    .orderBy(desc(practiceSessions.createdAt))
    .limit(20)
    .all();

  const enriched = sessions.map((s) => {
    const qs = db
      .select()
      .from(practiceQuestions)
      .where(eq(practiceQuestions.sessionId, s.id))
      .all();
    return {
      ...s,
      questions: qs.map((q) => ({
        id: q.id,
        questionIndex: q.questionIndex,
        questionText: q.questionText,
        options: JSON.parse(q.optionsJson || "[]"),
        sourceRef: q.sourceRef,
        isAiGenerated: q.isAiGenerated,
        userAnswer: q.userAnswer,
        isCorrect: q.isCorrect,
        // Only reveal answer & explanation AFTER the student has attempted this question
        correctAnswer: q.userAnswer !== null ? q.correctAnswer : null,
        explanation: q.userAnswer !== null ? q.explanation : null,
      })),
    };
  });

  return NextResponse.json({ sessions: enriched });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = CreatePracticeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const { courseId, courseName, topic, difficulty, questionType, count, manualQuestions } =
    parsed.data;
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);

  let generated: Array<{
    questionText: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
    sourceRef: string;
    isAiGenerated: boolean;
  }> = [];

  if (manualQuestions && manualQuestions.length > 0) {
    generated = manualQuestions.map((q) => ({ ...q, isAiGenerated: false }));
  } else {
    const aiCfg = getAiProviderConfig();
    if (!isAiProviderConfigured(aiCfg)) {
      return NextResponse.json(
        {
          aiConfigured: false,
          error:
            "No AI provider is configured to auto-generate practice questions. Configure an AI provider in .env or add your own practice questions manually.",
        },
        { status: 400 }
      );
    }

    // Gather grounded excerpts from documentCache
    const docs = db.select().from(documentCache).all();
    const excerpts: string[] = [];
    for (const d of docs) {
      if (courseId && d.courseId && d.courseId !== courseId) continue;
      const units = JSON.parse(d.unitsJson || "[]") as Array<{ label: string; text: string }>;
      for (const u of units) {
        if (u.text.toLowerCase().includes(topic.toLowerCase())) {
          excerpts.push(`[${d.courseName ?? "Course"} | ${d.filename} | ${u.label}]: ${u.text.slice(0, 800)}`);
          if (excerpts.length >= 4) break;
        }
      }
      if (excerpts.length >= 4) break;
    }

    const prompt = `Generate exactly ${count} university-level practice questions on "${topic}" (${difficulty} difficulty, ${questionType} format).
Respond ONLY with a valid JSON array of objects with keys:
"questionText" (string), "options" (array of 4 strings for MCQ or [] for open-ended), "correctAnswer" (string), "explanation" (string), "sourceRef" (string citing the provided Moodle excerpt or "AI-Generated Practice").
${
  excerpts.length > 0
    ? `Ground questions in these Moodle excerpts:\n${excerpts.join("\n\n")}`
    : "No Moodle file excerpts matched; clearly set sourceRef to 'AI-Generated Practice (No Moodle excerpt attached)'."
}`;

    const res = await generateTutorCompletion({
      systemPrompt:
        "You are a rigorous university examiner. Output strictly valid JSON array with zero markdown code fences or extra prose.",
      userMessage: prompt,
      config: aiCfg,
    });

    const cleaned = res.text.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const arr = JSON.parse(cleaned) as Array<{
      questionText: string;
      options?: string[];
      correctAnswer: string;
      explanation: string;
      sourceRef?: string;
    }>;

    generated = arr.slice(0, count).map((q) => ({
      questionText: q.questionText,
      options: Array.isArray(q.options) ? q.options : [],
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
      sourceRef: q.sourceRef || "AI-Generated Practice",
      isAiGenerated: true,
    }));
  }

  const session = db
    .insert(practiceSessions)
    .values({
      courseId: courseId ?? null,
      courseName: courseName ?? null,
      topic,
      difficulty,
      questionType,
      totalQuestions: generated.length,
      correctCount: 0,
      status: "active",
      createdAt: now,
    })
    .returning()
    .get();

  const insertedQuestions = generated.map((q, idx) =>
    db
      .insert(practiceQuestions)
      .values({
        sessionId: session.id,
        questionIndex: idx + 1,
        questionText: q.questionText,
        optionsJson: JSON.stringify(q.options),
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
        sourceRef: q.sourceRef,
        isAiGenerated: q.isAiGenerated,
      })
      .returning()
      .get()
  );

  return NextResponse.json({
    session: {
      ...session,
      questions: insertedQuestions.map((q) => ({
        id: q.id,
        questionIndex: q.questionIndex,
        questionText: q.questionText,
        options: JSON.parse(q.optionsJson || "[]"),
        sourceRef: q.sourceRef,
        isAiGenerated: q.isAiGenerated,
        userAnswer: null,
        isCorrect: null,
        correctAnswer: null,
        explanation: null,
      })),
    },
  });
}
