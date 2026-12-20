"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface ActiveMaterial {
  courseId?: number;
  courseName?: string;
  sectionName?: string;
  moduleName?: string;
  filename: string;
  fileUrl: string;
  mimetype?: string;
}

interface ToastItem {
  id: number;
  message: string;
  tone: "info" | "success" | "error";
}

interface StudyContextValue {
  activeCourseId: number | null;
  activeCourseName: string | null;
  setActiveCourse: (id: number | null, name: string | null) => void;
  activeMaterial: ActiveMaterial | null;
  setActiveMaterial: (mat: ActiveMaterial | null) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  notify: (message: string, tone?: "info" | "success" | "error") => void;
}

const StudyContext = createContext<StudyContextValue | null>(null);

export function StudyProvider({ children }: { children: React.ReactNode }) {
  const [activeCourseId, setActiveCourseId] = useState<number | null>(null);
  const [activeCourseName, setActiveCourseName] = useState<string | null>(null);
  const [activeMaterial, setActiveMaterial] = useState<ActiveMaterial | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const savedTheme = localStorage.getItem("moodle_study_theme");
    if (savedTheme === "light") {
      setTheme("light");
      document.documentElement.classList.remove("dark");
    } else {
      setTheme("dark");
      document.documentElement.classList.add("dark");
    }
    const savedCourse = localStorage.getItem("moodle_study_active_course");
    if (savedCourse) {
      try {
        const parsed = JSON.parse(savedCourse);
        setActiveCourseId(parsed.id ?? null);
        setActiveCourseName(parsed.name ?? null);
      } catch {
        // Ignore
      }
    }
  }, []);

  const setActiveCourse = (id: number | null, name: string | null) => {
    setActiveCourseId(id);
    setActiveCourseName(name);
    localStorage.setItem("moodle_study_active_course", JSON.stringify({ id, name }));
  };

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    localStorage.setItem("moodle_study_theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  const notify = (message: string, tone: "info" | "success" | "error" = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  };

  return (
    <StudyContext.Provider
      value={{
        activeCourseId,
        activeCourseName,
        setActiveCourse,
        activeMaterial,
        setActiveMaterial,
        theme,
        toggleTheme,
        notify,
      }}
    >
      {children}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`px-3.5 py-2.5 text-xs font-medium rounded border shadow-sm ${
                t.tone === "error"
                  ? "bg-red-50 border-red-300 text-red-900 dark:bg-red-950 dark:border-red-800 dark:text-red-100"
                  : t.tone === "success"
                  ? "bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-100"
                  : "surface text-[var(--text-primary)]"
              }`}
            >
              {t.message}
            </div>
          ))}
        </div>
      )}
    </StudyContext.Provider>
  );
}

export function useStudyContext() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error("useStudyContext must be used inside StudyProvider");
  return ctx;
}
