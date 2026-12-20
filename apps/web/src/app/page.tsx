"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";
import { useStudyContext } from "@/components/StudyContext";
import { CALCULUS_CHAPTERS } from "@/lib/curriculum/registry";
import { CALCULUS_TOPICS } from "@/lib/curriculum/calculus";

interface DashboardData {
  moodleConfigured: boolean;
  moodleError?: string;
  timezone: string;
  courses: Array<{
    id: number;
    fullname: string;
    shortname: string;
    progress: number | null;
    lastAccess: { formatted: string } | null;
    url: string;
  }>;
  upcomingAssignments: Array<{
    id: number;
    courseId: number;
    courseName: string;
    name: string;
    dueDate: { formatted: string } | null;
    daysRemaining: number | null;
    url: string;
  }>;
  upcomingQuizzes: Array<{
    id: number;
    courseId: number;
    courseName: string;
    name: string;
    closingDate: { formatted: string } | null;
    daysRemaining: number | null;
    isLikelyExam: boolean;
    url: string;
  }>;
  recentAnnouncements: Array<{
    courseId: number;
    courseName: string;
    subject: string;
    created: { formatted: string } | null;
    preview: string;
  }>;
  local: {
    recentNotes: Array<{ id: number; title: string; topic: string; courseName: string | null }>;
    dueFlashcardsCount: number;
    activePlans: Array<{ id: number; title: string; scheduledDate: string; durationMinutes: number }>;
    recentMaterials: Array<{
      id: number;
      topic: string | null;
      metadata: { filename?: string; courseName?: string; fileUrl?: string };
    }>;
  };
}

export default function DashboardPage() {
  const { activeCourseName, setActiveCourse } = useStudyContext();
  const [data, setData] = useState<DashboardData | null>(null);
  const [calcProg, setCalcProg] = useState<{
    completedCount: number;
    lastViewedTopic: string | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/moodle/dashboard").then((r) => r.json()),
      fetch("/api/learn/progress?subject=calculus")
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ])
      .then(([dash, prog]) => {
        setData(dash);
        if (prog) setCalcProg(prog);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-sm text-[var(--text-muted)]">Loading academic dashboard...</div>;
  }

  if (!data) {
    return <div className="text-sm text-red-600">Failed to load dashboard.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Academic Dashboard</h1>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Timezone: {data.timezone} · Local SQLite + Live Moodle LMS
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/learn/calculus"
            className="px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[var(--accent)] text-[#071018] hover:brightness-110 transition"
          >
            Calculus I Academy
          </Link>
          <Link
            href="/learn/statistics"
            className="px-3.5 py-1.5 text-xs font-semibold rounded-md bg-[var(--math-green)] text-[#07140a] hover:brightness-110 transition"
          >
            Statistics (W1–W10)
          </Link>
          <Link
            href="/recall"
            className="px-3 py-1.5 text-xs font-medium rounded-md surface hover:bg-[var(--bg-subtle)]"
          >
            Active Recall ({data.local.dueFlashcardsCount} cards due)
          </Link>
        </div>
      </div>

      {/* Visual Learning Academy — Calculus I Spotlight */}
      <section className="elevated-surface rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="font-editorial text-2xl font-medium tracking-tight text-[var(--text-primary)]">
              Calculus I: Early Transcendentals (Stewart 8th Ed.)
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
              Learn topic-by-topic with 60fps 3Blue1Brown-style interactive animated graphs, step-by-step proofs, SIM1002 W1–W9 lecture examples, and self-check quizzes across all {CALCULUS_TOPICS.length} topics.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/learn/calculus/${calcProg?.lastViewedTopic ?? CALCULUS_TOPICS[0].slug}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] text-[#071018] text-xs font-semibold hover:brightness-110 transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              {calcProg?.lastViewedTopic ? "Continue Learning" : "Start Topic 1.1"}
            </Link>
            <Link
              href="/learn/calculus"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg subtle-surface text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition"
            >
              <BookOpen className="w-3.5 h-3.5 text-[var(--accent)]" />
              Full Syllabus
            </Link>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-data">
            <span className="text-[var(--text-secondary)]">
              Calculus Mastery: {calcProg?.completedCount ?? 0} / {CALCULUS_TOPICS.length} topics mastered
            </span>
            <span className="text-[var(--accent)] font-semibold">
              {Math.round(((calcProg?.completedCount ?? 0) / CALCULUS_TOPICS.length) * 100)}%
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-[var(--bg-page)] overflow-hidden border border-[var(--border-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all"
              style={{
                width: `${Math.max(
                  Math.round(((calcProg?.completedCount ?? 0) / CALCULUS_TOPICS.length) * 100),
                  (calcProg?.completedCount ?? 0) > 0 ? 4 : 0,
                )}%`,
              }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          {CALCULUS_CHAPTERS.map((ch) => {
            const firstTopic = CALCULUS_TOPICS.find((t) => t.chapterId === ch.id);
            if (!firstTopic) return null;
            return (
              <Link
                key={ch.id}
                href={`/learn/calculus/${firstTopic.slug}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--bg-page)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)] transition"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ backgroundColor: ch.accentColor }}
                />
                <span>
                  Ch {ch.number}: {ch.title}
                </span>
                <ArrowRight className="w-3 h-3 opacity-60" />
              </Link>
            );
          })}
        </div>
      </section>

      {!data.moodleConfigured && (
        <div className="rounded-xl p-4 bg-[rgba(240,172,95,0.06)] border border-[rgba(240,172,95,0.35)]">
          <div className="flex items-center gap-2 mb-1">
            <ProvenanceBadge type="UNVERIFIED" />
            <h2 className="text-sm font-semibold">Moodle Connection Not Configured</h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)] mb-2">
            {data.moodleError || "Set MOODLE_BASE_URL and MOODLE_TOKEN in .env on the server."} No fake courses or grades are shown.
          </p>
          <Link href="/settings" className="text-xs font-medium text-[var(--accent)] underline">
            Go to Settings to verify connection
          </Link>
        </div>
      )}

      {/* Continue Learning */}
      <section className="surface rounded p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Continue Learning</h2>
          {activeCourseName && (
            <span className="text-xs text-[var(--text-muted)]">Active: {activeCourseName}</span>
          )}
        </div>
        {data.local.recentMaterials.length === 0 && data.local.recentNotes.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            No recently opened materials or local notes yet. Open a lecture in the{" "}
            <Link href="/library" className="text-[var(--accent)] underline">
              Learning Library
            </Link>{" "}
            to begin.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.local.recentMaterials.map((m) => (
              <Link
                key={m.id}
                href={`/library?q=${encodeURIComponent(m.metadata.filename || m.topic || "")}`}
                className="subtle-surface rounded p-3 hover:border-[var(--accent)] transition-colors"
              >
                <div className="text-xs font-medium truncate">
                  {m.metadata.filename || m.topic}
                </div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  {m.metadata.courseName || "Moodle Material"}
                </div>
              </Link>
            ))}
            {data.local.recentNotes.slice(0, 2).map((n) => (
              <Link
                key={n.id}
                href="/notes"
                className="subtle-surface rounded p-3 hover:border-[var(--accent)] transition-colors"
              >
                <div className="text-xs font-medium truncate">Note: {n.title}</div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">
                  {n.courseName || n.topic}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Merged Study Suites & Local Coursework */}
      <section className="surface rounded p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold">Study Suites & Merged Coursework</h2>
            <ProvenanceBadge type="OFFICIAL SOURCE" />
          </div>
          <Link href="/coursework" className="text-xs text-[var(--accent)] hover:underline">
            Open Hub →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <Link
            href="/coursework?project=study-guides&file=study-guides%2Findex.html"
            className="subtle-surface rounded p-3 hover:border-[var(--accent)] transition-colors"
          >
            <div className="font-mono text-[10px] text-[var(--accent)]">SIM1002 · INTERACTIVE</div>
            <div className="font-semibold mt-0.5">Calculus Mastery Suite</div>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Functions guide + Tutorials 1–11 solutions & PDFs
            </div>
          </Link>
          <Link
            href="/coursework?project=study-guides&file=study-guides%2Fstats_index.html"
            className="subtle-surface rounded p-3 hover:border-[var(--accent)] transition-colors"
          >
            <div className="font-mono text-[10px] text-[var(--accent)]">SIX1004 / SIX1016</div>
            <div className="font-semibold mt-0.5">Statistics Master Suite</div>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Interactive Tutorials 1–5 solutions & PDFs
            </div>
          </Link>
          <Link
            href="/coursework?project=stats-assignment"
            className="subtle-surface rounded p-3 hover:border-[var(--accent)] transition-colors"
          >
            <div className="font-mono text-[10px] text-[var(--accent)]">SIX1016 · GROUP 70 SET J</div>
            <div className="font-semibold mt-0.5">Statistics Assignment</div>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
              DOCX drafts (v2, v3) + Q4d_simple.xlsx workbook
            </div>
          </Link>
          <Link
            href="/coursework?project=talent-proposal"
            className="subtle-surface rounded p-3 hover:border-[var(--accent)] transition-colors"
          >
            <div className="font-mono text-[10px] text-[var(--accent)]">GKP1002 · PROPOSAL</div>
            <div className="font-semibold mt-0.5">Talent Dev Proposal</div>
            <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Proposal DOCX, template, brief & FAQ PDFs, scripts
            </div>
          </Link>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Enrolled Courses */}
        <section className="surface rounded p-4 lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold">Enrolled Courses ({data.courses.length})</h2>
              <ProvenanceBadge type="OFFICIAL SOURCE" />
            </div>
            <Link href="/courses" className="text-xs text-[var(--accent)] hover:underline">
              View all
            </Link>
          </div>
          {data.courses.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No enrolled courses retrieved.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] text-left text-[var(--text-muted)]">
                    <th className="py-2 pr-3 font-medium">Code</th>
                    <th className="py-2 pr-3 font-medium">Course</th>
                    <th className="py-2 pr-3 font-medium">Last Access</th>
                    <th className="py-2 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {data.courses.map((c) => (
                    <tr key={c.id} className="border-b border-[var(--border-subtle)] last:border-0">
                      <td className="py-2 pr-3 font-mono text-[11px]">{c.shortname}</td>
                      <td className="py-2 pr-3 font-medium">
                        <Link href={`/courses/${c.id}`} className="hover:underline">
                          {c.fullname}
                        </Link>
                      </td>
                      <td className="py-2 pr-3 text-[var(--text-muted)]">
                        {c.lastAccess?.formatted ?? "—"}
                      </td>
                      <td className="py-2 text-right">
                        <button
                          type="button"
                          onClick={() => setActiveCourse(c.id, c.fullname)}
                          className="text-[11px] text-[var(--accent)] hover:underline"
                        >
                          Select
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Upcoming Deadlines & Quizzes */}
        <section className="surface rounded p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Upcoming Deadlines (21d)</h2>
            <Link href="/assignments" className="text-xs text-[var(--accent)] hover:underline">
              All
            </Link>
          </div>
          {data.upcomingAssignments.length === 0 && data.upcomingQuizzes.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              No assignments or quizzes due in the next 21 days.
            </p>
          ) : (
            <ul className="space-y-2.5 text-xs">
              {data.upcomingAssignments.map((a) => (
                <li key={`a-${a.id}`} className="subtle-surface rounded p-2.5">
                  <div className="font-medium">{a.name}</div>
                  <div className="text-[11px] text-[var(--text-muted)]">{a.courseName}</div>
                  <div className="text-[11px] mt-1 flex justify-between">
                    <span>{a.dueDate?.formatted ?? "No due date"}</span>
                    <span className="font-mono">{a.daysRemaining}d</span>
                  </div>
                </li>
              ))}
              {data.upcomingQuizzes.map((q) => (
                <li key={`q-${q.id}`} className="subtle-surface rounded p-2.5">
                  <div className="font-medium">
                    {q.isLikelyExam ? "[Potential Exam] " : "[Quiz] "}
                    {q.name}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">{q.courseName}</div>
                  <div className="text-[11px] mt-1 flex justify-between">
                    <span>{q.closingDate?.formatted ?? "Open"}</span>
                    <span className="font-mono">{q.daysRemaining}d</span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="pt-2 border-t border-[var(--border-subtle)]">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-semibold">Planned Study Sessions</h3>
              <Link href="/planner" className="text-[11px] text-[var(--accent)] hover:underline">
                Planner
              </Link>
            </div>
            {data.local.activePlans.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No planned blocks yet.</p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {data.local.activePlans.map((p) => (
                  <li key={p.id} className="flex justify-between text-[var(--text-secondary)]">
                    <span className="truncate pr-2">{p.title}</span>
                    <span className="font-mono text-[11px] shrink-0">{p.scheduledDate}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      {/* Recent Announcements */}
      <section className="surface rounded p-4">
        <div className="flex items-center gap-2 mb-3">
          <h2 className="text-sm font-semibold">Recent Course Announcements</h2>
          <ProvenanceBadge type="OFFICIAL SOURCE" />
        </div>
        {data.recentAnnouncements.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">No recent announcements retrieved.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.recentAnnouncements.map((ann, idx) => (
              <div key={idx} className="subtle-surface rounded p-3">
                <div className="text-xs font-semibold">{ann.subject}</div>
                <div className="text-[11px] text-[var(--text-muted)] mb-1">
                  {ann.courseName} · {ann.created?.formatted ?? ""}
                </div>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{ann.preview}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
