import { desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import {
  flashcards,
  practiceQuestions,
  practiceSessions,
  studyEvents,
  studyNotes,
} from "@/lib/db/schema";

export async function GET() {
  const db = getDb();
  const events = db.select().from(studyEvents).orderBy(desc(studyEvents.createdAt)).all();
  const notes = db.select().from(studyNotes).all();
  const cards = db.select().from(flashcards).all();
  const sessions = db.select().from(practiceSessions).all();
  const questions = db.select().from(practiceQuestions).all();

  const answered = questions.filter((q) => q.userAnswer !== null);
  const correct = answered.filter((q) => q.isCorrect === true);

  // Topic-level accuracy from actual recorded practice attempts
  const topicStats: Record<
    string,
    { topic: string; attempts: number; correct: number; accuracyPct: number | null; estimatedMastery: string }
  > = {};

  for (const s of sessions) {
    const qs = answered.filter((q) => q.sessionId === s.id);
    if (!topicStats[s.topic]) {
      topicStats[s.topic] = {
        topic: s.topic,
        attempts: 0,
        correct: 0,
        accuracyPct: null,
        estimatedMastery: "Insufficient Evidence",
      };
    }
    topicStats[s.topic].attempts += qs.length;
    topicStats[s.topic].correct += qs.filter((q) => q.isCorrect === true).length;
  }

  for (const stat of Object.values(topicStats)) {
    if (stat.attempts > 0) {
      stat.accuracyPct = Math.round((stat.correct / stat.attempts) * 100);
      // Only mark as Mastered (Estimated) with repeated evidence (>= 5 attempts & >= 80%)
      stat.estimatedMastery =
        stat.attempts >= 5 && stat.accuracyPct >= 80
          ? "Estimated: Strong (Repeated Evidence)"
          : stat.attempts >= 3 && stat.accuracyPct >= 60
          ? "Estimated: Developing"
          : "Needs Practice";
    }
  }

  return NextResponse.json({
    disclaimer:
      "All local metrics reflect only recorded activity in this study workspace. Official Moodle grades are shown separately and are never merged into an artificial score.",
    recordedActivity: {
      materialsAccessed: events.filter((e) => e.eventType === "material_accessed").length,
      tutorQueries: events.filter((e) => e.eventType === "tutor_query").length,
      notesCreated: notes.length,
      flashcardsTotal: cards.length,
      flashcardReviews: cards.reduce((acc, c) => acc + c.reviewCount, 0),
      flashcardsDifficult: cards.filter((c) => c.difficulty === "difficult").length,
      flashcardsUnderstood: cards.filter((c) => c.difficulty === "understood").length,
      practiceSessions: sessions.length,
      practiceAnswered: answered.length,
      practiceCorrect: correct.length,
      practiceAccuracyPct:
        answered.length > 0 ? Math.round((correct.length / answered.length) * 100) : null,
    },
    topicBreakdown: Object.values(topicStats),
    recentEvents: events.slice(0, 20).map((e) => ({
      ...e,
      metadata: JSON.parse(e.metadataJson || "{}"),
    })),
  });
}
