"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";

interface LocalDeliverable {
  id: string;
  projectId: string;
  projectTitle: string;
  relativePath: string;
  filename: string;
  displayTitle: string;
  courseCode: string;
  courseName: string;
  sectionName: string;
  category: string;
  sizeBytes: number;
  rawUrl: string;
}

interface AssignmentItem {
  id: number;
  courseName: string;
  name: string;
  dueDate: { formatted: string } | null;
  daysRemaining: number | null;
  maxGrade: number;
  state: string;
  gradeDisplay: string | null;
  feedbackText: string | null;
  url: string;
}

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [localDeliverables, setLocalDeliverables] = useState<LocalDeliverable[]>([]);
  const [timezone, setTimezone] = useState("UTC");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/moodle/deadlines")
        .then((r) => r.json())
        .then((d) => {
          setAssignments(d.assignments ?? []);
          setTimezone(d.timezone ?? "UTC");
        })
        .catch(() => undefined),
      fetch("/api/local-coursework")
        .then((r) => r.json())
        .then((d) => {
          const all: LocalDeliverable[] = d.files ?? [];
          setLocalDeliverables(
            all.filter(
              (f) => f.projectId === "stats-assignment" || f.projectId === "talent-proposal"
            )
          );
        })
        .catch(() => undefined),
    ]).finally(() => setLoading(false));
  }, []);

  const filtered = assignments.filter((a) => filter === "all" || a.state === filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight">Assignments & Feedback</h1>
          <ProvenanceBadge type="OFFICIAL SOURCE" />
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="text-[var(--text-muted)]">Timezone: {timezone}</span>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-2.5 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <option value="all">All ({assignments.length})</option>
            <option value="overdue">Overdue (Unsubmitted)</option>
            <option value="upcoming">Upcoming</option>
            <option value="submitted_awaiting_grading">Submitted (Awaiting Grading)</option>
            <option value="graded">Graded</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-xs text-[var(--text-muted)]">Loading assignments from Moodle...</p>
      ) : filtered.length === 0 ? (
        <div className="surface rounded p-4 text-xs text-[var(--text-muted)]">
          No assignments match the selected filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((a) => (
            <div key={a.id} className="surface rounded p-4 text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold text-sm">{a.name}</span>
                  <div className="text-[11px] text-[var(--text-muted)]">{a.courseName}</div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono px-2 py-0.5 rounded subtle-surface">
                    {a.state.replace(/_/g, " ")}
                  </span>
                  <a
                    href={a.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[var(--accent)] hover:underline"
                  >
                    Moodle ↗
                  </a>
                </div>
              </div>
              <div className="text-[11px] text-[var(--text-secondary)]">
                Due: {a.dueDate?.formatted ?? "No due date"} · Max Grade: {a.maxGrade}
                {a.gradeDisplay ? ` · Grade: ${a.gradeDisplay}` : ""}
              </div>
              {a.feedbackText && (
                <div className="subtle-surface rounded p-2.5">
                  <div className="font-semibold mb-0.5">Lecturer Feedback</div>
                  <p className="whitespace-pre-wrap text-[var(--text-secondary)]">
                    {a.feedbackText}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Merged Local Coursework Deliverables */}
      {localDeliverables.length > 0 && (
        <section className="surface rounded p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold">
                Merged Local Assignment Deliverables ({localDeliverables.length})
              </h2>
              <p className="text-[11px] text-[var(--text-muted)]">
                SIX1016 Statistics (Group 70, Set J) & GKP1002 Talent Development Project Proposal
              </p>
            </div>
            <Link
              href="/coursework?project=stats-assignment"
              className="text-xs text-[var(--accent)] hover:underline"
            >
              Open Coursework Hub →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            {localDeliverables.map((item) => (
              <div
                key={item.id}
                className="subtle-surface rounded p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{item.displayTitle}</div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate">
                    {item.courseCode} · {item.sectionName} · {item.filename}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/coursework?project=${encodeURIComponent(item.projectId)}&file=${encodeURIComponent(item.relativePath)}`}
                    className="px-2 py-1 text-[11px] rounded surface hover:border-[var(--accent)]"
                  >
                    Inspect
                  </Link>
                  <a
                    href={`${item.rawUrl}?download=1`}
                    className="text-[11px] text-[var(--accent)] hover:underline"
                  >
                    Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
