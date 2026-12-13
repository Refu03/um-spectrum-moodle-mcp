"use client";

import { useEffect, useState } from "react";
import { MathText } from "@/components/MathText";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";
import { useStudyContext } from "@/components/StudyContext";

interface StudyNote {
  id: number;
  courseId: number | null;
  courseName: string | null;
  topic: string;
  title: string;
  contentMarkdown: string;
  isAiDraft: boolean;
  updatedAt: number;
}

export default function RevisionNotesPage() {
  const { activeCourseId, activeCourseName, notify } = useStudyContext();
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [selected, setSelected] = useState<StudyNote | null>(null);
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("General");
  const [content, setContent] = useState("");
  const [search, setSearch] = useState("");

  const loadNotes = () => {
    fetch("/api/notes")
      .then((r) => r.json())
      .then((d) => setNotes(d.notes ?? []));
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const createNew = async () => {
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: activeCourseId,
        courseName: activeCourseName,
        topic: topic || "General",
        title: title.trim() || "Untitled Revision Note",
        contentMarkdown: content,
        isAiDraft: false,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setSelected(d.note);
      notify("Note created locally.", "success");
      loadNotes();
    }
  };

  const saveSelected = async () => {
    if (!selected) return createNew();
    const res = await fetch(`/api/notes/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, topic, contentMarkdown: content }),
    });
    if (res.ok) {
      notify("Note saved.", "success");
      loadNotes();
    }
  };

  const exportMarkdown = () => {
    const blob = new Blob([`# ${title}\n\n${content}`], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(title || "revision-note").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filtered = notes.filter(
    (n) =>
      !search.trim() ||
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.topic.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Revision Notes</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Markdown + LaTeX personal notes stored locally in SQLite
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => {
              setSelected(null);
              setTitle("");
              setTopic("General");
              setContent("");
            }}
            className="px-3 py-1.5 rounded surface"
          >
            New Note
          </button>
          <button
            type="button"
            onClick={exportMarkdown}
            className="px-3 py-1.5 rounded surface"
          >
            Export .md
          </button>
          <button
            type="button"
            onClick={saveSelected}
            className="px-3 py-1.5 rounded bg-[var(--accent)] text-white"
          >
            Save Note
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-4 surface rounded p-3 space-y-2 max-h-[75vh] overflow-y-auto">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes..."
            className="w-full px-2.5 py-1.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
          />
          {filtered.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] p-2">No notes yet.</p>
          ) : (
            filtered.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => {
                  setSelected(n);
                  setTitle(n.title);
                  setTopic(n.topic);
                  setContent(n.contentMarkdown);
                }}
                className={`block w-full text-left p-2.5 rounded subtle-surface text-xs ${
                  selected?.id === n.id ? "ring-1 ring-[var(--accent)]" : ""
                }`}
              >
                <div className="font-medium truncate">{n.title}</div>
                <div className="text-[11px] text-[var(--text-muted)] flex justify-between">
                  <span>{n.topic}</span>
                  {n.isAiDraft && <span>AI Draft</span>}
                </div>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-8 surface rounded p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title..."
              className="flex-1 px-3 py-1.5 text-sm font-semibold rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
            />
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic"
              className="w-40 px-2.5 py-1.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
            />
            {selected?.isAiDraft && <ProvenanceBadge type="AI INTERPRETATION" />}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <textarea
              rows={16}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write Markdown + $LaTeX$ notes..."
              className="w-full p-3 text-xs font-mono rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
            />
            <div className="p-3 rounded subtle-surface overflow-y-auto max-h-[420px] text-xs">
              <div className="text-[10px] uppercase tracking-wide text-[var(--text-muted)] mb-2">
                Preview
              </div>
              <MathText text={content || "Preview will appear here."} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
