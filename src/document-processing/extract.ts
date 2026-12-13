import path from "node:path";
import JSZip from "jszip";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import * as XLSX from "xlsx";
import { htmlToPlainText } from "../moodle/validators.js";
import type { DocumentMetadata, DocumentUnit } from "./metadata.js";

export interface ExtractedDocument {
  supported: boolean;
  kind: "text" | "image" | "unsupported";
  metadata: DocumentMetadata;
  units: DocumentUnit[];
  fullText: string;
  imageBase64?: string;
  note?: string;
}

const TEXT_EXTENSIONS = new Set([
  ".txt",
  ".md",
  ".markdown",
  ".csv",
  ".tsv",
  ".json",
  ".xml",
  ".html",
  ".htm",
  ".tex",
  ".py",
  ".ts",
  ".js",
  ".r",
]);

const IMAGE_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".bmp",
]);

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function extractExtension(filename: string, mimeType: string): string {
  const ext = path.extname(filename).toLowerCase();
  if (ext) return ext;

  const mimeMap: Record<string, string> = {
    "application/pdf": ".pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation": ".pptx",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ".xlsx",
    "text/plain": ".txt",
    "text/csv": ".csv",
    "text/html": ".html",
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/gif": ".gif",
    "image/webp": ".webp",
  };
  return mimeMap[mimeType.split(";")[0].trim().toLowerCase()] ?? "";
}

/**
 * Extracts structured text (or image payload) from a downloaded Moodle file buffer.
 */
export async function extractDocumentContent(
  buffer: Buffer,
  options: {
    filename: string;
    mimeType: string;
    sourceUrl?: string;
    courseId?: number;
    courseName?: string;
    sectionName?: string;
    moduleId?: number;
    moduleName?: string;
  }
): Promise<ExtractedDocument> {
  const ext = extractExtension(options.filename, options.mimeType);
  const metadata: DocumentMetadata = {
    filename: options.filename,
    mimeType: options.mimeType,
    extension: ext,
    sizeBytes: buffer.byteLength,
    sourceUrl: options.sourceUrl,
    courseId: options.courseId,
    courseName: options.courseName,
    sectionName: options.sectionName,
    moduleId: options.moduleId,
    moduleName: options.moduleName,
  };

  if (ext === ".pdf" || options.mimeType.includes("application/pdf")) {
    const parser = new PDFParse({ data: buffer });
    try {
      const result = await parser.getText();
      const units: DocumentUnit[] = (result.pages ?? []).map((page) => ({
        unitNumber: page.num,
        unitType: "page",
        label: `Page ${page.num}`,
        text: page.text.trim(),
      }));
      metadata.totalUnits = result.total ?? units.length;
      metadata.unitType = "page";
      return {
        supported: true,
        kind: "text",
        metadata,
        units,
        fullText: result.text?.trim() || units.map((u) => `[${u.label}]\n${u.text}`).join("\n\n"),
      };
    } finally {
      await parser.destroy().catch(() => undefined);
    }
  }

  if (
    ext === ".docx" ||
    options.mimeType.includes("wordprocessingml.document")
  ) {
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value.trim();
    const units: DocumentUnit[] = text
      ? [{ unitNumber: 1, unitType: "section", label: "Document", text }]
      : [];
    metadata.totalUnits = units.length;
    metadata.unitType = "section";
    return {
      supported: true,
      kind: "text",
      metadata,
      units,
      fullText: text,
    };
  }

  if (
    ext === ".pptx" ||
    options.mimeType.includes("presentationml.presentation")
  ) {
    const zip = await JSZip.loadAsync(buffer);
    const slideEntries = Object.keys(zip.files)
      .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => {
        const numA = Number(a.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
        const numB = Number(b.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
        return numA - numB;
      });

    const units: DocumentUnit[] = [];
    for (const entryName of slideEntries) {
      const slideNum = Number(entryName.match(/slide(\d+)\.xml/i)?.[1] ?? units.length + 1);
      const xml = await zip.files[entryName].async("string");
      // Extract text runs inside <a:t>...</a:t> preserving paragraph breaks on </a:p>
      const withBreaks = xml.replace(/<\/a:p>/g, "\n");
      const matches = Array.from(withBreaks.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>|\n/g));
      const parts: string[] = [];
      for (const match of matches) {
        if (match[0] === "\n") {
          parts.push("\n");
        } else if (match[1]) {
          parts.push(decodeXmlEntities(match[1]) + " ");
        }
      }
      const slideText = parts.join("").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
      units.push({
        unitNumber: slideNum,
        unitType: "slide",
        label: `Slide ${slideNum}`,
        text: slideText,
      });
    }

    metadata.totalUnits = units.length;
    metadata.unitType = "slide";
    return {
      supported: true,
      kind: "text",
      metadata,
      units,
      fullText: units.map((u) => `[${u.label}]\n${u.text}`).join("\n\n"),
    };
  }

  if (
    ext === ".xlsx" ||
    ext === ".xls" ||
    options.mimeType.includes("spreadsheetml.sheet")
  ) {
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const units: DocumentUnit[] = workbook.SheetNames.map((sheetName, idx) => {
      const sheet = workbook.Sheets[sheetName];
      const csv = XLSX.utils.sheet_to_csv(sheet).trim();
      return {
        unitNumber: idx + 1,
        unitType: "sheet",
        label: `Sheet: ${sheetName}`,
        text: csv,
      };
    });
    metadata.totalUnits = units.length;
    metadata.unitType = "sheet";
    return {
      supported: true,
      kind: "text",
      metadata,
      units,
      fullText: units.map((u) => `[${u.label}]\n${u.text}`).join("\n\n"),
    };
  }

  if (TEXT_EXTENSIONS.has(ext) || options.mimeType.startsWith("text/")) {
    const raw = buffer.toString("utf8");
    const text = ext === ".html" || ext === ".htm" ? htmlToPlainText(raw) : raw.trim();
    const units: DocumentUnit[] = text
      ? [{ unitNumber: 1, unitType: "section", label: "Content", text }]
      : [];
    metadata.totalUnits = units.length;
    metadata.unitType = "section";
    return {
      supported: true,
      kind: "text",
      metadata,
      units,
      fullText: text,
    };
  }

  if (IMAGE_EXTENSIONS.has(ext) || options.mimeType.startsWith("image/")) {
    return {
      supported: true,
      kind: "image",
      metadata,
      units: [],
      fullText: "",
      imageBase64: buffer.toString("base64"),
      note: "Image file retrieved. No OCR was performed; inspect the returned image content directly.",
    };
  }

  return {
    supported: false,
    kind: "unsupported",
    metadata,
    units: [],
    fullText: "",
    note: `Unsupported file format '${ext || options.mimeType}'. Supported formats: PDF, DOCX, PPTX, XLSX/XLS, TXT, CSV, MD, HTML, and common images (PNG, JPG, GIF, WEBP).`,
  };
}
