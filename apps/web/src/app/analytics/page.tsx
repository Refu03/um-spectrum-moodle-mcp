"use client";

import { useEffect, useState } from "react";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";

interface AnalyticsData {
  disclaimer: string;
  recordedActivity: {
    materialsAccessed: number;
    tutorQueries: number;
    notesCreated: number;
    flashcardsTotal: number;
    flashcardReviews: number;
    flashcardsDifficult: number;
    flashcardsUnderstood: number;
    practiceSessions: number;
    practiceAnswered: number;
    practiceCorrect: number;
    practiceAccuracyPct: number | null;
  };
  topicBreakdown: Array<{
    topic: string;
    attempts: number;
    correct: number;
    accuracyPct: number | null;
    estimatedMastery: string;
  }>;
}

interface GradesData {
  disclaimer: string;
  courses: Array<{
    courseId: number;
    courseName: string;
    shortname: string;
    accessible: boolean;
    officialCourseTotal: string | null;
    gradedCount: number;
    ungradedCount: number;
    estimatedMeanPct: number | null;
  }>;
}

export default function AcademicAnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [grades, setGrades] = useState<GradesData | null>(null);

  useEffect(() => {
    fetch("/api/analytics").then((r) => r.json()).then(setAnalytics);
    fetch("/api/moodle/grades").then((r) => r.json()).then(setGrades);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Academic Analytics</h1>
        <p className="text-xs text-[var(--text-muted)]">
          Local recorded study evidence and official Moodle grades are reported separately—never merged into artificial scores.
        </p>
      </div>

      {/* Local Recorded Activity */}
      <section className="surface rounded p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Local Study Activity (SQLite)</h2>
          <ProvenanceBadge type="AI INTERPRETATION" />
        </div>
        {analytics && (
          <>
            <p className="text-[11px] text-[var(--text-muted)]">{analytics.disclaimer}</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="subtle-surface rounded p-3">
                <div className="text-[var(--text-muted)]">Materials Opened</div>
                <div className="text-lg font-mono font-semibold mt-0.5">
                  {analytics.recordedActivity.materialsAccessed}
                </div>
              </div>
              <div className="subtle-surface rounded p-3">
                <div className="text-[var(--text-muted)]">Notes Created</div>
                <div className="text-lg font-mono font-semibold mt-0.5">
                  {analytics.recordedActivity.notesCreated}
                </div>
              </div>
              <div className="subtle-surface rounded p-3">
                <div className="text-[var(--text-muted)]">Flashcard Reviews</div>
                <div className="text-lg font-mono font-semibold mt-0.5">
                  {analytics.recordedActivity.flashcardReviews} ({analytics.recordedActivity.flashcardsDifficult} difficult)
                </div>
              </div>
              <div className="subtle-surface rounded p-3">
                <div className="text-[var(--text-muted)]">Practice Accuracy</div>
                <div className="text-lg font-mono font-semibold mt-0.5">
                  {analytics.recordedActivity.practiceAccuracyPct !== null
                    ? `${analytics.recordedActivity.practiceAccuracyPct}% (${analytics.recordedActivity.practiceCorrect}/${analytics.recordedActivity.practiceAnswered})`
                    : "No attempts"}
                </div>
              </div>
            </div>

            {analytics.topicBreakdown.length > 0 && (
              <table className="w-full text-xs mt-3">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-left text-[var(--text-muted)]">
                    <th className="py-2">Topic</th>
                    <th className="py-2">Recorded Attempts</th>
                    <th className="py-2">Accuracy</th>
                    <th className="py-2">Estimated Status</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.topicBreakdown.map((t) => (
                    <tr key={t.topic} className="border-b border-[var(--border-subtle)]">
                      <td className="py-2 font-medium">{t.topic}</td>
                      <td className="py-2 font-mono">{t.attempts}</td>
                      <td className="py-2 font-mono">
                        {t.accuracyPct !== null ? `${t.accuracyPct}%` : "—"}
                      </td>
                      <td className="py-2">{t.estimatedMastery}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}
      </section>

      {/* Official Moodle Grades */}
      <section className="surface rounded p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Official Moodle Gradebook Summary</h2>
          <ProvenanceBadge type="OFFICIAL SOURCE" />
        </div>
        {grades && (
          <>
            <p className="text-[11px] text-[var(--text-muted)]">{grades.disclaimer}</p>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-left text-[var(--text-muted)]">
                  <th className="py-2">Course</th>
                  <th className="py-2">Graded</th>
                  <th className="py-2">Ungraded</th>
                  <th className="py-2">Est. Mean (Graded Only)</th>
                  <th className="py-2">Official Total</th>
                </tr>
              </thead>
              <tbody>
                {grades.courses.map((c) => (
                  <tr key={c.courseId} className="border-b border-[var(--border-subtle)]">
                    <td className="py-2 font-medium">
                      {c.shortname}: {c.courseName}
                    </td>
                    <td className="py-2 font-mono">{c.accessible ? c.gradedCount : "Hidden"}</td>
                    <td className="py-2 font-mono">{c.accessible ? c.ungradedCount : "—"}</td>
                    <td className="py-2 font-mono">
                      {c.estimatedMeanPct !== null ? `${c.estimatedMeanPct}%` : "—"}
                    </td>
                    <td className="py-2 font-mono">{c.officialCourseTotal ?? "Not exposed"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </section>
    </div>
  );
}
