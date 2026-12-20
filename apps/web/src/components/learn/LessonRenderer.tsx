"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eye,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { TopicLesson, WorkedExample } from "@/lib/curriculum/types";
import { CalculusVisualizer } from "../visuals/CalculusVisualizer";
import { DisplayFormula, RichMathText } from "./RichMathText";

function WorkedExampleCard({ ex, index }: { ex: WorkedExample; index: number }) {
  const [revealedCount, setRevealedCount] = useState(ex.steps.length);
  const allRevealed = revealedCount >= ex.steps.length;

  return (
    <article className="surface rounded-xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="space-y-1">
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Example {index + 1}: <RichMathText text={ex.title} inline />
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs font-data text-[var(--text-muted)]">
            <span>{ex.source}</span>
            <span>·</span>
            <span
              className={
                ex.difficulty === "Exam-Level"
                  ? "text-[var(--math-gold)]"
                  : ex.difficulty === "Standard"
                    ? "text-[var(--math-blue)]"
                    : "text-[var(--math-green)]"
              }
            >
              {ex.difficulty}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setRevealedCount(allRevealed ? 0 : ex.steps.length)}
          className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md subtle-surface text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition"
        >
          <Eye className="w-3.5 h-3.5" />
          {allRevealed ? "Hide Steps (Self-Test)" : "Reveal All Steps"}
        </button>
      </div>

      {/* Problem statement */}
      <div className="rounded-lg bg-[var(--bg-page)] border border-[var(--border-subtle)] p-4">
        <RichMathText text={ex.problem} className="text-sm sm:text-[15px] leading-relaxed text-[var(--text-primary)]" />
      </div>

      {/* Strategy */}
      <div className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]">
        <Lightbulb className="w-4 h-4 text-[var(--math-gold)] shrink-0 mt-0.5" />
        <RichMathText text={`**Strategy:** ${ex.strategy}`} />
      </div>

      {/* Steps */}
      <div className="space-y-3 pt-1">
        {ex.steps.slice(0, revealedCount).map((step, si) => (
          <div
            key={si}
            className="rounded-lg bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 space-y-2"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--math-blue)]">
              <span className="font-data px-1.5 py-0.5 rounded bg-[var(--accent-soft)]">
                Step {si + 1}
              </span>
              <RichMathText text={step.label} inline />
            </div>
            <DisplayFormula tex={step.math} />
            <RichMathText text={step.why} className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed" />
          </div>
        ))}

        {!allRevealed && (
          <button
            type="button"
            onClick={() => setRevealedCount((c) => Math.min(ex.steps.length, c + 1))}
            className="w-full py-2.5 rounded-lg border border-dashed border-[var(--accent)] text-xs font-medium text-[var(--accent)] hover:bg-[var(--accent-soft)] transition"
          >
            Reveal Step {revealedCount + 1} of {ex.steps.length}
          </button>
        )}
      </div>

      {allRevealed && (
        <div className="rounded-lg bg-[rgba(131,193,103,0.08)] border border-[rgba(131,193,103,0.3)] p-3.5 text-sm">
          <RichMathText
            text={`**Final Answer:** ${ex.finalAnswer}`}
            className="text-[var(--text-primary)] leading-relaxed"
          />
        </div>
      )}
    </article>
  );
}

export function LessonRenderer({
  lesson,
  onQuizProgress,
}: {
  lesson: TopicLesson;
  onQuizProgress?: (passed: number, total: number) => void;
}) {
  const [openProofs, setOpenProofs] = useState<Record<number, boolean>>({ 0: true });
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [shownHints, setShownHints] = useState<Record<string, boolean>>({});

  const handleSelectOption = (qId: string, optionIndex: number) => {
    const next = { ...selectedAnswers, [qId]: optionIndex };
    setSelectedAnswers(next);
    if (onQuizProgress) {
      const passed = lesson.quickChecks.filter((q) => next[q.id] === q.correctIndex).length;
      onQuizProgress(passed, lesson.quickChecks.length);
    }
  };

  return (
    <div className="space-y-12">
      {/* Section 1: 3Blue1Brown Visual Intuition Hook */}
      <section id="intuition" className="scroll-mt-20 space-y-4">
        <div className="surface rounded-xl p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--math-blue)]">
            <Sparkles className="w-4 h-4" />
            <span>Geometric Intuition First</span>
          </div>
          <h2 className="font-editorial text-2xl sm:text-[1.7rem] font-medium tracking-tight text-[var(--text-primary)] leading-snug">
            <RichMathText text={lesson.hook.question} inline />
          </h2>
          <RichMathText text={lesson.hook.story} className="lesson-prose" />
        </div>
      </section>

      {/* Section 2: Interactive 3B1B Visual Lab */}
      <section id="visual-lab" className="scroll-mt-20 space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
          Interactive Visual Exploration
        </h2>
        {lesson.visuals.map((spec, idx) => (
          <CalculusVisualizer key={`${lesson.slug}-vis-${idx}`} spec={spec} />
        ))}
      </section>

      {/* Section 3: Core Theory, Formal Definitions & Proofs */}
      <section id="theory" className="scroll-mt-20 space-y-6">
        <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
          Core Concepts, Definitions &amp; Theorems
        </h2>

        {lesson.blocks.map((block, idx) => {
          if (block.type === "prose") {
            return (
              <div key={idx} className="space-y-3 pt-2">
                {block.heading && (
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    <RichMathText text={block.heading} inline />
                  </h3>
                )}
                {block.paragraphs.map((p, pi) => (
                  <RichMathText key={pi} text={p} className="lesson-prose" />
                ))}
              </div>
            );
          }

          if (block.type === "definition") {
            return (
              <div
                key={idx}
                className="rounded-xl p-5 sm:p-6 bg-[rgba(88,196,221,0.06)] border border-[rgba(88,196,221,0.28)] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-[var(--math-blue)]" />
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      <RichMathText text={block.title} inline />
                    </h3>
                  </div>
                  {block.source && (
                    <span className="font-data text-[11px] text-[var(--math-blue)]">{block.source}</span>
                  )}
                </div>
                <RichMathText text={block.body} className="lesson-prose text-[0.98rem]" />
                {block.formula && <DisplayFormula tex={block.formula} />}
                {block.note && (
                  <RichMathText
                    text={block.note}
                    className="text-xs sm:text-sm text-[var(--text-secondary)] pt-2 border-t border-[rgba(88,196,221,0.18)]"
                  />
                )}
              </div>
            );
          }

          if (block.type === "theorem") {
            const isProofOpen = !!openProofs[idx];
            return (
              <div
                key={idx}
                className="rounded-xl p-5 sm:p-6 bg-[rgba(240,172,95,0.06)] border border-[rgba(240,172,95,0.3)] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-[var(--math-gold)]" />
                    <h3 className="text-base font-semibold text-[var(--text-primary)]">
                      <RichMathText text={block.title} inline />
                    </h3>
                  </div>
                  {block.source && (
                    <span className="font-data text-[11px] text-[var(--math-gold)]">{block.source}</span>
                  )}
                </div>
                <RichMathText text={block.statement} className="lesson-prose text-[0.98rem]" />
                {block.formula && <DisplayFormula tex={block.formula} />}
                {block.note && (
                  <RichMathText
                    text={block.note}
                    className="text-xs sm:text-sm text-[var(--text-secondary)] pt-2 border-t border-[rgba(240,172,95,0.2)]"
                  />
                )}

                {block.proofSteps && block.proofSteps.length > 0 && (
                  <div className="pt-2 border-t border-[rgba(240,172,95,0.2)]">
                    <button
                      type="button"
                      onClick={() => setOpenProofs((p) => ({ ...p, [idx]: !p[idx] }))}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--math-purple)] hover:underline"
                    >
                      {isProofOpen ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                      <RichMathText text={block.proofTitle || "Step-by-Step Proof"} inline />
                    </button>
                    {isProofOpen && (
                      <ol className="mt-3 space-y-2 list-decimal pl-5 text-sm text-[var(--text-secondary)] leading-relaxed">
                        {block.proofSteps.map((step, si) => (
                          <li key={si}>
                            <RichMathText text={step} inline />
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                )}
              </div>
            );
          }

          if (block.type === "intuition") {
            return (
              <div
                key={idx}
                className="rounded-xl p-5 bg-[rgba(179,136,217,0.07)] border border-[rgba(179,136,217,0.28)] space-y-2"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-[var(--math-purple)]">
                  <Lightbulb className="w-4 h-4" />
                  <RichMathText text={block.title} inline />
                </div>
                <RichMathText text={block.body} className="lesson-prose text-[0.97rem]" />
              </div>
            );
          }

          if (block.type === "formula-grid") {
            return (
              <div key={idx} className="space-y-3 pt-2">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">
                  <RichMathText text={block.heading} inline />
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {block.items.map((item, ii) => (
                    <div key={ii} className="surface rounded-xl p-4 space-y-2">
                      <div className="text-xs font-semibold text-[var(--math-blue)]">
                        <RichMathText text={item.name} inline />
                      </div>
                      <DisplayFormula tex={item.formula} className="my-0" />
                      <RichMathText text={item.meaning} className="text-xs text-[var(--text-secondary)] leading-relaxed" />
                    </div>
                  ))}
                </div>
              </div>
            );
          }

          if (block.type === "callout") {
            const palette =
              block.tone === "warning"
                ? {
                    bg: "bg-[rgba(252,98,85,0.07)]",
                    border: "border-[rgba(252,98,85,0.3)]",
                    text: "text-[var(--math-red)]",
                    Icon: AlertTriangle,
                  }
                : block.tone === "exam"
                  ? {
                      bg: "bg-[rgba(247,224,67,0.06)]",
                      border: "border-[rgba(247,224,67,0.28)]",
                      text: "text-[var(--math-yellow)]",
                      Icon: GraduationCap,
                    }
                  : {
                      bg: "bg-[rgba(131,193,103,0.07)]",
                      border: "border-[rgba(131,193,103,0.28)]",
                      text: "text-[var(--math-green)]",
                      Icon: Lightbulb,
                    };
            const Icon = palette.Icon;
            return (
              <div key={idx} className={`rounded-xl p-5 ${palette.bg} border ${palette.border} space-y-2`}>
                <div className={`flex items-center gap-2 text-sm font-semibold ${palette.text}`}>
                  <Icon className="w-4 h-4 shrink-0" />
                  <RichMathText text={block.title} inline />
                </div>
                <RichMathText text={block.body} className="text-sm text-[var(--text-secondary)] leading-relaxed" />
              </div>
            );
          }

          return null;
        })}
      </section>

      {/* Section 4: Common Pitfalls & Misconceptions */}
      {lesson.misconceptions.length > 0 && (
        <section id="misconceptions" className="scroll-mt-20 space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            Common Traps &amp; Misconceptions
          </h2>
          <div className="space-y-4">
            {lesson.misconceptions.map((m, idx) => (
              <div
                key={idx}
                className="surface rounded-xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div className="rounded-lg bg-[rgba(252,98,85,0.07)] border border-[rgba(252,98,85,0.25)] p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--math-red)]">
                    <ShieldAlert className="w-4 h-4" />
                    <span>The Trap</span>
                  </div>
                  <RichMathText text={m.trap} className="text-sm font-medium text-[var(--text-primary)]" />
                  <RichMathText text={m.whyItHappens} className="text-xs text-[var(--text-secondary)] leading-relaxed" />
                </div>

                <div className="rounded-lg bg-[rgba(131,193,103,0.07)] border border-[rgba(131,193,103,0.25)] p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--math-green)]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>The Reality</span>
                  </div>
                  <RichMathText text={m.correction} className="text-sm text-[var(--text-primary)] leading-relaxed" />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 5: Worked Examples */}
      <section id="examples" className="scroll-mt-20 space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            Step-by-Step Worked Examples
          </h2>
          <p className="text-sm text-[var(--text-muted)]">
            Drawn directly from your official lectures, textbooks, and tutorials. Click &ldquo;Hide Steps&rdquo; to test yourself line by line.
          </p>
        </div>
        <div className="space-y-5">
          {lesson.workedExamples.map((ex, idx) => (
            <WorkedExampleCard key={idx} ex={ex} index={idx} />
          ))}
        </div>
      </section>

      {/* Section 6: Interactive Quick-Check Quiz */}
      <section id="quick-check" className="scroll-mt-20 space-y-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">
            Check Your Understanding
          </h2>
          <span className="font-data text-xs text-[var(--text-muted)]">
            {lesson.quickChecks.filter((q) => selectedAnswers[q.id] === q.correctIndex).length} /{" "}
            {lesson.quickChecks.length} correct
          </span>
        </div>

        <div className="space-y-4">
          {lesson.quickChecks.map((q, qi) => {
            const picked = selectedAnswers[q.id];
            const answered = picked !== undefined;
            const isCorrect = picked === q.correctIndex;

            return (
              <div key={q.id} className="surface rounded-xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm sm:text-[15px] font-medium text-[var(--text-primary)] leading-relaxed">
                    <span className="font-data text-xs text-[var(--math-blue)] mr-2">Q{qi + 1}.</span>
                    <RichMathText text={q.prompt} inline />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShownHints((h) => ({ ...h, [q.id]: !h[q.id] }))}
                    className="shrink-0 inline-flex items-center gap-1 text-xs text-[var(--text-muted)] hover:text-[var(--math-gold)] transition"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    Hint
                  </button>
                </div>

                {shownHints[q.id] && (
                  <div className="rounded-lg bg-[rgba(240,172,95,0.08)] border border-[rgba(240,172,95,0.25)] px-3.5 py-2.5 text-xs text-[var(--text-secondary)]">
                    <RichMathText text={`**Hint:** ${q.hint}`} inline />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt, oi) => {
                    let style =
                      "border-[var(--border-subtle)] bg-[var(--bg-page)] hover:border-[var(--accent)] text-[var(--text-primary)]";
                    if (answered) {
                      if (oi === q.correctIndex) {
                        style =
                          "border-[var(--math-green)] bg-[rgba(131,193,103,0.12)] text-[var(--text-primary)]";
                      } else if (oi === picked) {
                        style =
                          "border-[var(--math-red)] bg-[rgba(252,98,85,0.12)] text-[var(--text-primary)]";
                      } else {
                        style = "border-[var(--border-subtle)] bg-[var(--bg-page)] opacity-60";
                      }
                    }

                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => handleSelectOption(q.id, oi)}
                        className={`text-left px-4 py-3 rounded-lg border text-sm transition flex items-center justify-between gap-2 ${style}`}
                      >
                        <RichMathText text={opt} inline />
                        {answered && oi === q.correctIndex && (
                          <CheckCircle2 className="w-4 h-4 text-[var(--math-green)] shrink-0" />
                        )}
                        {answered && oi === picked && oi !== q.correctIndex && (
                          <XCircle className="w-4 h-4 text-[var(--math-red)] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div
                    className={`rounded-lg p-3.5 text-xs sm:text-sm leading-relaxed border ${
                      isCorrect
                        ? "bg-[rgba(131,193,103,0.08)] border-[rgba(131,193,103,0.3)] text-[var(--text-primary)]"
                        : "bg-[rgba(252,98,85,0.08)] border-[rgba(252,98,85,0.3)] text-[var(--text-primary)]"
                    }`}
                  >
                    <RichMathText
                      text={`${isCorrect ? "**Correct!** " : "**Not quite.** "}${q.explanation}`}
                      inline
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 7: Key Takeaways */}
      <section id="takeaways" className="scroll-mt-20 surface rounded-xl p-6 space-y-3">
        <h2 className="text-lg font-semibold text-[var(--text-primary)]">Key Takeaways to Remember</h2>
        <ul className="space-y-2 text-sm text-[var(--text-secondary)] leading-relaxed list-disc pl-5">
          {lesson.keyTakeaways.map((item, i) => (
            <li key={i}>
              <RichMathText text={item} inline />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
