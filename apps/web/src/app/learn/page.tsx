"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BarChart3, BookOpen, CheckCircle2, Clock, Compass, Sigma, Sparkles } from "lucide-react";
import { BASIC_MATH_TOPICS } from "@/lib/curriculum/basic-math";
import { CALCULUS_TOPICS } from "@/lib/curriculum/calculus";
import { STATISTICS_TOPICS } from "@/lib/curriculum/statistics";
import { SUBJECTS } from "@/lib/curriculum/registry";
import { CustomFunctionSandbox } from "@/components/visuals/CustomFunctionSandbox";
import { RichMathText } from "@/components/learn/RichMathText";

interface ProgressSummary {
  completedCount: number;
  inProgressCount: number;
  lastViewedTopic: string | null;
}

export default function LearnHubPage() {
  const [bmProg, setBmProg] = useState<ProgressSummary | null>(null);
  const [calcProg, setCalcProg] = useState<ProgressSummary | null>(null);
  const [statsProg, setStatsProg] = useState<ProgressSummary | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/learn/progress?subject=basic-mathematics").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/learn/progress?subject=calculus").then((r) => (r.ok ? r.json() : null)),
      fetch("/api/learn/progress?subject=statistics").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([b, c, s]) => {
        if (b) setBmProg(b);
        if (c) setCalcProg(c);
        if (s) setStatsProg(s);
      })
      .catch(() => {});
  }, []);

  const bmTotal = BASIC_MATH_TOPICS.length;
  const bmDone = bmProg?.completedCount ?? 0;
  const bmPct = bmTotal > 0 ? Math.round((bmDone / bmTotal) * 100) : 0;
  const bmContinue =
    BASIC_MATH_TOPICS.find((t) => t.slug === bmProg?.lastViewedTopic) ?? BASIC_MATH_TOPICS[0];

  const calcTotal = CALCULUS_TOPICS.length;
  const calcDone = calcProg?.completedCount ?? 0;
  const calcPct = calcTotal > 0 ? Math.round((calcDone / calcTotal) * 100) : 0;
  const calcContinue =
    CALCULUS_TOPICS.find((t) => t.slug === calcProg?.lastViewedTopic) ?? CALCULUS_TOPICS[0];

  const statsTotal = STATISTICS_TOPICS.length;
  const statsDone = statsProg?.completedCount ?? 0;
  const statsPct = statsTotal > 0 ? Math.round((statsDone / statsTotal) * 100) : 0;
  const statsContinue =
    STATISTICS_TOPICS.find((t) => t.slug === statsProg?.lastViewedTopic) ?? STATISTICS_TOPICS[0];

  const basicMath = SUBJECTS.find((s) => s.slug === "basic-mathematics")!;
  const calculus = SUBJECTS.find((s) => s.slug === "calculus")!;
  const statistics = SUBJECTS.find((s) => s.slug === "statistics")!;
  const upcoming = SUBJECTS.filter((s) => s.status !== "active");

  return (
    <div className="space-y-10 pb-12">
      {/* Editorial Header */}
      <header className="space-y-3 max-w-3xl">
        <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text-primary)]">
          Visual Learning Academy
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          Deep, intuition-first interactive lessons built to teach every concept from first principles — featuring complete{" "}
          <strong className="text-[var(--text-primary)]">Basic Mathematics (SIM1001 Weeks 1–14)</strong>,{" "}
          <strong className="text-[var(--text-primary)]">Calculus I (Stewart 8th Ed.)</strong>, and{" "}
          <strong className="text-[var(--text-primary)]">Statistics (SIX1016 Weeks 1–10)</strong>{" "}
          paired with live 60fps 3Blue1Brown-style animated graphs.
        </p>
      </header>

      {/* Active Course 1: Basic Mathematics (SIM1001 Weeks 1–14 Complete) */}
      <section className="elevated-surface rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-data">
              <span className="px-2 py-0.5 rounded bg-[rgba(240,172,95,0.16)] text-[var(--math-gold)]">
                {basicMath.courseCode} · NEW · WEEKS 1–14 COMPLETE
              </span>
              <span className="text-[var(--text-muted)]">
                {basicMath.chapterCount} Modules · {bmTotal} Deep Visual Topics
              </span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {basicMath.title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {basicMath.description}
            </p>
            <p className="text-xs font-data text-[var(--text-muted)] pt-1">{basicMath.textbook}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/learn/basic-mathematics/${bmContinue.slug}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--math-gold)] text-[#140e06] text-sm font-semibold hover:brightness-110 transition"
            >
              <Sparkles className="w-4 h-4" />
              {bmProg?.lastViewedTopic ? `Resume ${bmContinue.number}` : "Start Topic 1.1"}
            </Link>
            <Link
              href="/learn/basic-mathematics"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg subtle-surface text-sm font-medium text-[var(--text-primary)] hover:border-[var(--math-gold)] transition"
            >
              <Sigma className="w-4 h-4 text-[var(--math-gold)]" />
              Browse All {bmTotal} Topics
            </Link>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex items-center justify-between text-xs font-data">
            <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--math-gold)]" />
              Mastery Progress: {bmDone} / {bmTotal} topics completed
            </span>
            <span className="text-[var(--math-gold)] font-semibold">{bmPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg-page)] overflow-hidden border border-[var(--border-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--math-gold)] transition-all duration-300"
              style={{ width: `${Math.max(bmPct, bmDone > 0 ? 4 : 0)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {[BASIC_MATH_TOPICS[0], BASIC_MATH_TOPICS[7], BASIC_MATH_TOPICS[16]]
            .filter(Boolean)
            .map((topic) => (
              <Link
                key={topic.slug}
                href={`/learn/basic-mathematics/${topic.slug}`}
                className="rounded-xl bg-[var(--bg-page)] border border-[var(--border-subtle)] p-4 hover:border-[var(--math-gold)] transition group space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px] font-data text-[var(--text-muted)]">
                  <span className="text-[var(--math-gold)]">Topic {topic.number}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {topic.estimatedMinutes}m
                  </span>
                </div>
                <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--math-gold)] transition">
                  {topic.shortTitle}
                </div>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                  <RichMathText text={topic.summary} inline />
                </p>
              </Link>
            ))}
        </div>
      </section>

      {/* Active Course 2: Statistics (Weeks 1–10 Complete) */}
      <section className="elevated-surface rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-data">
              <span className="px-2 py-0.5 rounded bg-[rgba(131,193,103,0.16)] text-[var(--math-green)]">
                {statistics.courseCode} · NEW · WEEKS 1–10 COMPLETE
              </span>
              <span className="text-[var(--text-muted)]">
                {statistics.chapterCount} Modules · {statsTotal} Deep Visual Topics
              </span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {statistics.title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {statistics.description}
            </p>
            <p className="text-xs font-data text-[var(--text-muted)] pt-1">{statistics.textbook}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/learn/statistics/${statsContinue.slug}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--math-green)] text-[#07140a] text-sm font-semibold hover:brightness-110 transition"
            >
              <Sparkles className="w-4 h-4" />
              {statsProg?.lastViewedTopic ? `Resume ${statsContinue.number}` : "Start Week 1"}
            </Link>
            <Link
              href="/learn/statistics"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg subtle-surface text-sm font-medium text-[var(--text-primary)] hover:border-[var(--math-green)] transition"
            >
              <BarChart3 className="w-4 h-4 text-[var(--math-green)]" />
              Browse All {statsTotal} Topics
            </Link>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex items-center justify-between text-xs font-data">
            <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--math-green)]" />
              Mastery Progress: {statsDone} / {statsTotal} topics completed
            </span>
            <span className="text-[var(--math-green)] font-semibold">{statsPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg-page)] overflow-hidden border border-[var(--border-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--math-green)] transition-all duration-300"
              style={{ width: `${Math.max(statsPct, statsDone > 0 ? 4 : 0)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {[STATISTICS_TOPICS[1], STATISTICS_TOPICS[6], STATISTICS_TOPICS[15]]
            .filter(Boolean)
            .map((topic) => (
              <Link
                key={topic.slug}
                href={`/learn/statistics/${topic.slug}`}
                className="rounded-xl bg-[var(--bg-page)] border border-[var(--border-subtle)] p-4 hover:border-[var(--math-green)] transition group space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px] font-data text-[var(--text-muted)]">
                  <span className="text-[var(--math-green)]">{topic.number}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {topic.estimatedMinutes}m
                  </span>
                </div>
                <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--math-green)] transition">
                  {topic.shortTitle}
                </div>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                  <RichMathText text={topic.summary} inline />
                </p>
              </Link>
            ))}
        </div>
      </section>

      {/* Active Course 2: Calculus I */}
      <section className="elevated-surface rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-data">
              <span className="px-2 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]">
                {calculus.courseCode} · ACTIVE CURRICULUM
              </span>
              <span className="text-[var(--text-muted)]">
                {calculus.chapterCount} Chapters · {calcTotal} Deep Visual Topics
              </span>
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
              {calculus.title}
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {calculus.description}
            </p>
            <p className="text-xs font-data text-[var(--text-muted)] pt-1">{calculus.textbook}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={`/learn/calculus/${calcContinue.slug}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--accent)] text-[#071018] text-sm font-semibold hover:brightness-110 transition"
            >
              <Sparkles className="w-4 h-4" />
              {calcProg?.lastViewedTopic ? `Resume ${calcContinue.number}` : "Start Topic 1.1"}
            </Link>
            <Link
              href="/learn/calculus"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg subtle-surface text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent)] transition"
            >
              <BookOpen className="w-4 h-4 text-[var(--accent)]" />
              Browse All {calcTotal} Topics
            </Link>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
          <div className="flex items-center justify-between text-xs font-data">
            <span className="text-[var(--text-secondary)] flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--math-green)]" />
              Mastery Progress: {calcDone} / {calcTotal} topics completed
            </span>
            <span className="text-[var(--accent)] font-semibold">{calcPct}%</span>
          </div>
          <div className="h-2 rounded-full bg-[var(--bg-page)] overflow-hidden border border-[var(--border-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${Math.max(calcPct, calcDone > 0 ? 4 : 0)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {[CALCULUS_TOPICS[0], CALCULUS_TOPICS[8], CALCULUS_TOPICS[27]]
            .filter(Boolean)
            .map((topic) => (
              <Link
                key={topic.slug}
                href={`/learn/calculus/${topic.slug}`}
                className="rounded-xl bg-[var(--bg-page)] border border-[var(--border-subtle)] p-4 hover:border-[var(--accent)] transition group space-y-1.5"
              >
                <div className="flex items-center justify-between text-[11px] font-data text-[var(--text-muted)]">
                  <span className="text-[var(--math-blue)]">Topic {topic.number}</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {topic.estimatedMinutes}m
                  </span>
                </div>
                <div className="text-sm font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition">
                  {topic.shortTitle}
                </div>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-2 leading-relaxed">
                  <RichMathText text={topic.summary} inline />
                </p>
              </Link>
            ))}
        </div>
      </section>

      {/* Interactive 3Blue1Brown Calculus Sandbox */}
      <section className="space-y-3">
        <CustomFunctionSandbox />
      </section>

      {/* Extensible Roadmap for Future Subjects */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">
            Expanding Curriculum Roadmap
          </h2>
          <span className="text-xs text-[var(--text-muted)]">
            Built on the same topic-by-topic visual engine
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {upcoming.map((subj) => (
            <div
              key={subj.slug}
              className="surface rounded-xl p-5 flex flex-col justify-between gap-3 opacity-85"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-data">
                  <span style={{ color: subj.accentColor }}>{subj.courseCode}</span>
                  <span className="text-[var(--text-muted)]">Planned</span>
                </div>
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{subj.title}</h3>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {subj.description}
                </p>
              </div>
              <div className="text-[11px] font-data text-[var(--text-muted)] flex items-center gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
                <Compass className="w-3.5 h-3.5" />
                <span>{subj.textbook}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="text-xs text-[var(--text-muted)] pt-2">
          Looking for your SIM1002 &amp; SIX1016 Tutorial PDFs &amp; solutions?{" "}
          <Link href="/coursework" className="text-[var(--accent)] hover:underline inline-flex items-center gap-1">
            Open Coursework &amp; Study Guides <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </section>
    </div>
  );
}
