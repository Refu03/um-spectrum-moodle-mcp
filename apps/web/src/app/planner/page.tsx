"use client";

import { useEffect, useState } from "react";
import { useStudyContext } from "@/components/StudyContext";

interface StudyPlan {
  id: number;
  courseName: string | null;
  title: string;
  planType: string;
  scheduledDate: string;
  startTime: string | null;
  durationMinutes: number;
  status: string;
  notes: string;
}

export default function StudyPlannerPage() {
  const { activeCourseId, activeCourseName, notify } = useStudyContext();
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [overloaded, setOverloaded] = useState<Array<{ date: string; totalMinutes: number }>>([]);

  const [title, setTitle] = useState("");
  const [planType, setPlanType] = useState("daily");
  const [scheduledDate, setScheduledDate] = useState(new Date().toISOString().slice(0, 10));
  const [startTime, setStartTime] = useState("19:00");
  const [durationMinutes, setDurationMinutes] = useState(60);

  const load = () => {
    fetch("/api/plans")
      .then((r) => r.json())
      .then((d) => {
        setPlans(d.plans ?? []);
        setOverloaded(d.overloadedDates ?? []);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const addPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await fetch("/api/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: activeCourseId,
        courseName: activeCourseName,
        title,
        planType,
        scheduledDate,
        startTime,
        durationMinutes,
      }),
    });
    if (res.ok) {
      setTitle("");
      notify("Study block added.", "success");
      load();
    }
  };

  const toggleStatus = async (p: StudyPlan) => {
    const next = p.status === "completed" ? "planned" : "completed";
    await fetch(`/api/plans/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    load();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Study Planner</h1>
        <p className="text-xs text-[var(--text-muted)]">
          Local study schedule persisted in SQLite. Tasks are never marked complete automatically.
        </p>
      </div>

      {overloaded.length > 0 && (
        <div className="surface rounded p-3 border-l-4 border-l-amber-500 text-xs">
          Workload Warning: {overloaded.map((o) => `${o.date} (${Math.round(o.totalMinutes / 60)}h)`).join(", ")} exceeds 8 hours/day.
        </div>
      )}

      <form onSubmit={addPlan} className="surface rounded p-4 grid grid-cols-1 md:grid-cols-6 gap-2 text-xs">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Study task (e.g. Week 4 Derivations)"
          className="md:col-span-2 px-2.5 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
        />
        <select
          value={planType}
          onChange={(e) => setPlanType(e.target.value)}
          className="px-2 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
        >
          <option value="daily">Daily</option>
          <option value="weekly">Weekly</option>
          <option value="assignment">Assignment</option>
          <option value="semester">Semester</option>
        </select>
        <input
          type="date"
          value={scheduledDate}
          onChange={(e) => setScheduledDate(e.target.value)}
          className="px-2 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
        />
        <input
          type="number"
          min={15}
          max={480}
          step={15}
          value={durationMinutes}
          onChange={(e) => setDurationMinutes(Number(e.target.value))}
          className="px-2 py-1.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
        />
        <button type="submit" className="px-3 py-1.5 rounded bg-[var(--accent)] text-white font-medium">
          Add Block
        </button>
      </form>

      <div className="surface rounded p-4">
        {plans.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">No study blocks scheduled yet.</p>
        ) : (
          <ul className="space-y-2 text-xs">
            {plans.map((p) => (
              <li key={p.id} className="subtle-surface rounded p-3 flex items-center justify-between gap-2">
                <div>
                  <span className={p.status === "completed" ? "line-through text-[var(--text-muted)]" : "font-medium"}>
                    {p.title}
                  </span>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {p.scheduledDate} {p.startTime ? `at ${p.startTime}` : ""} · {p.durationMinutes}m · {p.planType}
                    {p.courseName ? ` · ${p.courseName}` : ""}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleStatus(p)}
                  className="px-2.5 py-1 rounded surface"
                >
                  {p.status === "completed" ? "Completed ✓" : "Mark Complete"}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
