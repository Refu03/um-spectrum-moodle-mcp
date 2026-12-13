"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";
import { useStudyContext } from "@/components/StudyContext";

interface CourseItem {
  id: number;
  fullname: string;
  shortname: string;
  summary: string;
  progress: number | null;
  lastAccess: { formatted: string } | null;
  lastAccessUnix: number;
  courseUrl: string;
}

export default function CoursesPage() {
  const { setActiveCourse, activeCourseId, notify } = useStudyContext();
  const [courses, setCourses] = useState<CourseItem[]>([]);
  const [configured, setConfigured] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "recent">("name");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/moodle/courses")
      .then((r) => r.json())
      .then((d) => {
        setConfigured(d.configured !== false);
        setError(d.error ?? null);
        setCourses(d.courses ?? []);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = courses.filter(
      (c) =>
        !q ||
        c.fullname.toLowerCase().includes(q) ||
        c.shortname.toLowerCase().includes(q) ||
        c.summary.toLowerCase().includes(q)
    );
    return [...list].sort((a, b) =>
      sortBy === "recent"
        ? b.lastAccessUnix - a.lastAccessUnix
        : a.fullname.localeCompare(b.fullname)
    );
  }, [courses, search, sortBy]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight">My Courses</h1>
          <ProvenanceBadge type="OFFICIAL SOURCE" />
        </div>
        <div className="flex items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter courses..."
            className="px-3 py-1.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "name" | "recent")}
            className="px-2.5 py-1.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <option value="name">Sort: Course Name</option>
            <option value="recent">Sort: Recently Accessed</option>
          </select>
        </div>
      </div>

      {!configured && (
        <div className="surface rounded p-4 text-xs text-[var(--text-secondary)]">
          Moodle is not configured ({error}). Go to{" "}
          <Link href="/settings" className="text-[var(--accent)] underline">
            Settings
          </Link>
          .
        </div>
      )}

      {loading ? (
        <div className="text-xs text-[var(--text-muted)]">Loading enrolled courses...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((c) => (
            <div
              key={c.id}
              className={`surface rounded p-4 flex flex-col justify-between gap-3 ${
                activeCourseId === c.id ? "ring-1 ring-[var(--accent)]" : ""
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-subtle)]">
                    {c.shortname}
                  </span>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    ID: {c.id}
                  </span>
                </div>
                <Link
                  href={`/courses/${c.id}`}
                  className="text-sm font-semibold hover:text-[var(--accent)]"
                >
                  {c.fullname}
                </Link>
                {c.summary && (
                  <p className="text-xs text-[var(--text-secondary)] mt-1.5 line-clamp-2">
                    {c.summary}
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                <span className="text-[11px] text-[var(--text-muted)]">
                  {c.lastAccess ? `Last access: ${c.lastAccess.formatted}` : "No access timestamp"}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCourse(c.id, c.fullname);
                      notify(`Active course set to ${c.shortname}`, "success");
                    }}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    Set Active
                  </button>
                  <Link href={`/courses/${c.id}`} className="text-[var(--accent)] font-medium">
                    Open Course →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
