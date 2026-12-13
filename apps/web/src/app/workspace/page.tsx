"use client";

import { useEffect, useState } from "react";
import { MathText } from "@/components/MathText";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";
import { useStudyContext } from "@/components/StudyContext";

interface SectionItem {
  id: number;
  sectionNumber: number;
  name: string;
  modules: Array<{
    cmid: number;
    name: string;
    modname: string;
    files: Array<{ filename: string; fileurl: string | null }>;
  }>;
}

export default function StudyWorkspacePage() {
  const { activeCourseId, activeCourseName, setActiveCourse, activeMaterial, setActiveMaterial } =
    useStudyContext();

  const [courses, setCourses] = useState<Array<{ id: number; fullname: string; shortname: string }>>([]);
  const [sections, setSections] = useState<SectionItem[]>([]);
  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);
  const [focusMode, setFocusMode] = useState(false);

  const [docUnits, setDocUnits] = useState<Array<{ label: string; text: string }>>([]);
  const [unitIdx, setUnitIdx] = useState(0);
  const [tutorQuery, setTutorQuery] = useState("");
  const [tutorAnswer, setTutorAnswer] = useState<string | null>(null);
  const [tutorSources, setTutorSources] = useState<
    Array<{ courseName: string; sectionName: string; resourceName: string; unitLabel?: string }>
  >([]);
  const [tutorLoading, setTutorLoading] = useState(false);

  useEffect(() => {
    fetch("/api/moodle/courses")
      .then((r) => r.json())
      .then((d) => {
        const list = d.courses ?? [];
        setCourses(list);
        if (!activeCourseId && list.length > 0) {
          setActiveCourse(list[0].id, list[0].fullname);
        }
      });
  }, []);

  useEffect(() => {
    if (!activeCourseId) return;
    fetch(`/api/moodle/courses/${activeCourseId}`)
      .then((r) => r.json())
      .then((d) => setSections(d.sections ?? []));
  }, [activeCourseId]);

  const loadFile = async (filename: string, fileurl: string, sectionName: string) => {
    setActiveMaterial({
      courseId: activeCourseId ?? undefined,
      courseName: activeCourseName ?? undefined,
      sectionName,
      filename,
      fileUrl: fileurl,
    });
    const res = await fetch("/api/moodle/file", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileUrl: fileurl,
        filename,
        courseId: activeCourseId ?? undefined,
        courseName: activeCourseName ?? undefined,
        sectionName,
      }),
    });
    const d = await res.json();
    setDocUnits(d.units ?? []);
    setUnitIdx(0);
  };

  const askTutor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tutorQuery.trim()) return;
    setTutorLoading(true);
    const currentUnit = docUnits[unitIdx];
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: tutorQuery,
          courseId: activeCourseId ?? undefined,
          courseName: activeCourseName ?? undefined,
          mode: "rigorous",
          selectedExcerpts:
            activeMaterial && currentUnit
              ? [
                  {
                    courseName: activeCourseName ?? "Course",
                    sectionName: activeMaterial.sectionName ?? "Section",
                    resourceName: activeMaterial.filename,
                    unitLabel: currentUnit.label,
                    url: activeMaterial.fileUrl,
                    excerpt: currentUnit.text.slice(0, 1500),
                  },
                ]
              : undefined,
        }),
      });
      const d = await res.json();
      setTutorAnswer(d.answer ?? d.message ?? d.error);
      setTutorSources(d.sources ?? []);
    } finally {
      setTutorLoading(false);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-semibold">Study Workspace</h1>
          <select
            value={activeCourseId ?? ""}
            onChange={(e) => {
              const id = Number(e.target.value);
              const found = courses.find((c) => c.id === id);
              setActiveCourse(id, found?.fullname ?? null);
            }}
            className="px-2.5 py-1 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] max-w-xs"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.shortname}: {c.fullname}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowLeft((v) => !v)}
            className="px-2.5 py-1 rounded surface"
          >
            {showLeft ? "Hide Sections" : "Show Sections"}
          </button>
          <button
            type="button"
            onClick={() => setShowRight((v) => !v)}
            className="px-2.5 py-1 rounded surface"
          >
            {showRight ? "Hide Tutor" : "Show Tutor"}
          </button>
          <button
            type="button"
            onClick={() => {
              const next = !focusMode;
              setFocusMode(next);
              setShowLeft(!next);
              setShowRight(!next);
            }}
            className="px-2.5 py-1 rounded bg-[var(--accent)] text-white"
          >
            {focusMode ? "Exit Focus Mode" : "Focus Mode"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 min-h-[76vh]">
        {/* LEFT: Course Sections & Materials */}
        {showLeft && (
          <div className="lg:col-span-3 surface rounded p-3 overflow-y-auto max-h-[78vh] space-y-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Course Materials
            </div>
            {sections.map((sec) => (
              <div key={sec.id} className="space-y-1">
                <div className="text-xs font-medium">{sec.name}</div>
                {sec.modules.map((m) =>
                  m.files.map((f, idx) =>
                    f.fileurl ? (
                      <button
                        key={`${m.cmid}-${idx}`}
                        type="button"
                        onClick={() => loadFile(f.filename, f.fileurl!, sec.name)}
                        className={`block w-full text-left px-2 py-1 text-[11px] rounded truncate ${
                          activeMaterial?.filename === f.filename
                            ? "bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
                            : "hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                        }`}
                      >
                        {f.filename}
                      </button>
                    ) : null
                  )
                )}
              </div>
            ))}
          </div>
        )}

        {/* CENTRE: Document Viewer */}
        <div
          className={`surface rounded p-4 flex flex-col max-h-[78vh] ${
            showLeft && showRight
              ? "lg:col-span-5"
              : showLeft || showRight
              ? "lg:col-span-8"
              : "lg:col-span-12"
          }`}
        >
          {docUnits.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-xs text-[var(--text-muted)]">
              Select a lecture file from the left panel to study it here.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)] text-xs">
                <span className="font-semibold truncate">{activeMaterial?.filename}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={unitIdx === 0}
                    onClick={() => setUnitIdx((i) => Math.max(0, i - 1))}
                    className="px-2 py-0.5 rounded subtle-surface disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <span className="font-mono text-[11px]">
                    {docUnits[unitIdx]?.label} ({unitIdx + 1}/{docUnits.length})
                  </span>
                  <button
                    type="button"
                    disabled={unitIdx >= docUnits.length - 1}
                    onClick={() => setUnitIdx((i) => Math.min(docUnits.length - 1, i + 1))}
                    className="px-2 py-0.5 rounded subtle-surface disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
              <div className="mt-3 flex-1 overflow-y-auto text-xs whitespace-pre-wrap leading-relaxed">
                {docUnits[unitIdx]?.text}
              </div>
            </>
          )}
        </div>

        {/* RIGHT: AI Tutor & Source Inspector */}
        {showRight && (
          <div className="lg:col-span-4 surface rounded p-3 flex flex-col max-h-[78vh]">
            <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-2">
              Contextual AI Tutor
            </div>
            <form onSubmit={askTutor} className="space-y-2">
              <textarea
                rows={3}
                value={tutorQuery}
                onChange={(e) => setTutorQuery(e.target.value)}
                placeholder="Ask about the current page/slide, derive an equation, or check an assumption..."
                className="w-full p-2 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
              />
              <button
                type="submit"
                disabled={tutorLoading}
                className="w-full py-1.5 text-xs font-medium rounded bg-[var(--accent)] text-white disabled:opacity-50"
              >
                {tutorLoading ? "Analysing..." : "Ask Tutor"}
              </button>
            </form>

            <div className="mt-3 flex-1 overflow-y-auto space-y-3 text-xs">
              {tutorAnswer && (
                <div className="subtle-surface rounded p-3">
                  <MathText text={tutorAnswer} />
                </div>
              )}
              {tutorSources.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-[11px]">Sources Checked</span>
                    <ProvenanceBadge type="OFFICIAL SOURCE" />
                  </div>
                  {tutorSources.map((s, idx) => (
                    <div key={idx} className="text-[11px] text-[var(--text-secondary)]">
                      {s.courseName} · {s.sectionName} · {s.resourceName}{" "}
                      {s.unitLabel ? `(${s.unitLabel})` : ""}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
