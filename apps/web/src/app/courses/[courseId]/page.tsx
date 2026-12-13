"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";
import { useStudyContext } from "@/components/StudyContext";

interface CourseDetailData {
  timezone: string;
  course: {
    id: number;
    fullname: string;
    shortname: string;
    summary: string;
    progress: number | null;
    courseUrl: string;
  };
  explicitObjectives: Array<{ source: string; text: string }>;
  sections: Array<{
    id: number;
    sectionNumber: number;
    name: string;
    summary: string;
    modules: Array<{
      cmid: number;
      name: string;
      modname: string;
      description: string;
      url: string | null;
      files: Array<{
        filename: string;
        filesize: number;
        mimetype: string | null;
        fileurl: string | null;
      }>;
    }>;
  }>;
  assignments: Array<{
    id: number;
    name: string;
    dueDate: { formatted: string } | null;
    maxGrade: number;
    url: string;
  }>;
  quizzes: Array<{
    id: number;
    name: string;
    closingDate: { formatted: string } | null;
    url: string;
  }>;
  gradeItems: Array<{
    id: number;
    itemName: string | null;
    rawGrade: number | null;
    gradeMax: number | null;
    percentageFormatted: string | null;
  }>;
  announcements: Array<{
    subject: string;
    author: string | null;
    created: { formatted: string } | null;
    message: string;
  }>;
}

export default function CourseDetailPage() {
  const params = useParams<{ courseId: string }>();
  const { setActiveCourse, setActiveMaterial } = useStudyContext();
  const [data, setData] = useState<CourseDetailData | null>(null);
  const [tab, setTab] = useState<"syllabus" | "assessments" | "grades" | "announcements">(
    "syllabus"
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/moodle/courses/${params.courseId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else {
          setData(d);
          setActiveCourse(d.course.id, d.course.fullname);
        }
      });
  }, [params.courseId]);

  if (error) return <div className="text-sm text-red-600">{error}</div>;
  if (!data) return <div className="text-sm text-[var(--text-muted)]">Loading course...</div>;

  return (
    <div className="space-y-5">
      <div className="surface rounded p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-[var(--bg-subtle)]">
                {data.course.shortname}
              </span>
              <ProvenanceBadge type="OFFICIAL SOURCE" />
            </div>
            <h1 className="text-xl font-semibold">{data.course.fullname}</h1>
            {data.course.summary && (
              <p className="text-xs text-[var(--text-secondary)] mt-2 max-w-3xl">
                {data.course.summary}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <a
              href={data.course.courseUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 text-xs rounded surface hover:bg-[var(--bg-subtle)]"
            >
              Open in Moodle ↗
            </a>
            <Link
              href="/workspace"
              className="px-3 py-1.5 text-xs rounded bg-[var(--accent)] text-white"
            >
              Study in Workspace
            </Link>
          </div>
        </div>

        {/* Learning Outcomes */}
        <div className="mt-4 pt-3 border-t border-[var(--border-subtle)]">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)] mb-1">
            Explicit Learning Objectives
          </h2>
          {data.explicitObjectives.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Moodle did not expose explicit learning objectives in the course or section summaries.
            </p>
          ) : (
            <ul className="space-y-1 text-xs text-[var(--text-secondary)]">
              {data.explicitObjectives.map((obj, i) => (
                <li key={i}>
                  <span className="font-medium">{obj.source}:</span> {obj.text}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-[var(--border-subtle)] pb-2 text-xs">
        {(
          [
            ["syllabus", `Weekly Sections (${data.sections.length})`],
            ["assessments", `Assignments & Quizzes (${data.assignments.length + data.quizzes.length})`],
            ["grades", `Grades (${data.gradeItems.length})`],
            ["announcements", `Announcements (${data.announcements.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-3 py-1.5 rounded ${
              tab === key
                ? "bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
                : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "syllabus" && (
        <div className="space-y-3">
          {data.sections.map((sec) => (
            <div key={sec.id} className="surface rounded p-4">
              <h3 className="text-sm font-semibold">
                {sec.sectionNumber}. {sec.name}
              </h3>
              {sec.summary && (
                <p className="text-xs text-[var(--text-secondary)] mt-1">{sec.summary}</p>
              )}
              {sec.modules.length > 0 && (
                <ul className="mt-3 space-y-2">
                  {sec.modules.map((mod) => (
                    <li
                      key={mod.cmid}
                      className="subtle-surface rounded p-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-[var(--bg-surface)] mr-2">
                          {mod.modname}
                        </span>
                        <span className="font-medium">{mod.name}</span>
                        {mod.files.length > 0 && (
                          <div className="mt-1 flex flex-wrap gap-2">
                            {mod.files.map((f, idx) =>
                              f.fileurl ? (
                                <Link
                                  key={idx}
                                  href={`/library?fileUrl=${encodeURIComponent(f.fileurl)}&filename=${encodeURIComponent(f.filename)}&courseId=${data.course.id}&courseName=${encodeURIComponent(data.course.fullname)}&sectionName=${encodeURIComponent(sec.name)}`}
                                  onClick={() =>
                                    setActiveMaterial({
                                      courseId: data.course.id,
                                      courseName: data.course.fullname,
                                      sectionName: sec.name,
                                      moduleName: mod.name,
                                      filename: f.filename,
                                      fileUrl: f.fileurl!,
                                      mimetype: f.mimetype ?? undefined,
                                    })
                                  }
                                  className="text-[11px] text-[var(--accent)] underline"
                                >
                                  Read: {f.filename}
                                </Link>
                              ) : null
                            )}
                          </div>
                        )}
                      </div>
                      {mod.url && (
                        <a
                          href={mod.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-[var(--text-muted)] hover:underline"
                        >
                          Moodle ↗
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === "assessments" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="surface rounded p-4">
            <h3 className="text-sm font-semibold mb-2">Assignments</h3>
            {data.assignments.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No assignments listed.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {data.assignments.map((a) => (
                  <li key={a.id} className="subtle-surface rounded p-2.5">
                    <div className="font-medium">{a.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Due: {a.dueDate?.formatted ?? "No due date"} · Max: {a.maxGrade}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="surface rounded p-4">
            <h3 className="text-sm font-semibold mb-2">Quizzes</h3>
            {data.quizzes.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">No quizzes listed.</p>
            ) : (
              <ul className="space-y-2 text-xs">
                {data.quizzes.map((q) => (
                  <li key={q.id} className="subtle-surface rounded p-2.5">
                    <div className="font-medium">{q.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Closes: {q.closingDate?.formatted ?? "No closing date"}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {tab === "grades" && (
        <div className="surface rounded p-4">
          {data.gradeItems.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              No grade items exposed for this course.
            </p>
          ) : (
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-left text-[var(--text-muted)]">
                  <th className="py-2">Assessment</th>
                  <th className="py-2">Raw</th>
                  <th className="py-2">Percentage</th>
                </tr>
              </thead>
              <tbody>
                {data.gradeItems.map((g) => (
                  <tr key={g.id} className="border-b border-[var(--border-subtle)]">
                    <td className="py-2 font-medium">{g.itemName ?? "Course Total"}</td>
                    <td className="py-2 font-mono">
                      {g.rawGrade !== null ? `${g.rawGrade} / ${g.gradeMax ?? "?"}` : "Ungraded"}
                    </td>
                    <td className="py-2 font-mono">{g.percentageFormatted ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === "announcements" && (
        <div className="space-y-3">
          {data.announcements.length === 0 ? (
            <div className="surface rounded p-4 text-xs text-[var(--text-muted)]">
              No announcements found.
            </div>
          ) : (
            data.announcements.map((ann, idx) => (
              <div key={idx} className="surface rounded p-4">
                <div className="text-sm font-semibold">{ann.subject}</div>
                <div className="text-[11px] text-[var(--text-muted)] mb-2">
                  {ann.author ?? "Lecturer"} · {ann.created?.formatted ?? ""}
                </div>
                <p className="text-xs whitespace-pre-wrap text-[var(--text-secondary)]">
                  {ann.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
