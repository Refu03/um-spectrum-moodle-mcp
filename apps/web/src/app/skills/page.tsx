"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

interface SkillItem {
  name: string;
  title: string;
  description: string;
  purpose: string;
  responsibilities: string[];
  mcpTools: string[];
  references: string[];
  examples: string[];
}

export default function StudySkillsPage() {
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [selected, setSelected] = useState<SkillItem | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/skills")
      .then((r) => r.json())
      .then((d) => {
        const list = d.skills ?? [];
        setSkills(list);
        if (list.length > 0) setSelected(list[0]);
      });
  }, []);

  const filtered = skills.filter(
    (s) =>
      !search.trim() ||
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">
            Study Skills Registry ({skills.length})
          </h1>
          <p className="text-xs text-[var(--text-muted)]">
            All 20 specialised Agent Skills loaded directly from moodle-study-skills/
          </p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter skills..."
          className="px-3 py-1.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 surface rounded p-2.5 max-h-[75vh] overflow-y-auto space-y-1.5">
          {filtered.map((s) => (
            <button
              key={s.name}
              type="button"
              onClick={() => setSelected(s)}
              className={`block w-full text-left p-2.5 rounded subtle-surface text-xs ${
                selected?.name === s.name ? "ring-1 ring-[var(--accent)]" : ""
              }`}
            >
              <div className="font-mono font-semibold">{s.name}</div>
              <div className="text-[11px] text-[var(--text-muted)] line-clamp-2 mt-0.5">
                {s.description}
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-7 surface rounded p-5">
          {!selected ? (
            <p className="text-xs text-[var(--text-muted)]">Select a skill to inspect.</p>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[11px] px-2 py-0.5 rounded subtle-surface">
                    {selected.name}
                  </span>
                  <h2 className="text-lg font-semibold mt-1">{selected.title}</h2>
                </div>
                <Link
                  href={`/tutor?skill=${encodeURIComponent(selected.name)}`}
                  className="px-3 py-1.5 rounded bg-[var(--accent)] text-white font-medium"
                >
                  Open in AI Tutor →
                </Link>
              </div>

              <p className="text-[var(--text-secondary)]">{selected.description}</p>

              {selected.responsibilities.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-1">Responsibilities</h3>
                  <ul className="list-disc pl-4 space-y-1 text-[var(--text-secondary)]">
                    {selected.responsibilities.map((r, i) => (
                      <li key={i}>{r}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h3 className="font-semibold mb-1">
                  Linked Moodle MCP Tools ({selected.mcpTools.length})
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selected.mcpTools.map((t) => (
                    <span key={t} className="font-mono text-[11px] px-2 py-0.5 rounded subtle-surface">
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="text-[11px] text-[var(--text-muted)] pt-2 border-t border-[var(--border-subtle)]">
                References: {selected.references.join(", ") || "None"} · Examples:{" "}
                {selected.examples.join(", ") || "None"}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
