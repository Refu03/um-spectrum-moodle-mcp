"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  PlayCircle,
  Search,
  Sparkles,
} from "lucide-react";
import { CALCULUS_TOPICS, getChaptersWithTopics } from "@/lib/curriculum/calculus";
import { CustomFunctionSandbox } from "@/components/visuals/CustomFunctionSandbox";

interface TopicProgress {
  status: "not_started" | "in_progress" | "completed";
  checksPassed: number;
  checksTotal: number;
}

export default function CalculusSyllabusPage() {
  const [chapterFilter, setChapterFilter] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<"syllabus" | "sandbox">("syllabus");
  const [progressMap, setProgressMap] = useState<Record<string, TopicProgress>>({});
  const [lastViewed, setLastViewed] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/learn/progress?subject=calculus")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.byTopic) setProgressMap(data.byTopic);
        if (data?.lastViewedTopic) setLastViewed(data.lastViewedTopic);
      })
      .catch(() => {});
  }, []);

  const chaptersWithTopics = useMemo(() => getChaptersWithTopics(), []);

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return chaptersWithTopics
      .filter((g) => chapterFilter === "all" || g.chapter.id === chapterFilter)
      .map((g) => ({
        ...g,
        topics: g.topics.filter((t) => {
          if (!q) return true;
          return (
            t.title.toLowerCase().includes(q) ||
            t.number.toLowerCase().includes(q) ||
            t.summary.toLowerCase().includes(q) ||
            t.stewartRef.toLowerCase().includes(q) ||
            t.lectureRef.toLowerCase().includes(q)
          );
        }),
      }))
      .filter((g) => g.topics.length > 0);
  }, [chaptersWithTopics, chapterFilter, query]);

  const completedTotal = CALCULUS_TOPICS.filter(
    (t) => progressMap[t.slug]?.status === "completed",
  ).length;
  const pct = Math.round((completedTotal / CALCULUS_TOPICS.length) * 100);
  const resumeTopic =
    CALCULUS_TOPICS.find((t) => t.slug === lastViewed) ?? CALCULUS_TOPICS[0];

  return (
    <div className="space-y-8 pb-12">
      {/* Top Breadcrumb + Hero */}
      <div className="space-y-4">
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--accent)] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Visual Learning Academy
        </Link>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text-primary)]">
              Calculus I: Early Transcendentals
            </h1>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              Structured topic-by-topic from <strong className="text-[var(--text-primary)]">Stewart 8th Edition</strong> (Chapters 1–6.1) and mapped to your <strong className="text-[var(--text-primary)]">SIM1002 Weeks 1–9 &amp; Tutorials 1–11</strong>. Every topic pairs deep intuitive prose with live 3Blue1Brown animated graphs.
            </p>
          </div>

          <Link
            href={`/learn/calculus/${resumeTopic.slug}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--accent)] text-[#071018] text-sm font-semibold hover:brightness-110 transition shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            {lastViewed ? `Continue ${resumeTopic.number}` : "Start Topic 1.1"}
          </Link>
        </div>

        {/* Overall Progress Strip */}
        <div className="surface rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[220px] space-y-1.5">
            <div className="flex items-center justify-between text-xs font-data">
              <span className="text-[var(--text-secondary)]">
                Course Mastery: {completedTotal} / {CALCULUS_TOPICS.length} Topics
              </span>
              <span className="text-[var(--accent)] font-semibold">{pct}%</span>
            </div>
            <div className="h-2 rounded-full bg-[var(--bg-page)] overflow-hidden border border-[var(--border-subtle)]">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${Math.max(pct, completedTotal > 0 ? 4 : 0)}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => setTab("syllabus")}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                tab === "syllabus"
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "subtle-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Topic-by-Topic Syllabus
            </button>
            <button
              type="button"
              onClick={() => setTab("sandbox")}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                tab === "sandbox"
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "subtle-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              3B1B Graph Sandbox
            </button>
          </div>
        </div>
      </div>

      {tab === "sandbox" ? (
        <CustomFunctionSandbox />
      ) : (
        <>
          {/* Filter & Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setChapterFilter("all")}
                className={`px-3 py-1.5 rounded-lg border transition ${
                  chapterFilter === "all"
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
                    : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                All Chapters ({CALCULUS_TOPICS.length})
              </button>
              {chaptersWithTopics.map(({ chapter, topics }) => (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => setChapterFilter(chapter.id)}
                  className={`px-3 py-1.5 rounded-lg border transition ${
                    chapterFilter === chapter.id
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
                      : "border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Ch {chapter.number} ({topics.length})
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search topic, theorem, Week..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
          </div>

          {/* Chapter-by-Chapter Topic List */}
          <div className="space-y-10">
            {filteredGroups.length === 0 ? (
              <div className="surface rounded-xl p-8 text-center text-sm text-[var(--text-muted)]">
                No Calculus topics matched &ldquo;{query}&rdquo;. Try clearing your search filter.
              </div>
            ) : (
              filteredGroups.map(({ chapter, topics }) => {
                const chDone = topics.filter(
                  (t) => progressMap[t.slug]?.status === "completed",
                ).length;

                return (
                  <section key={chapter.id} className="space-y-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                      <div className="space-y-1">
                        <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)] flex items-center gap-2.5">
                          <span
                            className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: chapter.accentColor }}
                          />
                          Chapter {chapter.number}: {chapter.title}
                        </h2>
                        <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
                          {chapter.subtitle}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-xs font-data text-[var(--text-muted)]">
                        <span>{chapter.stewartRange}</span>
                        <span>·</span>
                        <span>{chapter.simWeeks}</span>
                        <span>·</span>
                        <span style={{ color: chapter.accentColor }}>
                          {chDone}/{topics.length} done
                        </span>
                      </div>
                    </div>

                    <div className="divide-y divide-[var(--border-subtle)] surface rounded-xl overflow-hidden">
                      {topics.map((topic) => {
                        const prog = progressMap[topic.slug];
                        const isDone = prog?.status === "completed";
                        const isStarted = prog?.status === "in_progress";

                        return (
                          <Link
                            key={topic.slug}
                            href={`/learn/calculus/${topic.slug}`}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 hover:bg-[var(--bg-elevated)] transition group"
                          >
                            <div className="flex items-start gap-3.5 min-w-0">
                              <div className="mt-0.5 shrink-0">
                                {isDone ? (
                                  <CheckCircle2 className="w-5 h-5 text-[var(--math-green)]" />
                                ) : isStarted ? (
                                  <PlayCircle className="w-5 h-5 text-[var(--math-gold)]" />
                                ) : (
                                  <Circle className="w-5 h-5 text-[var(--border-strong)] group-hover:text-[var(--accent)] transition" />
                                )}
                              </div>
                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-data text-xs font-semibold text-[var(--accent)]">
                                    §{topic.number}
                                  </span>
                                  <h3 className="text-base font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)] transition">
                                    {topic.title}
                                  </h3>
                                </div>
                                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                                  {topic.summary}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-data text-[var(--text-muted)]">
                                  <span className="px-2 py-0.5 rounded bg-[var(--bg-page)] border border-[var(--border-subtle)]">
                                    {topic.stewartRef.split(" (")[0]}
                                  </span>
                                  <span className="px-2 py-0.5 rounded bg-[var(--bg-page)] border border-[var(--border-subtle)]">
                                    {topic.lectureRef}
                                  </span>
                                  {topic.tutorialRef && (
                                    <span className="px-2 py-0.5 rounded bg-[var(--bg-page)] border border-[var(--border-subtle)]">
                                      {topic.tutorialRef}
                                    </span>
                                  )}
                                  <span className="inline-flex items-center gap-1 ml-1">
                                    <Clock className="w-3 h-3" /> {topic.estimatedMinutes} min
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="shrink-0 flex items-center gap-1.5 text-xs font-medium text-[var(--accent)] sm:pl-4">
                              <span>{isDone ? "Review" : isStarted ? "Continue" : "Study"}</span>
                              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  </section>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
