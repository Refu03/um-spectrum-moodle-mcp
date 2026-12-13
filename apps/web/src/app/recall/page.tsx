"use client";

import { useEffect, useState } from "react";
import { MathText } from "@/components/MathText";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";
import { useStudyContext } from "@/components/StudyContext";

interface PracticeQuestion {
  id: number;
  questionIndex: number;
  questionText: string;
  options: string[];
  sourceRef: string;
  isAiGenerated: boolean;
  userAnswer: string | null;
  isCorrect: boolean | null;
  correctAnswer: string | null;
  explanation: string | null;
}

interface PracticeSession {
  id: number;
  topic: string;
  difficulty: string;
  totalQuestions: number;
  correctCount: number;
  status: string;
  questions: PracticeQuestion[];
}

export default function ActiveRecallPage() {
  const { activeCourseId, activeCourseName, notify } = useStudyContext();
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [activeSession, setActiveSession] = useState<PracticeSession | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answerInput, setAnswerInput] = useState("");
  const [showHint, setShowHint] = useState(false);

  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState<"introductory" | "intermediate" | "challenging">(
    "intermediate"
  );
  const [questionType, setQuestionType] = useState<"mcq" | "short_answer" | "math" | "mixed">(
    "mixed"
  );
  const [count, setCount] = useState(5);
  const [creating, setCreating] = useState(false);

  // Manual question builder fallback when no AI key is set
  const [manualQ, setManualQ] = useState("");
  const [manualA, setManualA] = useState("");
  const [manualExp, setManualExp] = useState("");

  const loadSessions = () => {
    fetch("/api/practice")
      .then((r) => r.json())
      .then((d) => setSessions(d.sessions ?? []));
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const startAiSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: activeCourseId,
          courseName: activeCourseName,
          topic,
          difficulty,
          questionType,
          count,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        notify(d.error || "Could not start AI session", "error");
      } else {
        setActiveSession(d.session);
        setCurrentIdx(0);
        setAnswerInput("");
        loadSessions();
      }
    } finally {
      setCreating(false);
    }
  };

  const startManualSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !manualQ.trim() || !manualA.trim()) return;
    const res = await fetch("/api/practice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: activeCourseId,
        courseName: activeCourseName,
        topic,
        difficulty,
        questionType: "short_answer",
        count: 1,
        manualQuestions: [
          {
            questionText: manualQ,
            options: [],
            correctAnswer: manualA,
            explanation: manualExp || "User-authored practice item.",
            sourceRef: activeCourseName ?? "Self-authored",
          },
        ],
      }),
    });
    const d = await res.json();
    if (res.ok) {
      setActiveSession(d.session);
      setCurrentIdx(0);
      setManualQ("");
      setManualA("");
      setManualExp("");
      loadSessions();
    }
  };

  const submitAnswer = async (selfMarkCorrect?: boolean) => {
    if (!activeSession) return;
    const q = activeSession.questions[currentIdx];
    if (!q || !answerInput.trim()) return;

    const res = await fetch(`/api/practice/${activeSession.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "answer",
        questionId: q.id,
        userAnswer: answerInput,
        selfMarkCorrect,
      }),
    });
    const d = await res.json();
    if (res.ok) {
      const updatedQuestions = activeSession.questions.map((item) =>
        item.id === q.id
          ? {
              ...item,
              userAnswer: d.question.userAnswer,
              isCorrect: d.question.isCorrect,
              correctAnswer: d.question.correctAnswer,
              explanation: d.question.explanation,
            }
          : item
      );
      setActiveSession({
        ...activeSession,
        correctCount: d.correctCount,
        status: d.allAnswered ? "completed" : "active",
        questions: updatedQuestions,
      });
      loadSessions();
    }
  };

  const endSession = async () => {
    if (!activeSession) return;
    await fetch(`/api/practice/${activeSession.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "end" }),
    });
    setActiveSession(null);
    loadSessions();
  };

  const currentQ = activeSession?.questions[currentIdx];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Active Recall Practice</h1>
        <p className="text-xs text-[var(--text-muted)]">
          One question at a time. Answers remain hidden until you submit an attempt.
        </p>
      </div>

      {!activeSession ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <form onSubmit={startAiSession} className="surface rounded p-4 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Generate Grounded Practice Session</h2>
              <ProvenanceBadge type="AI INTERPRETATION" />
            </div>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic (e.g. Integration by Parts, Hypothesis Testing)"
              className="w-full px-3 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={difficulty}
                onChange={(e) =>
                  setDifficulty(e.target.value as "introductory" | "intermediate" | "challenging")
                }
                className="px-2 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
              >
                <option value="introductory">Introductory</option>
                <option value="intermediate">Intermediate</option>
                <option value="challenging">Challenging</option>
              </select>
              <select
                value={questionType}
                onChange={(e) =>
                  setQuestionType(e.target.value as "mcq" | "short_answer" | "math" | "mixed")
                }
                className="px-2 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
              >
                <option value="mixed">Mixed</option>
                <option value="mcq">MCQ</option>
                <option value="short_answer">Short Answer</option>
                <option value="math">Mathematical</option>
              </select>
              <input
                type="number"
                min={1}
                max={15}
                value={count}
                onChange={(e) => setCount(Number(e.target.value))}
                className="px-2 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
              />
            </div>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-1.5 rounded bg-[var(--accent)] text-white font-medium disabled:opacity-50"
            >
              {creating ? "Generating..." : "Start AI Practice Session"}
            </button>
          </form>

          <form onSubmit={startManualSession} className="surface rounded p-4 space-y-2.5 text-xs">
            <h2 className="text-sm font-semibold">Create Self-Test Question (Works Offline)</h2>
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic"
              className="w-full px-3 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
            />
            <input
              value={manualQ}
              onChange={(e) => setManualQ(e.target.value)}
              placeholder="Question prompt"
              className="w-full px-3 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
            />
            <input
              value={manualA}
              onChange={(e) => setManualA(e.target.value)}
              placeholder="Expected answer"
              className="w-full px-3 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
            />
            <input
              value={manualExp}
              onChange={(e) => setManualExp(e.target.value)}
              placeholder="Explanation / source note"
              className="w-full px-3 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
            />
            <button type="submit" className="px-4 py-1.5 rounded surface font-medium">
              Start Manual Recall
            </button>
          </form>
        </div>
      ) : currentQ ? (
        <div className="surface rounded p-5 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold">
                Question {currentIdx + 1} of {activeSession.questions.length}
              </span>
              {currentQ.isAiGenerated && (
                <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-medium">
                  AI-Generated Practice (Not an Official Exam)
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={endSession}
              className="text-[var(--text-muted)] hover:underline"
            >
              End Session
            </button>
          </div>

          <div className="text-sm">
            <MathText text={currentQ.questionText} />
          </div>

          {currentQ.options.length > 0 && currentQ.userAnswer === null && (
            <div className="space-y-1.5">
              {currentQ.options.map((opt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnswerInput(opt)}
                  className={`block w-full text-left px-3 py-2 text-xs rounded border ${
                    answerInput === opt
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border-subtle)]"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {currentQ.userAnswer === null ? (
            <div className="space-y-2">
              <textarea
                rows={3}
                value={answerInput}
                onChange={(e) => setAnswerInput(e.target.value)}
                placeholder="Type your answer or reasoning before revealing the solution..."
                className="w-full p-2.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
              />
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => submitAnswer()}
                  className="px-4 py-1.5 rounded bg-[var(--accent)] text-white font-medium"
                >
                  Submit Attempt
                </button>
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="px-3 py-1.5 rounded subtle-surface"
                >
                  {showHint ? "Hide Hint" : "Show Source Hint"}
                </button>
              </div>
              {showHint && (
                <p className="text-[11px] text-[var(--text-muted)]">
                  Source reference: {currentQ.sourceRef}
                </p>
              )}
            </div>
          ) : (
            <div className="subtle-surface rounded p-3.5 space-y-2 text-xs">
              <div className="font-semibold">
                {currentQ.isCorrect ? "Marked Correct" : "Review Needed"}
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Your attempt:</span>{" "}
                {currentQ.userAnswer}
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Expected answer:</span>{" "}
                <MathText text={currentQ.correctAnswer ?? ""} />
              </div>
              <div>
                <span className="text-[var(--text-muted)]">Explanation:</span>{" "}
                <MathText text={currentQ.explanation ?? ""} />
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                Source: {currentQ.sourceRef}
              </div>
              {currentIdx < activeSession.questions.length - 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentIdx((i) => i + 1);
                    setAnswerInput("");
                    setShowHint(false);
                  }}
                  className="mt-2 px-3 py-1.5 rounded bg-[var(--accent)] text-white"
                >
                  Next Question →
                </button>
              )}
            </div>
          )}
        </div>
      ) : null}

      {/* Past Sessions */}
      <section className="surface rounded p-4">
        <h2 className="text-sm font-semibold mb-2">Recent Practice History</h2>
        {sessions.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">No recorded practice sessions yet.</p>
        ) : (
          <ul className="space-y-2 text-xs">
            {sessions.map((s) => (
              <li key={s.id} className="subtle-surface rounded p-2.5 flex justify-between">
                <span>
                  <span className="font-medium">{s.topic}</span> ({s.difficulty})
                </span>
                <span className="font-mono">
                  {s.correctCount} / {s.totalQuestions} · {s.status}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
