import fs from "node:fs";
import path from "node:path";
import { type ExtractedDocument, extractDocumentContent } from "../document-processing/extract.js";

export type CourseworkProjectId =
  | "study-guides"
  | "stats-assignment"
  | "talent-proposal";

export type CourseworkFileCategory =
  | "interactive-guide"
  | "document"
  | "spreadsheet"
  | "script"
  | "asset";

export interface CourseworkProjectMeta {
  id: CourseworkProjectId;
  title: string;
  shortTitle: string;
  courseCodes: string[];
  description: string;
  sourceFolderName: string;
  featuredEntry?: string;
}

export interface CourseworkFileItem {
  id: string;
  projectId: CourseworkProjectId;
  projectTitle: string;
  relativePath: string;
  filename: string;
  displayTitle: string;
  courseCode: string;
  courseName: string;
  sectionName: string;
  category: CourseworkFileCategory;
  extension: string;
  mimeType: string;
  sizeBytes: number;
  modifiedAt: string;
  rawUrl: string;
  isInteractiveHtml: boolean;
  isExtractable: boolean;
  sortOrder: number;
}

export const COURSEWORK_PROJECTS: readonly CourseworkProjectMeta[] = [
  {
    id: "study-guides",
    title: "Interactive Study Suites (Calculus I & Statistics)",
    shortTitle: "Study Suites",
    courseCodes: ["SIM1002", "SIX1004", "SIX1016", "GBS0028"],
    description:
      "Interactive HTML mastery suites, worked tutorial solution guides (Calculus Tutorials 1–11, Statistics Tutorials 1–5), official tutorial PDFs, markdown study guides, and Python verification/build scripts.",
    sourceFolderName: "html study",
    featuredEntry: "study-guides/index.html",
  },
  {
    id: "stats-assignment",
    title: "SIX1016 Statistics Group Assignment (Group 70, Set J)",
    shortTitle: "SIX1016 Assignment",
    courseCodes: ["SIX1016"],
    description:
      "Group 70 Set J statistical assignment deliverables including DOCX drafts (v2 & v3) and the Q4d Excel computation workbook.",
    sourceFolderName: "stats assignment",
  },
  {
    id: "talent-proposal",
    title: "GKP1002 Talent Development Project Proposal",
    shortTitle: "GKP1002 Proposal",
    courseCodes: ["GKP1002"],
    description:
      "GKP1002 Talent Development proposal brief, FAQ guide, official DOCX template, generated proposal document, and Python build/verification scripts.",
    sourceFolderName: "talent proposal",
  },
] as const;

const PROJECT_MAP = new Map<CourseworkProjectId, CourseworkProjectMeta>(
  COURSEWORK_PROJECTS.map((p) => [p.id, p])
);

const MIME_BY_EXT: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".htm": "text/html; charset=utf-8",
  ".pdf": "application/pdf",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".xls": "application/vnd.ms-excel",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".py": "text/x-python; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ttf": "font/ttf",
};

const EXTRACTABLE_EXTENSIONS = new Set([
  ".pdf",
  ".docx",
  ".xlsx",
  ".xls",
  ".md",
  ".txt",
  ".html",
  ".htm",
  ".py",
  ".csv",
  ".json",
  ".png",
  ".jpg",
  ".jpeg",
]);

export function getMimeTypeForFilename(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  return MIME_BY_EXT[ext] ?? "application/octet-stream";
}

export function getCourseworkRootDir(): string {
  if (process.env.COURSEWORK_DIR) {
    return path.resolve(process.env.COURSEWORK_DIR);
  }
  const candidates = [
    path.resolve(process.cwd(), "coursework"),
    path.resolve(process.cwd(), "../../coursework"),
    path.resolve(process.cwd(), "../coursework"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      return candidate;
    }
  }
  return candidates[0];
}

export function isValidProjectId(value: string): value is CourseworkProjectId {
  return PROJECT_MAP.has(value as CourseworkProjectId);
}

function classifyFile(
  projectId: CourseworkProjectId,
  filename: string
): {
  displayTitle: string;
  courseCode: string;
  courseName: string;
  sectionName: string;
  category: CourseworkFileCategory;
  sortOrder: number;
} {
  const ext = path.extname(filename).toLowerCase();

  if (projectId === "study-guides") {
    if (filename === "index.html") {
      return {
        displayTitle: "SIM1002 Calculus Mastery Suite (Main Dashboard)",
        courseCode: "SIM1002",
        courseName: "SIM1002 Calculus I",
        sectionName: "Interactive Study Suite",
        category: "interactive-guide",
        sortOrder: 1,
      };
    }
    if (filename === "functions_guide.html") {
      return {
        displayTitle: "SIM1002 Functions Deep-Dive Guide",
        courseCode: "SIM1002",
        courseName: "SIM1002 Calculus I",
        sectionName: "Interactive Study Suite",
        category: "interactive-guide",
        sortOrder: 2,
      };
    }
    const calcTutHtml = filename.match(/^tutorial_(\d+)_solutions\.html$/i);
    if (calcTutHtml) {
      const n = Number(calcTutHtml[1]);
      return {
        displayTitle: `SIM1002 Calculus I — Tutorial ${n} Solutions`,
        courseCode: "SIM1002",
        courseName: "SIM1002 Calculus I",
        sectionName: "Calculus Interactive Tutorials",
        category: "interactive-guide",
        sortOrder: 10 + n,
      };
    }
    if (filename === "stats_index.html") {
      return {
        displayTitle: "SIX1004 / SIX1016 Statistics Master Suite (Main Dashboard)",
        courseCode: "SIX1016",
        courseName: "SIX1004 / SIX1016 Statistics",
        sectionName: "Interactive Study Suite",
        category: "interactive-guide",
        sortOrder: 30,
      };
    }
    const statsTutHtml = filename.match(/^stats_tutorial_(\d+)_solutions\.html$/i);
    if (statsTutHtml) {
      const n = Number(statsTutHtml[1]);
      return {
        displayTitle: `SIX1004 / SIX1016 Statistics — Tutorial ${n} Solutions`,
        courseCode: "SIX1016",
        courseName: "SIX1004 / SIX1016 Statistics",
        sectionName: "Statistics Interactive Tutorials",
        category: "interactive-guide",
        sortOrder: 30 + n,
      };
    }
    const calcPdf = filename.match(/^SIM1002 Calculus I-Tutorial (\d+)\.pdf$/i);
    if (calcPdf) {
      const n = Number(calcPdf[1]);
      return {
        displayTitle: `SIM1002 Calculus I — Tutorial ${n} (Official PDF)`,
        courseCode: "SIM1002",
        courseName: "SIM1002 Calculus I",
        sectionName: "Calculus Tutorial PDFs",
        category: "document",
        sortOrder: 100 + n,
      };
    }
    const statsPdf = filename.match(/^SIX1004_SIX1016_GBS0028.*Tut(\d+)\.pdf$/i);
    if (statsPdf) {
      const n = Number(statsPdf[1]);
      return {
        displayTitle: `SIX1004 / SIX1016 Statistics — Tutorial ${n} (Official PDF)`,
        courseCode: "SIX1016",
        courseName: "SIX1004 / SIX1016 Statistics",
        sectionName: "Statistics Tutorial PDFs",
        category: "document",
        sortOrder: 130 + n,
      };
    }
    if (ext === ".md") {
      return {
        displayTitle: "SIM1002 Test 1 Master Guide (Sections 1.1 & 1.2)",
        courseCode: "SIM1002",
        courseName: "SIM1002 Calculus I",
        sectionName: "Revision Guides",
        category: "document",
        sortOrder: 90,
      };
    }
    if (ext === ".py") {
      return {
        displayTitle: filename,
        courseCode: filename.startsWith("stats_") ? "SIX1016" : "SIM1002",
        courseName: filename.startsWith("stats_")
          ? "SIX1004 / SIX1016 Statistics"
          : "SIM1002 Calculus I",
        sectionName: "Generator & Verification Scripts",
        category: "script",
        sortOrder: 200,
      };
    }
    if (ext === ".txt") {
      return {
        displayTitle: filename,
        courseCode: "SIM1002",
        courseName: "SIM1002 Calculus I",
        sectionName: "Extracted Reference Text",
        category: "document",
        sortOrder: 190,
      };
    }
    return {
      displayTitle: filename,
      courseCode: "SIM1002",
      courseName: "SIM1002 Calculus I",
      sectionName: "Font & Glyph Assets",
      category: "asset",
      sortOrder: 300,
    };
  }

  if (projectId === "stats-assignment") {
    return {
      displayTitle: filename.replace(/\.[^.]+$/, ""),
      courseCode: "SIX1016",
      courseName: "SIX1016 Statistics",
      sectionName: "Group 70 Set J Assignment",
      category: ext === ".xlsx" || ext === ".xls" ? "spreadsheet" : "document",
      sortOrder: ext === ".docx" ? (filename.includes("v3") ? 1 : 2) : 3,
    };
  }

  // talent-proposal
  return {
    displayTitle: filename.replace(/\.[^.]+$/, ""),
    courseCode: "GKP1002",
    courseName: "GKP1002 Talent Development",
    sectionName: ext === ".py" ? "Proposal Automation Scripts" : "Project Proposal Deliverables",
    category: ext === ".py" ? "script" : "document",
    sortOrder:
      filename.includes("AREF_FAROURKE")
        ? 1
        : ext === ".pdf"
          ? 2
          : ext === ".docx"
            ? 3
            : 10,
  };
}

export function listCourseworkProjects(): Array<
  CourseworkProjectMeta & { fileCount: number; interactiveCount: number; documentCount: number }
> {
  const files = listCourseworkFiles();
  return COURSEWORK_PROJECTS.map((project) => {
    const projectFiles = files.filter((f) => f.projectId === project.id);
    return {
      ...project,
      fileCount: projectFiles.length,
      interactiveCount: projectFiles.filter((f) => f.isInteractiveHtml).length,
      documentCount: projectFiles.filter(
        (f) => f.category === "document" || f.category === "spreadsheet"
      ).length,
    };
  });
}

export function listCourseworkFiles(options?: {
  projectId?: CourseworkProjectId;
  query?: string;
  category?: CourseworkFileCategory;
  courseCode?: string;
}): CourseworkFileItem[] {
  const rootDir = getCourseworkRootDir();
  if (!fs.existsSync(rootDir)) {
    return [];
  }

  const query = options?.query?.trim().toLowerCase() ?? "";
  const targetProjects = options?.projectId
    ? COURSEWORK_PROJECTS.filter((p) => p.id === options.projectId)
    : COURSEWORK_PROJECTS;

  const results: CourseworkFileItem[] = [];

  for (const project of targetProjects) {
    const projectDir = path.join(rootDir, project.id);
    if (!fs.existsSync(projectDir) || !fs.statSync(projectDir).isDirectory()) {
      continue;
    }

    const entries = fs.readdirSync(projectDir, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      if (entry.name.startsWith(".")) continue;

      const fullPath = path.join(projectDir, entry.name);
      const stat = fs.statSync(fullPath);
      const ext = path.extname(entry.name).toLowerCase();
      const info = classifyFile(project.id, entry.name);
      const relativePath = `${project.id}/${entry.name}`;
      const rawUrl = `/api/local-coursework/raw/${encodeURIComponent(project.id)}/${encodeURIComponent(entry.name)}`;

      const item: CourseworkFileItem = {
        id: `local:${relativePath}`,
        projectId: project.id,
        projectTitle: project.title,
        relativePath,
        filename: entry.name,
        displayTitle: info.displayTitle,
        courseCode: info.courseCode,
        courseName: info.courseName,
        sectionName: info.sectionName,
        category: info.category,
        extension: ext,
        mimeType: getMimeTypeForFilename(entry.name),
        sizeBytes: stat.size,
        modifiedAt: stat.mtime.toISOString(),
        rawUrl,
        isInteractiveHtml: ext === ".html" || ext === ".htm",
        isExtractable: EXTRACTABLE_EXTENSIONS.has(ext),
        sortOrder: info.sortOrder,
      };

      if (options?.category && item.category !== options.category) continue;
      if (
        options?.courseCode &&
        item.courseCode.toLowerCase() !== options.courseCode.toLowerCase()
      ) {
        continue;
      }
      if (query) {
        const hay =
          `${item.displayTitle} ${item.filename} ${item.courseCode} ${item.courseName} ${item.sectionName} ${item.projectTitle}`.toLowerCase();
        if (!hay.includes(query)) continue;
      }

      results.push(item);
    }
  }

  return results.sort((a, b) => {
    if (a.projectId !== b.projectId) {
      return (
        COURSEWORK_PROJECTS.findIndex((p) => p.id === a.projectId) -
        COURSEWORK_PROJECTS.findIndex((p) => p.id === b.projectId)
      );
    }
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
    return a.filename.localeCompare(b.filename);
  });
}

export interface ResolvedCourseworkFile {
  absolutePath: string;
  item: CourseworkFileItem;
}

/**
 * Safely resolves a coursework file by "projectId/filename" while blocking path traversal.
 */
export function resolveCourseworkFile(relativePath: string): ResolvedCourseworkFile | null {
  const normalized = relativePath.replace(/\\/g, "/").replace(/^\/+/, "");
  const parts = normalized.split("/");
  if (parts.length !== 2) return null;

  const [projectId, filename] = parts;
  if (!isValidProjectId(projectId)) return null;
  if (
    !filename ||
    filename.includes("..") ||
    filename.includes("/") ||
    filename.includes("\\") ||
    filename.includes("\0")
  ) {
    return null;
  }

  const rootDir = getCourseworkRootDir();
  const projectDir = path.resolve(rootDir, projectId);
  const candidate = path.resolve(projectDir, filename);

  if (!candidate.startsWith(projectDir + path.sep)) {
    return null;
  }
  if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) {
    return null;
  }

  const project = PROJECT_MAP.get(projectId)!;
  const stat = fs.statSync(candidate);
  const ext = path.extname(filename).toLowerCase();
  const info = classifyFile(projectId, filename);

  return {
    absolutePath: candidate,
    item: {
      id: `local:${projectId}/${filename}`,
      projectId,
      projectTitle: project.title,
      relativePath: `${projectId}/${filename}`,
      filename,
      displayTitle: info.displayTitle,
      courseCode: info.courseCode,
      courseName: info.courseName,
      sectionName: info.sectionName,
      category: info.category,
      extension: ext,
      mimeType: getMimeTypeForFilename(filename),
      sizeBytes: stat.size,
      modifiedAt: stat.mtime.toISOString(),
      rawUrl: `/api/local-coursework/raw/${encodeURIComponent(projectId)}/${encodeURIComponent(filename)}`,
      isInteractiveHtml: ext === ".html" || ext === ".htm",
      isExtractable: EXTRACTABLE_EXTENSIONS.has(ext),
      sortOrder: info.sortOrder,
    },
  };
}

export async function readAndExtractCourseworkFile(relativePath: string): Promise<{
  item: CourseworkFileItem;
  extracted: ExtractedDocument;
} | null> {
  const resolved = resolveCourseworkFile(relativePath);
  if (!resolved) return null;

  const buffer = fs.readFileSync(resolved.absolutePath);
  const extracted = await extractDocumentContent(buffer, {
    filename: resolved.item.filename,
    mimeType: resolved.item.mimeType,
    sourceUrl: resolved.item.rawUrl,
    courseName: resolved.item.courseName,
    sectionName: resolved.item.sectionName,
    moduleName: resolved.item.projectTitle,
  });

  return {
    item: resolved.item,
    extracted,
  };
}
