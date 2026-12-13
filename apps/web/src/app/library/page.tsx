"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { ProvenanceBadge } from "@/components/ProvenanceBadge";
import { useStudyContext } from "@/components/StudyContext";

interface LibraryItem {
  id: string;
  source?: "local" | "moodle";
  relativePath?: string;
  isInteractiveHtml?: boolean;
  courseId: number;
  courseName: string;
  courseShortname: string;
  sectionNumber: number;
  sectionName: string;
  cmid: number;
  moduleName: string;
  modname: string;
  filename: string;
  mimetype: string;
  filesize: number;
  fileurl: string | null;
  moduleUrl: string | null;
}

interface ExtractedUnit {
  unitNumber: number;
  unitType: string;
  label: string;
  text: string;
}

function LibraryContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { setActiveCourse, setActiveMaterial, notify } = useStudyContext();

  const [query, setQuery] = useState(searchParams.get("q") ?? "");
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [items, setItems] = useState<LibraryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedItem, setSelectedItem] = useState<LibraryItem | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [units, setUnits] = useState<ExtractedUnit[]>([]);
  const [currentUnitIdx, setCurrentUnitIdx] = useState(0);
  const [docSearch, setDocSearch] = useState("");
  const [zoomPct, setZoomPct] = useState(100);
  const [viewMode, setViewMode] = useState<"extracted" | "pdf_embed">("extracted");
  const [docNote, setDocNote] = useState<string | null>(null);

  const loadLibrary = (q = query) => {
    setLoading(true);
    fetch(`/api/moodle/library?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items ?? []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLibrary(searchParams.get("q") ?? "");
    const directUrl = searchParams.get("fileUrl");
    if (directUrl) {
      openFile({
        id: "direct",
        courseId: Number(searchParams.get("courseId") ?? 0),
        courseName: searchParams.get("courseName") ?? "Moodle Course",
        courseShortname: "",
        sectionNumber: 0,
        sectionName: searchParams.get("sectionName") ?? "Section",
        cmid: 0,
        moduleName: searchParams.get("filename") ?? "Document",
        modname: "resource",
        filename: searchParams.get("filename") ?? "document",
        mimetype: "application/pdf",
        filesize: 0,
        fileurl: directUrl,
        moduleUrl: null,
      });
    }
  }, []);

  const openFile = async (item: LibraryItem) => {
    if (!item.fileurl) {
      notify("This item has no downloadable file URL; open it in Moodle.", "info");
      return;
    }
    setSelectedItem(item);
    if (item.courseId) setActiveCourse(item.courseId, item.courseName);
    setActiveMaterial({
      courseId: item.courseId,
      courseName: item.courseName,
      sectionName: item.sectionName,
      moduleName: item.moduleName,
      filename: item.filename,
      fileUrl: item.fileurl,
      mimetype: item.mimetype,
    });
    setExtracting(true);
    setUnits([]);
    setCurrentUnitIdx(0);
    setDocNote(null);

    try {
      const isLocal = item.source === "local" && Boolean(item.relativePath);
      const res = await fetch(isLocal ? "/api/local-coursework/extract" : "/api/moodle/file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          isLocal
            ? { relativePath: item.relativePath }
            : {
                fileUrl: item.fileurl,
                filename: item.filename,
                courseId: item.courseId || undefined,
                courseName: item.courseName,
                sectionName: item.sectionName,
                moduleName: item.moduleName,
              }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setDocNote(data.error || "Failed to extract document.");
      } else if (!data.supported) {
        setDocNote(data.note || "Unsupported format.");
      } else {
        setUnits(data.units ?? []);
        if (data.note) setDocNote(data.note);
      }
    } catch {
      setDocNote("Network error while extracting document.");
    } finally {
      setExtracting(false);
    }
  };

  const savePassageToNotes = async (text: string) => {
    if (!selectedItem) return;
    const unit = units[currentUnitIdx];
    const res = await fetch("/api/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId: selectedItem.courseId || null,
        courseName: selectedItem.courseName,
        topic: selectedItem.sectionName || selectedItem.filename,
        title: `Excerpt: ${selectedItem.filename} (${unit?.label ?? "Document"})`,
        contentMarkdown: `> Source: ${selectedItem.courseName} — ${selectedItem.sectionName} — ${selectedItem.filename} (${unit?.label ?? ""})\n\n${text}`,
        sourceRefs: [
          {
            courseName: selectedItem.courseName,
            sectionName: selectedItem.sectionName,
            resourceName: selectedItem.filename,
            unitLabel: unit?.label,
            url: selectedItem.fileurl ?? undefined,
          },
        ],
        isAiDraft: false,
      }),
    });
    if (res.ok) notify("Saved passage to Revision Notes.", "success");
    else notify("Failed to save note.", "error");
  };

  const courseOptions = useMemo(() => {
    const map = new Map<number, string>();
    for (const it of items) map.set(it.courseId, `${it.courseShortname} ${it.courseName}`);
    return Array.from(map.entries());
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((it) => {
      if (courseFilter !== "all" && String(it.courseId) !== courseFilter) return false;
      if (typeFilter !== "all" && it.modname !== typeFilter) return false;
      return true;
    });
  }, [items, courseFilter, typeFilter]);

  const matchingUnitIndices = useMemo(() => {
    if (!docSearch.trim()) return [];
    const q = docSearch.toLowerCase();
    return units
      .map((u, idx) => (u.text.toLowerCase().includes(q) ? idx : -1))
      .filter((idx) => idx !== -1);
  }, [units, docSearch]);

  const activeUnit = units[currentUnitIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-semibold tracking-tight">Learning Library & Reader</h1>
          <ProvenanceBadge type="OFFICIAL SOURCE" />
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadLibrary(query);
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search lectures, PDFs, slides..."
            className="px-3 py-1.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] w-60"
          />
          <select
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] max-w-xs"
          >
            <option value="all">All Courses</option>
            {courseOptions.map(([id, label]) => (
              <option key={id} value={String(id)}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <option value="all">All Types</option>
            <option value="interactive_guide">Interactive HTML Guides</option>
            <option value="local_coursework">Merged Local Coursework</option>
            <option value="resource">Moodle Files</option>
            <option value="folder">Folders</option>
            <option value="page">Pages</option>
            <option value="url">Links</option>
          </select>
          <button
            type="submit"
            className="px-3 py-1.5 text-xs rounded bg-[var(--accent)] text-white"
          >
            Search
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Document List */}
        <div className="lg:col-span-5 surface rounded p-3 max-h-[75vh] overflow-y-auto space-y-2">
          {loading ? (
            <p className="text-xs text-[var(--text-muted)] p-2">Indexing Moodle library...</p>
          ) : filteredItems.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] p-2">No matching materials found.</p>
          ) : (
            filteredItems.map((it) => (
              <div
                key={it.id}
                className={`subtle-surface rounded p-2.5 text-xs flex items-center justify-between gap-2 ${
                  selectedItem?.id === it.id ? "ring-1 ring-[var(--accent)]" : ""
                }`}
              >
                <div className="min-w-0">
                  <div className="font-medium truncate">{it.filename}</div>
                  <div className="text-[11px] text-[var(--text-muted)] truncate">
                    {it.courseShortname} · {it.sectionName}
                  </div>
                </div>
                {it.fileurl ? (
                  <button
                    type="button"
                    onClick={() => openFile(it)}
                    className="px-2.5 py-1 text-[11px] rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--accent)] shrink-0"
                  >
                    Open
                  </button>
                ) : it.moduleUrl ? (
                  <a
                    href={it.moduleUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-[var(--accent)] shrink-0"
                  >
                    Moodle ↗
                  </a>
                ) : null}
              </div>
            ))
          )}
        </div>

        {/* Document Reader */}
        <div className="lg:col-span-7 surface rounded p-4 flex flex-col min-h-[75vh]">
          {!selectedItem ? (
            <div className="flex-1 flex items-center justify-center text-xs text-[var(--text-muted)]">
              Select a PDF, PowerPoint deck, DOCX, or spreadsheet from the library to read and cite.
            </div>
          ) : (
            <>
              <div className="pb-3 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold">{selectedItem.filename}</h2>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {selectedItem.courseName} · {selectedItem.sectionName}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  {selectedItem.isInteractiveHtml && selectedItem.moduleUrl && (
                    <button
                      type="button"
                      onClick={() => router.push(selectedItem.moduleUrl!)}
                      className="px-2 py-1 rounded bg-[var(--accent)] text-white"
                    >
                      Open Interactive Suite
                    </button>
                  )}
                  {selectedItem.filename.toLowerCase().endsWith(".pdf") && (
                    <button
                      type="button"
                      onClick={() =>
                        setViewMode((m) => (m === "extracted" ? "pdf_embed" : "extracted"))
                      }
                      className="px-2 py-1 rounded subtle-surface"
                    >
                      {viewMode === "extracted" ? "Original PDF View" : "Extracted Text View"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setZoomPct((z) => Math.max(80, z - 10))}
                    className="px-2 py-1 rounded subtle-surface"
                  >
                    -
                  </button>
                  <span className="font-mono text-[11px]">{zoomPct}%</span>
                  <button
                    type="button"
                    onClick={() => setZoomPct((z) => Math.min(150, z + 10))}
                    className="px-2 py-1 rounded subtle-surface"
                  >
                    +
                  </button>
                </div>
              </div>

              {extracting ? (
                <div className="py-10 text-xs text-[var(--text-muted)]">
                  Downloading and extracting document structure from Moodle...
                </div>
              ) : viewMode === "pdf_embed" && selectedItem.fileurl ? (
                <iframe
                  src={
                    selectedItem.source === "local"
                      ? selectedItem.fileurl
                      : `/api/moodle/file?fileUrl=${encodeURIComponent(selectedItem.fileurl)}&filename=${encodeURIComponent(selectedItem.filename)}`
                  }
                  className="w-full flex-1 min-h-[60vh] mt-3 rounded border border-[var(--border-subtle)]"
                  title={selectedItem.filename}
                />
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
                          placeholder="Search in document..."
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
                      <div
                        className="flex-1 p-4 rounded subtle-surface overflow-y-auto whitespace-pre-wrap leading-relaxed"
                        style={{ fontSize: `${zoomPct}%` }}
                      >
                        {activeUnit.text}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-[var(--text-muted)]">
                          Citation: {selectedItem.courseName} · {selectedItem.sectionName} ·{" "}
                          {selectedItem.filename} ({activeUnit.label})
                        </span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const sel = window.getSelection()?.toString().trim();
                              savePassageToNotes(sel || activeUnit.text);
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

export default function LibraryPage() {
  return (
    <Suspense fallback={<div className="text-xs text-[var(--text-muted)]">Loading library...</div>}>
      <LibraryContent />
    </Suspense>
  );
}
