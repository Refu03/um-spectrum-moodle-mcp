"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MathText } from "@/components/MathText";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";
import { useStudyContext } from "@/components/StudyContext";

interface QualityGate {
  passed: boolean;
  score: number;
  checks: Array<{ name: string; passed: boolean; detail: string }>;
  disclaimer: string;
}

interface SourceItem {
  courseName: string;
  sectionName: string;
  resourceName: string;
  unitLabel?: string;
  url?: string;
  excerpt: string;
}

function TutorContent() {
  const searchParams = useSearchParams();
  const { activeCourseId, activeCourseName } = useStudyContext();

  const [skills, setSkills] = useState<Array<{ name: string; title: string }>>([]);
  const [skillName, setSkillName] = useState(searchParams.get("skill") ?? "");
  const [mode, setMode] = useState("rigorous");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [result, setResult] = useState<{
    aiConfigured: boolean;
    provider?: string;
    model?: string;
    routedSkill?: { name: string; title: string; mcpTools: string[] } | null;
    sources: SourceItem[];
    answer: string | null;
    qualityGate: QualityGate | null;
    message?: string;
    error?: string;
  } | null>(null);

  useEffect(() => {
    fetch("/api/skills")
      .then((r) => r.json())
      .then((d) => setSkills(d.skills ?? []));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message,
          courseId: activeCourseId ?? undefined,
          courseName: activeCourseName ?? undefined,
          skillName: skillName || undefined,
          mode,
        }),
      });
      const data = await res.json();
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">AI Tutor & Source Inspector</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Skill-routed academic tutoring with anti-slop quality gate and mandatory source provenance
          </p>
        </div>
        {activeCourseName && (
          <span className="text-xs px-2.5 py-1 rounded subtle-surface">
            Course Context: {activeCourseName}
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="surface rounded p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
              Study Skill (Auto-routed via Orchestrator if blank)
            </label>
            <select
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
            >
              <option value="">Auto-route (moodle-study-orchestrator)</option>
              {skills.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name} — {s.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
              Explanation Mode
            </label>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
            >
              <option value="concise">Concise Explanation</option>
              <option value="detailed">Detailed Explanation</option>
              <option value="rigorous">Rigorous University-Level</option>
              <option value="derivation">Mathematical Derivation</option>
              <option value="intuitive">Intuitive Explanation</option>
              <option value="worked_examples">Worked Examples</option>
              <option value="socratic">Socratic Questioning</option>
            </select>
          </div>
        </div>

        <textarea
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask a conceptual question, request a derivation, compare two lectures, or clarify an assignment requirement..."
          className="w-full p-2.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
        />

        <div className="flex items-center justify-between">
          <span className="text-[11px] text-[var(--text-muted)]">
            Evidence labels: OFFICIAL SOURCE · AI INTERPRETATION · EXTERNAL SOURCE · UNVERIFIED
          </span>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-1.5 text-xs font-medium rounded bg-[var(--accent)] text-white disabled:opacity-50"
          >
            {loading ? "Processing..." : "Submit to Tutor"}
          </button>
        </div>
      </form>

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 surface rounded p-4 space-y-3">
            {result.routedSkill && (
              <div className="text-xs text-[var(--text-muted)]">
                Routed Skill: <span className="font-mono font-medium">{result.routedSkill.name}</span>
                {result.model ? ` · Model: ${result.provider}/${result.model}` : ""}
              </div>
            )}

            {!result.aiConfigured && (
              <div className="subtle-surface rounded p-3 text-xs space-y-1">
                <div className="font-semibold">AI Provider Not Configured</div>
                <p className="text-[var(--text-secondary)]">{result.message}</p>
                <Link href="/settings" className="text-[var(--accent)] underline inline-block">
                  Configure AI Provider in Settings
                </Link>
              </div>
            )}

            {result.error && <div className="text-xs text-red-600">{result.error}</div>}

            {result.answer && (
              <div className="text-sm">
                <MathText text={result.answer} />
              </div>
            )}

            {result.qualityGate && (
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">Anti-Slop Quality Gate</span>
                  <span className="font-mono">
                    Score: {result.qualityGate.score}% ({result.qualityGate.passed ? "PASS" : "FLAGGED"})
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {result.qualityGate.checks.map((c, i) => (
                    <div key={i} className="subtle-surface rounded p-2 text-[11px]">
                      <span className="font-medium">
                        {c.passed ? "✓" : "✗"} {c.name}:
                      </span>{" "}
                      <span className="text-[var(--text-secondary)]">{c.detail}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[10px] text-[var(--text-muted)]">{result.qualityGate.disclaimer}</p>
              </div>
            )}
          </div>

          {/* Source Inspector */}
          <div className="lg:col-span-4 surface rounded p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Source Inspector</h2>
              <ProvenanceBadge type={result.sources.length > 0 ? "OFFICIAL SOURCE" : "UNVERIFIED"} />
            </div>
            {result.sources.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No Moodle file excerpts were matched. Open documents in the{" "}
                <Link href="/library" className="text-[var(--accent)] underline">
                  Learning Library
                </Link>{" "}
                to index them locally for grounded citations.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[60vh] overflow-y-auto">
                {result.sources.map((s, idx) => (
                  <div key={idx} className="subtle-surface rounded p-2.5 text-xs space-y-1">
                    <div className="font-semibold">{s.resourceName}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {s.courseName} · {s.sectionName} {s.unitLabel ? `· ${s.unitLabel}` : ""}
                    </div>
                    <p className="text-[11px] text-[var(--text-secondary)] line-clamp-4">
                      {s.excerpt}
                    </p>
                    {s.url && (
                      <Link
                        href={`/library?fileUrl=${encodeURIComponent(s.url)}&filename=${encodeURIComponent(s.resourceName)}`}
                        className="text-[11px] text-[var(--accent)] underline inline-block"
                      >
                        Open in Reader →
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TutorPage() {
  return (
    <Suspense fallback={<div className="text-xs text-[var(--text-muted)]">Loading tutor...</div>}>
      <TutorContent />
    </Suspense>
  );
}
