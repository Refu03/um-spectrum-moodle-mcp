import path from "node:path";
import JSZip from "jszip";
import mammoth from "mammoth";
import { PDFParse } from "pdf-parse";
import * as XLSX from "xlsx";
import { htmlToPlainText } from "../moodle/validators.js";
import type {
  DocumentMetadata,
  DocumentOutlineItem,
  DocumentRangeSelection,
  DocumentUnit,
  DocumentUnitType,
} from "./metadata.js";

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
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, hex: string) => {
      const cp = Number.parseInt(hex, 16);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : "";
    })
    .replace(/&#(\d+);/g, (_m, dec: string) => {
      const cp = Number.parseInt(dec, 10);
      return Number.isFinite(cp) ? String.fromCodePoint(cp) : "";
    })
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

function extractPptxXmlText(xml: string): string {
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
  return parts
    .join("")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function splitLongTextIntoSections(text: string, targetChars = 3000): DocumentUnit[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  if (trimmed.length <= targetChars) {
    return [{ unitNumber: 1, unitType: "section", label: "Section 1", text: trimmed }];
  }

  const paragraphs = trimmed.split(/\n{2,}/);
  const units: DocumentUnit[] = [];
  let buffer: string[] = [];
  let currentLen = 0;

  const flush = () => {
    const joined = buffer.join("\n\n").trim();
    if (joined) {
      const num = units.length + 1;
      units.push({
        unitNumber: num,
        unitType: "section",
        label: `Section ${num}`,
        text: joined,
      });
    }
    buffer = [];
    currentLen = 0;
  };

  for (const para of paragraphs) {
    const cleanPara = para.trim();
    if (!cleanPara) continue;
    if (currentLen > 0 && currentLen + cleanPara.length > targetChars) {
      flush();
    }
    buffer.push(cleanPara);
    currentLen += cleanPara.length + 2;
  }
  flush();

  return units;
}

function splitLinesIntoSections(text: string, linesPerSection = 100): DocumentUnit[] {
  const trimmed = text.trim();
  if (!trimmed) return [];
  const lines = trimmed.split(/\r?\n/);
  if (lines.length <= linesPerSection) {
    return [
      {
        unitNumber: 1,
        unitType: "section",
        label: `Lines 1-${lines.length}`,
        text: trimmed,
        extra: { lineCount: lines.length },
      },
    ];
  }

  const units: DocumentUnit[] = [];
  for (let i = 0; i < lines.length; i += linesPerSection) {
    const slice = lines.slice(i, i + linesPerSection);
    const startLine = i + 1;
    const endLine = i + slice.length;
    units.push({
      unitNumber: units.length + 1,
      unitType: "section",
      label: `Lines ${startLine}-${endLine}`,
      text: slice.join("\n").trim(),
      extra: { startLine, endLine, lineCount: slice.length },
    });
  }
  return units;
}

function finalizeMetadata(
  metadata: DocumentMetadata,
  unitType: DocumentUnitType,
  totalUnits: number,
  fullText: string
): void {
  metadata.unitType = unitType;
  metadata.totalUnits = totalUnits;
  if (unitType === "page") metadata.totalPages = totalUnits;
  else if (unitType === "slide") metadata.totalSlides = totalUnits;
  else if (unitType === "sheet") metadata.totalSheets = totalUnits;
  else if (unitType === "section") metadata.totalSections = totalUnits;

  metadata.totalCharacters = fullText.length;
  metadata.estimatedTokens = Math.ceil(fullText.length / 4);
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
      const total = result.total ?? units.length;
      const fullText =
        result.text?.trim() || units.map((u) => `[${u.label}]\n${u.text}`).join("\n\n");
      finalizeMetadata(metadata, "page", total, fullText);

      const hasAnyText = units.some((u) => u.text.length > 0) || fullText.length > 0;
      return {
        supported: true,
        kind: "text",
        metadata,
        units,
        fullText,
        ...(total > 0 && !hasAnyText
          ? {
              note: "PDF contains pages but no embedded text layer (likely a scanned image-only PDF). No OCR was performed.",
            }
          : {}),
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
    const units = splitLongTextIntoSections(text, 3000);
    finalizeMetadata(metadata, "section", units.length, text);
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
      let slideText = extractPptxXmlText(xml);

      // Include speaker notes when present (ppt/notesSlides/notesSlide<N>.xml)
      const notesEntry = zip.files[`ppt/notesSlides/notesSlide${slideNum}.xml`];
      let hasSpeakerNotes = false;
      if (notesEntry) {
        const notesXml = await notesEntry.async("string");
        const notesText = extractPptxXmlText(notesXml);
        if (notesText) {
          hasSpeakerNotes = true;
          slideText = slideText
            ? `${slideText}\n[Speaker Notes]\n${notesText}`
            : `[Speaker Notes]\n${notesText}`;
        }
      }

      units.push({
        unitNumber: slideNum,
        unitType: "slide",
        label: `Slide ${slideNum}`,
        text: slideText,
        ...(hasSpeakerNotes ? { extra: { hasSpeakerNotes: true } } : {}),
      });
    }

    const fullText = units.map((u) => `[${u.label}]\n${u.text}`).join("\n\n");
    finalizeMetadata(metadata, "slide", units.length, fullText);
    return {
      supported: true,
      kind: "text",
      metadata,
      units,
      fullText,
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
      const ref = sheet["!ref"];
      let rowCount = 0;
      let colCount = 0;
      if (ref) {
        const range = XLSX.utils.decode_range(ref);
        rowCount = range.e.r - range.s.r + 1;
        colCount = range.e.c - range.s.c + 1;
      }
      // Trim completely blank CSV lines (e.g. ",,,,") to reduce token bloat
      const csv = XLSX.utils
        .sheet_to_csv(sheet, { blankrows: false })
        .split(/\r?\n/)
        .filter((line) => line.replace(/,/g, "").trim().length > 0)
        .join("\n")
        .trim();
      return {
        unitNumber: idx + 1,
        unitType: "sheet",
        label: `Sheet: ${sheetName}`,
        text: csv,
        extra: { sheetName, rowCount, colCount },
      };
    });
    const fullText = units.map((u) => `[${u.label}]\n${u.text}`).join("\n\n");
    finalizeMetadata(metadata, "sheet", units.length, fullText);
    return {
      supported: true,
      kind: "text",
      metadata,
      units,
      fullText,
    };
  }

  if (TEXT_EXTENSIONS.has(ext) || options.mimeType.startsWith("text/")) {
    const raw = buffer.toString("utf8");
    const text = ext === ".html" || ext === ".htm" ? htmlToPlainText(raw) : raw.trim();
    const units = splitLinesIntoSections(text, 100);
    finalizeMetadata(metadata, "section", units.length, text);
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

/**
 * Builds a lightweight outline (first heading/line preview + char count per page/slide/sheet/section)
 * so large lecture decks can be inspected without flooding the context window.
 */
export function buildDocumentOutline(
  extracted: ExtractedDocument,
  previewChars = 140
): {
  metadata: DocumentMetadata;
  totalUnits: number;
  totalPages?: number;
  totalSlides?: number;
  totalSheets?: number;
  totalSections?: number;
  outline: DocumentOutlineItem[];
} {
  const outline: DocumentOutlineItem[] = extracted.units.map((u) => {
    const firstNonEmptyLine =
      u.text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .find((line) => line.length > 0) ?? "";
    const preview =
      firstNonEmptyLine.length > previewChars
        ? `${firstNonEmptyLine.slice(0, previewChars - 1)}…`
        : firstNonEmptyLine;
    return {
      unitNumber: u.unitNumber,
      unitType: u.unitType,
      label: u.label,
      charCount: u.text.length,
      preview,
      ...(u.extra ? { extra: u.extra } : {}),
    };
  });

  const totalUnits = extracted.metadata.totalUnits ?? extracted.units.length;
  return {
    metadata: extracted.metadata,
    totalUnits,
    ...(extracted.metadata.totalPages !== undefined
      ? { totalPages: extracted.metadata.totalPages }
      : {}),
    ...(extracted.metadata.totalSlides !== undefined
      ? { totalSlides: extracted.metadata.totalSlides }
      : {}),
    ...(extracted.metadata.totalSheets !== undefined
      ? { totalSheets: extracted.metadata.totalSheets }
      : {}),
    ...(extracted.metadata.totalSections !== undefined
      ? { totalSections: extracted.metadata.totalSections }
      : {}),
    outline,
  };
}

/**
 * Selects an inclusive 1-based page/slide/sheet/section range from an extracted document
 * and enforces an optional character budget, producing explicit truncation metadata.
 */
export function selectDocumentRange(
  extracted: ExtractedDocument,
  options: {
    startUnit?: number;
    endUnit?: number;
    maxChars?: number;
  } = {}
): DocumentRangeSelection {
  const totalUnits = extracted.metadata.totalUnits ?? extracted.units.length;
  const unitType = extracted.metadata.unitType ?? extracted.units[0]?.unitType ?? null;

  const hasRangeFilter =
    options.startUnit !== undefined || options.endUnit !== undefined;
  const start = options.startUnit ?? 1;
  const end = options.endUnit ?? Number.MAX_SAFE_INTEGER;

  const filtered = extracted.units.filter(
    (u) => u.unitNumber >= start && u.unitNumber <= end
  );

  let selected: DocumentUnit[] = [];
  let charLimitHit = false;
  const maxChars = options.maxChars;

  if (maxChars !== undefined && maxChars > 0) {
    let remaining = maxChars;
    for (const unit of filtered) {
      if (remaining <= 0) {
        charLimitHit = true;
        break;
      }
      if (unit.text.length <= remaining) {
        selected.push(unit);
        remaining -= unit.text.length;
      } else {
        selected.push({
          ...unit,
          text: `${unit.text.slice(0, Math.max(0, remaining)).trimEnd()}… [truncated]`,
        });
        charLimitHit = true;
        remaining = 0;
      }
    }
  } else {
    selected = filtered;
  }

  const returnedRange =
    selected.length > 0 && unitType
      ? {
          start: selected[0].unitNumber,
          end: selected[selected.length - 1].unitNumber,
          unitType,
        }
      : null;

  const rangeTruncated =
    hasRangeFilter && selected.length < extracted.units.length;
  const truncated = charLimitHit || rangeTruncated;

  let truncationReason: string | undefined;
  if (charLimitHit && rangeTruncated) {
    truncationReason = "range_selection_and_char_limit";
  } else if (charLimitHit) {
    truncationReason = "char_limit";
  } else if (rangeTruncated) {
    truncationReason = "range_selection";
  }

  return {
    units: selected,
    totalUnits,
    ...(extracted.metadata.totalPages !== undefined
      ? { totalPages: extracted.metadata.totalPages }
      : {}),
    ...(extracted.metadata.totalSlides !== undefined
      ? { totalSlides: extracted.metadata.totalSlides }
      : {}),
    ...(extracted.metadata.totalSheets !== undefined
      ? { totalSheets: extracted.metadata.totalSheets }
      : {}),
    ...(extracted.metadata.totalSections !== undefined
      ? { totalSections: extracted.metadata.totalSections }
      : {}),
    unitType,
    returnedRange,
    truncated,
    ...(truncationReason ? { truncationReason } : {}),
  };
}
