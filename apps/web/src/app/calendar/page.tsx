"use client";

import { useEffect, useState } from "react";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";

export default function CalendarPage() {
  const [events, setEvents] = useState<
    Array<{ id: number; name: string; eventType: string; startTime: { formatted: string } | null }>
  >([]);
  const [quizzes, setQuizzes] = useState<
    Array<{ id: number; name: string; courseName: string; closingDate: { formatted: string } | null; isLikelyExam: boolean }>
  >([]);
  const [timezone, setTimezone] = useState("UTC");

  useEffect(() => {
    fetch("/api/moodle/deadlines")
      .then((r) => r.json())
      .then((d) => {
        setEvents(d.calendarEvents ?? []);
        setQuizzes(d.quizzes ?? []);
        setTimezone(d.timezone ?? "UTC");
      });
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight">Academic Calendar</h1>
          <ProvenanceBadge type="OFFICIAL SOURCE" />
        </div>
        <span className="text-xs text-[var(--text-muted)]">Timezone: {timezone}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="surface rounded p-4 space-y-2">
          <h2 className="text-sm font-semibold">Moodle Calendar Events</h2>
          {events.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No upcoming calendar events.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {events.map((ev) => (
                <li key={ev.id} className="subtle-surface rounded p-2.5 flex justify-between gap-2">
                  <span className="font-medium">{ev.name}</span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                    {ev.startTime?.formatted ?? "—"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="surface rounded p-4 space-y-2">
          <h2 className="text-sm font-semibold">Quizzes & Potential Examinations</h2>
          {quizzes.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No quizzes found.</p>
          ) : (
            <ul className="space-y-2 text-xs">
              {quizzes.map((q) => (
                <li key={q.id} className="subtle-surface rounded p-2.5">
                  <div className="font-medium">
                    {q.isLikelyExam ? "[Potential Exam] " : ""}
                    {q.name}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {q.courseName} · Closes: {q.closingDate?.formatted ?? "No closing date"}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
