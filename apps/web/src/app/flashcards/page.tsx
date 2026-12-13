"use client";

import { useEffect, useMemo, useState } from "react";
import { MathText } from "@/components/MathText";
import { useStudyContext } from "@/components/StudyContext";

interface Flashcard {
  id: number;
  courseName: string | null;
  topic: string;
  cardType: string;
  front: string;
  back: string;
  sourceRef: string;
  difficulty: string;
  reviewCount: number;
}

export default function FlashcardsPage() {
  const { activeCourseId, activeCourseName, notify } = useStudyContext();
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [index, setIndex] = useState(0);
  const [filterTopic, setFilterTopic] = useState("all");

  const [topic, setTopic] = useState("");
  const [cardType, setCardType] = useState("concept");
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [sourceRef, setSourceRef] = useState("");

  const load = () => {
    fetch("/api/flashcards")
      .then((r) => r.json())
      .then((d) => setCards(d.flashcards ?? []));
  };

  useEffect(() => {
    load();
  }, []);

  const topics = useMemo(() => Array.from(new Set(cards.map((c) => c.topic))), [cards]);
  const filtered = useMemo(
    () => cards.filter((c) => filterTopic === "all" || c.topic === filterTopic),
    [cards, filterTopic]
  );

  const activeCard = filtered[index] ?? null;

  const createCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    const res = await fetch("/api/flashcards", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: activeCourseId,
        courseName: activeCourseName,
        topic: topic.trim() || "General",
        cardType,
        front,
        back,
        sourceRef: sourceRef.trim() || activeCourseName || "User-authored",
      }),
    });
    if (res.ok) {
      setFront("");
      setBack("");
      notify("Flashcard saved locally.", "success");
      load();
    }
  };

  const reviewCard = async (rating: "difficult" | "understood") => {
    if (!activeCard) return;
    await fetch(`/api/flashcards/${activeCard.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating }),
    });
    setFlipped(false);
    setIndex((i) => (filtered.length > 1 ? (i + 1) % filtered.length : 0));
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Flashcards</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Local spaced-review flashcards with LaTeX, source attribution, and Anki/CSV export
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select
            value={filterTopic}
            onChange={(e) => {
              setFilterTopic(e.target.value);
              setIndex(0);
              setFlipped(false);
            }}
            className="px-2.5 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <option value="all">All Topics ({cards.length})</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <a
            href="/api/flashcards?format=csv"
            className="px-3 py-1.5 rounded surface hover:bg-[var(--bg-subtle)]"
          >
            Export CSV / Anki
          </a>
        </div>
      </div>

      {/* Review Deck */}
      <section className="surface rounded p-5">
        {!activeCard ? (
          <p className="text-xs text-[var(--text-muted)]">
            No flashcards yet. Create one below to start reviewing.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between text-xs text-[var(--text-muted)]">
              <span>
                Card {index + 1} of {filtered.length} · {activeCard.cardType.toUpperCase()} ·{" "}
                {activeCard.topic}
              </span>
              <span>
                Status: {activeCard.difficulty} · Reviews: {activeCard.reviewCount}
              </span>
            </div>

            <div
              onClick={() => setFlipped((f) => !f)}
              className="subtle-surface rounded p-6 min-h-[160px] cursor-pointer flex flex-col justify-center"
            >
              <div className="text-[10px] uppercase tracking-wide text-[var(--text-muted)] mb-2">
                {flipped ? "Answer / Back" : "Prompt / Front (Click to flip)"}
              </div>
              <div className="text-sm">
                <MathText text={flipped ? activeCard.back : activeCard.front} />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[11px] text-[var(--text-muted)]">
                Source: {activeCard.sourceRef}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="px-3 py-1.5 rounded surface"
                >
                  Flip Card
                </button>
                <button
                  type="button"
                  onClick={() => reviewCard("difficult")}
                  className="px-3 py-1.5 rounded border border-amber-300 bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200"
                >
                  Mark Difficult (1d)
                </button>
                <button
                  type="button"
                  onClick={() => reviewCard("understood")}
                  className="px-3 py-1.5 rounded bg-[var(--accent)] text-white"
                >
                  Mark Understood
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Create Flashcard */}
      <form onSubmit={createCard} className="surface rounded p-4 space-y-3 text-xs">
        <h2 className="text-sm font-semibold">Add New Flashcard</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Topic (e.g. Eigenvalues)"
            className="px-2.5 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
          />
          <select
            value={cardType}
            onChange={(e) => setCardType(e.target.value)}
            className="px-2.5 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
          >
            <option value="concept">Concept</option>
            <option value="definition">Definition</option>
            <option value="formula">Formula</option>
            <option value="theorem">Theorem / Proof</option>
            <option value="application">Application</option>
            <option value="qa">Q&A</option>
          </select>
          <input
            value={sourceRef}
            onChange={(e) => setSourceRef(e.target.value)}
            placeholder="Source (e.g. SIM1002 Week 4 Slide 6)"
            className="px-2.5 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <textarea
            rows={3}
            value={front}
            onChange={(e) => setFront(e.target.value)}
            placeholder="Front (supports $LaTeX$)"
            className="p-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
          />
          <textarea
            rows={3}
            value={back}
            onChange={(e) => setBack(e.target.value)}
            placeholder="Back (supports $LaTeX$)"
            className="p-2.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
          />
        </div>
        <button type="submit" className="px-4 py-1.5 rounded bg-[var(--accent)] text-white font-medium">
          Save Flashcard
        </button>
      </form>
    </div>
  );
}
