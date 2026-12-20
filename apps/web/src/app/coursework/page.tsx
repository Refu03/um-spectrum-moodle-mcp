"use client";

import { ExternalLink, Download, FileCode2, FileSpreadsheet, FileText, Globe } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";
import { useStudyContext } from "@/components/StudyContext";

type CourseworkProjectId = "study-guides" | "stats-assignment" | "talent-proposal";
type CourseworkCategory = "interactive-guide" | "document" | "spreadsheet" | "script" | "asset";

interface ProjectSummary {
  id: CourseworkProjectId;
  title: string;
  shortTitle: string;
  courseCodes: string[];
  description: string;
  sourceFolderName: string;
  featuredEntry?: string;
  fileCount: number;
  interactiveCount: number;
  documentCount: number;
}

interface CourseworkFileItem {
  id: string;
  projectId: CourseworkProjectId;
  projectTitle: string;
  relativePath: string;
  filename: string;
  displayTitle: string;
  courseCode: string;
  courseName: string;
  sectionName: string;
  category: CourseworkCategory;
  extension: string;
  mimeType: string;
  sizeBytes: number;
  modifiedAt: string;
  rawUrl: string;
  isInteractiveHtml: boolean;
  isExtractable: boolean;
}

interface ExtractedUnit {
  unitNumber: number;
  unitType: string;
  label: string;
  text: string;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function CourseworkHubContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setActiveMaterial, notify } = useStudyContext();

  const initialProject = searchParams.get("project") as CourseworkProjectId | null;
  const initialFile = searchParams.get("file");

  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [files, setFiles] = useState<CourseworkFileItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [activeProject, setActiveProject] = useState<CourseworkProjectId | "all">(
    initialProject && ["study-guides", "stats-assignment", "talent-proposal"].includes(initialProject)
      ? initialProject
      : "study-guides"
  );
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [query, setQuery] = useState("");

  const [selectedFile, setSelectedFile] = useState<CourseworkFileItem | null>(null);
  const [viewMode, setViewMode] = useState<"interactive" | "pdf_embed" | "extracted">("interactive");
  const [extracting, setExtracting] = useState(false);
  const [units, setUnits] = useState<ExtractedUnit[]>([]);
  const [currentUnitIdx, setCurrentUnitIdx] = useState(0);
  const [docSearch, setDocSearch] = useState("");
  const [docNote, setDocNote] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/local-coursework")
      .then((r) => r.json())
      .then((data) => {
        const loadedProjects: ProjectSummary[] = data.projects ?? [];
        const loadedFiles: CourseworkFileItem[] = data.files ?? [];
        setProjects(loadedProjects);
        setFiles(loadedFiles);

        if (initialFile) {
          const match = loadedFiles.find((f) => f.relativePath === initialFile);
          if (match) {
            setActiveProject(match.projectId);
            void openCourseworkFile(match);
            return;
          }
        }

        const defaultTarget =
          loadedFiles.find(
            (f) =>
              f.projectId === (initialProject ?? "study-guides") &&
              (f.relativePath === "study-guides/index.html" || f.category !== "script")
          ) ?? loadedFiles[0];

        if (defaultTarget) {
          void openCourseworkFile(defaultTarget);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const extractFileContent = async (item: CourseworkFileItem) => {
    setExtracting(true);
    setUnits([]);
    setCurrentUnitIdx(0);
    setDocNote(null);

    try {
      const res = await fetch("/api/local-coursework/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ relativePath: item.relativePath }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDocNote(data.error || "Failed to extract document.");
      } else if (!data.supported) {
        setDocNote(data.note || "This file cannot be extracted as text.");
      } else if (data.kind === "image") {
        setDocNote(data.note || "Image asset — use raw preview or download.");
      } else {
        setUnits(data.units ?? []);
        if (data.note) setDocNote(data.note);
      }
    } catch {
      setDocNote("Network error while extracting local coursework file.");
    } finally {
      setExtracting(false);
    }
  };

  const openCourseworkFile = async (item: CourseworkFileItem) => {
    setSelectedFile(item);
    setDocSearch("");
    setActiveMaterial({
      courseName: item.courseName,
      sectionName: item.sectionName,
      moduleName: item.projectTitle,
      filename: item.filename,
      fileUrl: item.rawUrl,
      mimetype: item.mimeType,
    });

    if (item.isInteractiveHtml) {
      setViewMode("interactive");
      setUnits([]);
      setDocNote(null);
      return;
    }

    setViewMode("extracted");
    if (item.isExtractable) {
      await extractFileContent(item);
    } else {
      setUnits([]);
      setDocNote("Binary asset file — download to inspect.");
    }
  };

  const savePassageToNotes = async (text: string) => {
    if (!selectedFile) return;
    const unit = units[currentUnitIdx];
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: null,
        courseName: selectedFile.courseName,
        topic: selectedFile.sectionName,
        title: `Excerpt: ${selectedFile.displayTitle} (${unit?.label ?? "Document"})`,
        contentMarkdown: `> Source: ${selectedFile.courseName} — ${selectedFile.sectionName} — ${selectedFile.filename} (${unit?.label ?? ""})\n\n${text}`,
        sourceRefs: [
          {
            courseName: selectedFile.courseName,
            sectionName: selectedFile.sectionName,
            resourceName: selectedFile.filename,
            unitLabel: unit?.label,
            url: selectedFile.rawUrl,
          },
        ],
        isAiDraft: false,
      }),
    });
    if (res.ok) notify("Saved passage to Revision Notes.", "success");
    else notify("Failed to save note.", "error");
  };

  const filteredFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    return files.filter((f) => {
      if (activeProject !== "all" && f.projectId !== activeProject) return false;
      if (categoryFilter === "docs" && f.category !== "document" && f.category !== "spreadsheet") {
        return false;
      }
      if (categoryFilter !== "all" && categoryFilter !== "docs" && f.category !== categoryFilter) {
        return false;
      }
      if (q) {
        const hay = `${f.displayTitle} ${f.filename} ${f.courseCode} ${f.courseName} ${f.sectionName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [files, activeProject, categoryFilter, query]);

  const interactiveGuides = useMemo(
    () => files.filter((f) => f.isInteractiveHtml),
    [files]
  );

  const matchingUnitIndices = useMemo(() => {
    if (!docSearch.trim()) return [];
    const q = docSearch.toLowerCase();
    return units
      .map((u, idx) => (u.text.toLowerCase().includes(q) ? idx : -1))
      .filter((idx) => idx !== -1);
  }, [units, docSearch]);

  const activeUnit = units[currentUnitIdx];

  const renderCategoryIcon = (item: CourseworkFileItem) => {
    if (item.isInteractiveHtml) return <Globe className="w-3.5 h-3.5 text-blue-500 shrink-0" />;
    if (item.category === "spreadsheet")
      return <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600 shrink-0" />;
    if (item.category === "script")
      return <FileCode2 className="w-3.5 h-3.5 text-amber-600 shrink-0" />;
    return <FileText className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight">Coursework & Study Guides</h1>
            <ProvenanceBadge type="OFFICIAL SOURCE" />
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Unified workspace for SIM1002 Calculus & SIX1004/SIX1016 Statistics interactive study suites, SIX1016 Group 70 Set J assignment, and GKP1002 Talent Development proposal.
          </p>
        </div>

        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter guides, PDFs, DOCX, Excel, scripts..."
          className="px-3 py-1.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] w-72"
        />
      </div>

      {/* Merged Project Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {projects.map((project) => {
          const isActive = activeProject === project.id;
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => {
                setActiveProject(project.id);
                setCategoryFilter("all");
                const firstInProject = files.find((f) => f.projectId === project.id);
                if (firstInProject) void openCourseworkFile(firstInProject);
              }}
              className={`text-left surface rounded p-3.5 transition-all ${
                isActive ? "ring-2 ring-[var(--accent)]" : "hover:border-[var(--accent)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">{project.shortTitle}</span>
                <span className="text-[11px] font-mono px-1.5 py-0.5 rounded subtle-surface">
                  {project.fileCount} files
                </span>
              </div>
              <div className="flex flex-wrap gap-1 mt-1.5">
                {project.courseCodes.map((code) => (
                  <span
                    key={code}
                    className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[var(--accent-soft)] text-[var(--accent)]"
                  >
                    {code}
                  </span>
                ))}
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-2 line-clamp-2">
                {project.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* File List Sidebar */}
        <div className="lg:col-span-4 surface rounded p-3 flex flex-col max-h-[78vh]">
          <div className="flex flex-wrap items-center gap-1.5 pb-2.5 mb-2 border-b border-[var(--border-subtle)] text-[11px]">
            {[
              { id: "all", label: "All" },
              { id: "interactive-guide", label: "Interactive HTML" },
              { id: "docs", label: "Docs & Excel" },
              { id: "script", label: "Python Scripts" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryFilter(tab.id)}
                className={`px-2 py-1 rounded ${
                  categoryFilter === tab.id
                    ? "bg-[var(--accent)] text-white font-medium"
                    : "subtle-surface text-[var(--text-secondary)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setActiveProject("all")}
              className={`ml-auto px-2 py-1 rounded ${
                activeProject === "all"
                  ? "bg-[var(--accent-soft)] text-[var(--accent)] font-medium"
                  : "text-[var(--text-muted)] hover:underline"
              }`}
            >
              All 3 Projects
            </button>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5">
            {loading ? (
              <p className="text-xs text-[var(--text-muted)] p-2">Scanning merged coursework...</p>
            ) : filteredFiles.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)] p-2">
                No coursework files match the current filter.
              </p>
            ) : (
              filteredFiles.map((item) => {
                const selected = selectedFile?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void openCourseworkFile(item)}
                    className={`w-full text-left subtle-surface rounded p-2.5 text-xs transition-colors flex items-start gap-2 ${
                      selected ? "ring-1 ring-[var(--accent)] bg-[var(--accent-soft)]/30" : ""
                    }`}
                  >
                    <div className="mt-0.5">{renderCategoryIcon(item)}</div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium truncate">{item.displayTitle}</div>
                      <div className="text-[11px] text-[var(--text-muted)] flex items-center justify-between gap-2 mt-0.5">
                        <span className="truncate">
                          {item.courseCode} · {item.sectionName}
                        </span>
                        <span className="font-mono shrink-0">{formatBytes(item.sizeBytes)}</span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Viewer Pane */}
        <div className="lg:col-span-8 surface rounded p-4 flex flex-col min-h-[78vh]">
          {!selectedFile ? (
            <div className="flex-1 flex items-center justify-center text-xs text-[var(--text-muted)]">
              Select any interactive HTML study guide, PDF, DOCX, Excel workbook, or Python script to open it here.
            </div>
          ) : (
            <>
              <div className="pb-3 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold truncate">{selectedFile.displayTitle}</h2>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    {selectedFile.courseName} · {selectedFile.sectionName} · {selectedFile.filename}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {selectedFile.isInteractiveHtml && (
                    <>
                      <select
                        aria-label="Switch interactive study guide"
                        value={selectedFile.relativePath}
                        onChange={(e) => {
                          const next = interactiveGuides.find(
                            (g) => g.relativePath === e.target.value
                          );
                          if (next) void openCourseworkFile(next);
                        }}
                        className="px-2 py-1 text-[11px] rounded border border-[var(--border-subtle)] bg-[var(--bg-page)] max-w-[220px]"
                      >
                        {interactiveGuides.map((g) => (
                          <option key={g.relativePath} value={g.relativePath}>
                            {g.displayTitle}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => {
                          if (viewMode === "interactive") {
                            setViewMode("extracted");
                            if (units.length === 0) void extractFileContent(selectedFile);
                          } else {
                            setViewMode("interactive");
                          }
                        }}
                        className="px-2 py-1 rounded subtle-surface"
                      >
                        {viewMode === "interactive" ? "Extracted Text" : "Interactive Suite"}
                      </button>
                    </>
                  )}

                  {selectedFile.extension === ".pdf" && (
                    <button
                      type="button"
                      onClick={() =>
                        setViewMode((m) => (m === "pdf_embed" ? "extracted" : "pdf_embed"))
                      }
                      className="px-2 py-1 rounded subtle-surface"
                    >
                      {viewMode === "pdf_embed" ? "Extracted Text" : "Original PDF"}
                    </button>
                  )}

                  <a
                    href={selectedFile.rawUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded subtle-surface hover:text-[var(--accent)]"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Open Tab</span>
                  </a>

                  <a
                    href={`${selectedFile.rawUrl}?download=1`}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded subtle-surface hover:text-[var(--accent)]"
                  >
                    <Download className="w-3 h-3" />
                    <span>Download</span>
                  </a>
                </div>
              </div>

              {/* Content Display */}
              {viewMode === "interactive" && selectedFile.isInteractiveHtml ? (
                <iframe
                  key={selectedFile.rawUrl}
                  src={selectedFile.rawUrl}
                  title={selectedFile.displayTitle}
                  className="w-full flex-1 min-h-[68vh] mt-3 rounded border border-[var(--border-subtle)] bg-white"
                />
              ) : viewMode === "pdf_embed" && selectedFile.extension === ".pdf" ? (
                <iframe
                  key={selectedFile.rawUrl}
                  src={selectedFile.rawUrl}
                  title={selectedFile.displayTitle}
                  className="w-full flex-1 min-h-[68vh] mt-3 rounded border border-[var(--border-subtle)]"
                />
              ) : selectedFile.mimeType.startsWith("image/") ? (
                <div className="mt-3 flex-1 flex items-center justify-center p-4 subtle-surface rounded overflow-auto">
                  <img
                    src={selectedFile.rawUrl}
                    alt={selectedFile.displayTitle}
                    className="max-w-full max-h-[64vh] rounded border border-[var(--border-subtle)]"
                  />
                </div>
              ) : extracting ? (
                <div className="py-10 text-xs text-[var(--text-muted)]">
                  Extracting structured content from {selectedFile.filename}...
                </div>
              ) : (
                <>
                  {docNote && (
                    <div className="mt-3 p-2.5 rounded subtle-surface text-xs text-[var(--text-secondary)]">
                      {docNote}
                    </div>
                  )}

                  {units.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={currentUnitIdx === 0}
                          onClick={() => setCurrentUnitIdx((i) => Math.max(0, i - 1))}
                          className="px-2.5 py-1 rounded subtle-surface disabled:opacity-40"
                        >
                          Prev
                        </button>
                        <span className="font-mono text-[11px]">
                          {activeUnit?.label} ({currentUnitIdx + 1} / {units.length})
                        </span>
                        <button
                          type="button"
                          disabled={currentUnitIdx >= units.length - 1}
                          onClick={() =>
                            setCurrentUnitIdx((i) => Math.min(units.length - 1, i + 1))
                          }
                          className="px-2.5 py-1 rounded subtle-surface disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="search"
                          value={docSearch}
                          onChange={(e) => setDocSearch(e.target.value)}
                          placeholder="Search inside file..."
                          className="px-2.5 py-1 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-page)]"
                        />
                        {matchingUnitIndices.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setCurrentUnitIdx(matchingUnitIndices[0])}
                            className="text-[11px] text-[var(--accent)] underline"
                          >
                            {matchingUnitIndices.length} match(es)
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {activeUnit && (
                    <div className="mt-3 flex-1 flex flex-col">
                      <pre className="flex-1 p-4 rounded subtle-surface overflow-auto whitespace-pre-wrap text-xs leading-relaxed font-mono max-h-[58vh]">
                        {activeUnit.text}
                      </pre>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-[var(--text-muted)]">
                          Local Citation: {selectedFile.courseName} · {selectedFile.filename} (
                          {activeUnit.label})
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const sel = window.getSelection()?.toString().trim();
                              void savePassageToNotes(sel || activeUnit.text);
                            }}
                            className="px-2.5 py-1 text-xs rounded surface hover:bg-[var(--bg-subtle)]"
                          >
                            Save Selection to Notes
                          </button>
                          <button
                            type="button"
                            onClick={() => router.push("/tutor")}
                            className="px-2.5 py-1 text-xs rounded bg-[var(--accent)] text-white"
                          >
                            Explain in AI Tutor
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CourseworkPage() {
  return (
    <Suspense
      fallback={<div className="text-xs text-[var(--text-muted)]">Loading coursework hub...</div>}
    >
      <CourseworkHubContent />
    </Suspense>
  );
}
