"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  ListTree,
  PanelLeftClose,
  PanelLeftOpen,
  Sigma,
} from "lucide-react";
import { LessonRenderer } from "@/components/learn/LessonRenderer";
import { RichMathText } from "@/components/learn/RichMathText";
import { useStudyContext } from "@/components/StudyContext";
import {
  BASIC_MATH_TOPICS,
  getAdjacentBasicMathTopics,
  getBasicMathChaptersWithTopics,
  getBasicMathTopic,
} from "@/lib/curriculum/basic-math";

const TOC_ANCHORS = [
  { id: "intuition", label: "Visual Intuition" },
  { id: "visual-lab", label: "Interactive Lab" },
  { id: "theory", label: "Definitions & Proofs" },
  { id: "misconceptions", label: "Common Traps" },
  { id: "examples", label: "Worked Examples" },
  { id: "quick-check", label: "Self-Check Quiz" },
  { id: "takeaways", label: "Key Takeaways" },
];

export default function BasicMathTopicPage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === "string" ? params.slug : "";
  const { notify } = useStudyContext();

  const lesson = useMemo(() => getBasicMathTopic(slug), [slug]);
  const { prev, next, index } = useMemo(() => getAdjacentBasicMathTopics(slug), [slug]);
  const chapters = useMemo(() => getBasicMathChaptersWithTopics(), []);

  const [railOpen, setRailOpen] = useState(true);
  const [progressMap, setProgressMap] = useState<
    Record<string, { status: "not_started" | "in_progress" | "completed" }>
  >({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/learn/progress?subject=basic-mathematics")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.byTopic) setProgressMap(data.byTopic);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!lesson) return;
    fetch("/api/learn/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subjectSlug: "basic-mathematics",
        topicSlug: lesson.slug,
      }),
    }).catch(() => {});
  }, [lesson]);

  if (!lesson) {
    return (
      <div className="surface rounded-xl p-8 max-w-xl mx-auto text-center space-y-4">
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">Topic Not Found</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          We couldn&apos;t find a Basic Mathematics lesson matching <code className="font-data">{slug}</code>.
        </p>
        <Link
          href="/learn/basic-mathematics"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--math-gold)] text-[#140e06] text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Basic Mathematics Syllabus
        </Link>
      </div>
    );
  }

  const isCompleted = progressMap[lesson.slug]?.status === "completed";

  const toggleMastered = async () => {
    setSaving(true);
    const nextStatus = isCompleted ? "in_progress" : "completed";
    setProgressMap((prevMap) => ({
      ...prevMap,
      [lesson.slug]: { status: nextStatus },
    }));
    try {
      const res = await fetch("/api/learn/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subjectSlug: "basic-mathematics",
          topicSlug: lesson.slug,
          status: nextStatus,
        }),
      });
      if (res.ok) {
        notify(
          nextStatus === "completed"
            ? `Marked Basic Math ${lesson.number} as mastered!`
            : `Updated ${lesson.number} to in progress.`,
          nextStatus === "completed" ? "success" : "info",
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const handleQuizProgress = (passed: number, total: number) => {
    const autoComplete = passed === total && total > 0;
    const nextStatus = autoComplete || isCompleted ? "completed" : "in_progress";
    if (autoComplete && !isCompleted) {
      setProgressMap((m) => ({ ...m, [lesson.slug]: { status: "completed" } }));
      notify(`All ${total} checks passed — Basic Math ${lesson.number} mastered!`, "success");
    }
    fetch("/api/learn/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subjectSlug: "basic-mathematics",
        topicSlug: lesson.slug,
        status: nextStatus,
        checksPassed: passed,
        checksTotal: total,
      }),
    }).catch(() => {});
  };

  return (
    <div className="flex items-start gap-6 pb-16">
      {/* Left Collapsible Topic Navigator Rail */}
      {railOpen && (
        <aside className="hidden lg:block w-64 shrink-0 sticky top-4 max-h-[calc(100vh-5.5rem)] overflow-y-auto surface rounded-xl p-3 space-y-4">
          <div className="flex items-center justify-between px-1.5 pb-2 border-b border-[var(--border-subtle)]">
            <Link
              href="/learn/basic-mathematics"
              className="text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--math-gold)] flex items-center gap-1.5"
            >
              <Sigma className="w-3.5 h-3.5 text-[var(--math-gold)]" />
              Basic Math ({BASIC_MATH_TOPICS.length})
            </Link>
            <button
              type="button"
              onClick={() => setRailOpen(false)}
              title="Hide topic list"
              className="p-1 rounded hover:bg-[var(--bg-subtle)] text-[var(--text-muted)]"
            >
              <PanelLeftClose className="w-3.5 h-3.5" />
            </button>
          </div>

          <nav className="space-y-4">
            {chapters.map(({ chapter, topics }) => (
              <div key={chapter.id} className="space-y-1">
                <div className="px-1.5 text-[11px] font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full shrink-0"
                    style={{ backgroundColor: chapter.accentColor }}
                  />
                  <span className="truncate">
                    Mod {chapter.number}: {chapter.title}
                  </span>
                </div>
                <div className="space-y-0.5">
                  {topics.map((t) => {
                    const active = t.slug === lesson.slug;
                    const done = progressMap[t.slug]?.status === "completed";
                    return (
                      <Link
                        key={t.slug}
                        href={`/learn/basic-mathematics/${t.slug}`}
                        className={`flex items-center gap-2 px-2 py-1.5 rounded-md text-xs transition ${
                          active
                            ? "bg-[rgba(240,172,95,0.16)] text-[var(--math-gold)] font-semibold"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[var(--math-green)] shrink-0" />
                        ) : (
                          <Circle className="w-3 h-3 text-[var(--border-strong)] shrink-0" />
                        )}
                        <span className="font-data text-[10px] opacity-80 shrink-0">{t.number}</span>
                        <span className="truncate">{t.shortTitle}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </aside>
      )}

      {/* Main Long-Form Lesson Column */}
      <div className="flex-1 min-w-0 max-w-4xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {!railOpen && (
              <button
                type="button"
                onClick={() => setRailOpen(true)}
                className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md subtle-surface text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <PanelLeftOpen className="w-3.5 h-3.5" />
                Topics
              </button>
            )}
            <Link
              href="/learn/basic-mathematics"
              className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--math-gold)] transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Basic Math Topics
            </Link>
            <span className="text-xs text-[var(--text-muted)]">·</span>
            <span className="font-data text-xs text-[var(--text-muted)]">
              Topic {index + 1} of {BASIC_MATH_TOPICS.length}
            </span>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={toggleMastered}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition border ${
              isCompleted
                ? "border-[var(--math-green)] bg-[rgba(131,193,103,0.14)] text-[var(--math-green)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--math-gold)]"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {isCompleted ? "Mastered" : "Mark Topic Mastered"}
          </button>
        </div>

        <header className="space-y-4 pb-6 border-b border-[var(--border-subtle)]">
          <h1 className="font-editorial text-3xl sm:text-4xl font-medium tracking-tight text-[var(--text-primary)] leading-tight">
            {lesson.number} &nbsp;<RichMathText text={lesson.title} inline />
          </h1>
          <p className="text-base text-[var(--text-secondary)] leading-relaxed max-w-3xl">
            <RichMathText text={lesson.summary} inline />
          </p>

          <div className="flex flex-wrap items-center gap-2 text-xs font-data text-[var(--text-secondary)] pt-1">
            <span className="px-2.5 py-1 rounded-md bg-[rgba(240,172,95,0.15)] text-[var(--math-gold)]">
              {lesson.stewartRef}
            </span>
            <span className="px-2.5 py-1 rounded-md subtle-surface">{lesson.lectureRef}</span>
            {lesson.tutorialRef && (
              <span className="px-2.5 py-1 rounded-md subtle-surface">{lesson.tutorialRef}</span>
            )}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md subtle-surface text-[var(--text-muted)]">
              <Clock className="w-3.5 h-3.5" />
              ~{lesson.estimatedMinutes} min study
            </span>
          </div>
        </header>

        <LessonRenderer lesson={lesson} onQuizProgress={handleQuizProgress} />

        <footer className="pt-8 border-t border-[var(--border-subtle)] space-y-5">
          <div className="surface rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Finished studying Topic {lesson.number}?
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Mark this lesson mastered to update your 14-Week SIM1001 Basic Mathematics mastery bar.
              </p>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={toggleMastered}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                isCompleted
                  ? "bg-[rgba(131,193,103,0.16)] text-[var(--math-green)] border border-[var(--math-green)]"
                  : "bg-[var(--math-gold)] text-[#140e06] hover:brightness-110"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isCompleted ? "Mastered ✓" : "Mark Topic Mastered"}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {prev ? (
              <Link
                href={`/learn/basic-mathematics/${prev.slug}`}
                className="surface rounded-xl p-4 hover:border-[var(--math-gold)] transition flex items-center gap-3 group"
              >
                <ArrowLeft className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--math-gold)] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[11px] font-data text-[var(--text-muted)]">Previous Topic</div>
                  <div className="text-sm font-semibold text-[var(--text-primary)] truncate group-hover:text-[var(--math-gold)]">
                    {prev.number} {prev.shortTitle}
                  </div>
                </div>
              </Link>
            ) : (
              <div />
            )}

            {next ? (
              <Link
                href={`/learn/basic-mathematics/${next.slug}`}
                className="surface rounded-xl p-4 hover:border-[var(--math-gold)] transition flex items-center justify-between gap-3 group text-right"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-data text-[var(--text-muted)]">Next Topic</div>
                  <div className="text-sm font-semibold text-[var(--text-primary)] truncate group-hover:text-[var(--math-gold)]">
                    {next.number} {next.shortTitle}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--math-gold)] shrink-0" />
              </Link>
            ) : (
              <Link
                href="/learn/basic-mathematics"
                className="surface rounded-xl p-4 hover:border-[var(--math-gold)] transition flex items-center justify-between gap-3 text-right"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-[11px] font-data text-[var(--math-gold)]">All 14 Weeks Complete</div>
                  <div className="text-sm font-semibold text-[var(--text-primary)]">
                    Return to Basic Math Roadmap
                  </div>
                </div>
                <CheckCircle2 className="w-4 h-4 text-[var(--math-gold)] shrink-0" />
              </Link>
            )}
          </div>
        </footer>
      </div>

      {/* Right Sticky On-This-Page Jump Outline */}
      <aside className="hidden xl:block w-48 shrink-0 sticky top-4 space-y-2.5 text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-[var(--text-muted)] px-2">
          <ListTree className="w-3.5 h-3.5" />
          <span>On This Page</span>
        </div>
        <ul className="space-y-1 border-l border-[var(--border-subtle)] pl-2.5">
          {TOC_ANCHORS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="block py-1 text-[var(--text-muted)] hover:text-[var(--math-gold)] transition"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
