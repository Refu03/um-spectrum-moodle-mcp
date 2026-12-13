import type { DocumentChunk, DocumentMetadata, DocumentUnit } from "./metadata.js";

export interface ChunkOptions {
  maxCharsPerChunk?: number;
  overlapChars?: number;
}

/**
 * Splits structured document units (pages, slides, sheets, or sections)
 * into bounded text chunks while preserving page/slide/sheet numbers and source metadata.
 */
export function chunkDocumentUnits(
  units: DocumentUnit[],
  metadata: DocumentMetadata,
  options: ChunkOptions = {}
): DocumentChunk[] {
  const maxChars = Math.max(200, options.maxCharsPerChunk ?? 2500);
  const overlap = Math.max(0, Math.min(Math.floor(maxChars / 4), options.overlapChars ?? 200));
  const chunks: DocumentChunk[] = [];
  let chunkIndex = 0;

  for (const unit of units) {
    const cleanText = unit.text.trim();
    if (!cleanText) continue;

    if (cleanText.length <= maxChars) {
      chunks.push({
        chunkIndex: chunkIndex++,
        unitNumber: unit.unitNumber,
        unitType: unit.unitType,
        unitLabel: unit.label,
        text: cleanText,
        metadata,
      });
      continue;
    }

    let start = 0;
    while (start < cleanText.length) {
      let end = Math.min(start + maxChars, cleanText.length);
      if (end < cleanText.length) {
        const lastBreak = cleanText.lastIndexOf("\n", end);
        const lastSpace = cleanText.lastIndexOf(" ", end);
        const breakPos = lastBreak > start + maxChars * 0.5 ? lastBreak : lastSpace;
        if (breakPos > start + maxChars * 0.5) {
          end = breakPos;
        }
      }

      const slice = cleanText.slice(start, end).trim();
      if (slice) {
        chunks.push({
          chunkIndex: chunkIndex++,
          unitNumber: unit.unitNumber,
          unitType: unit.unitType,
          unitLabel: unit.label,
          text: slice,
          metadata,
        });
      }

      if (end >= cleanText.length) break;
      start = Math.max(end - overlap, start + 1);
    }
  }

  return chunks;
}

/**
 * Scores and ranks chunks against a keyword query using term frequency.
 */
export function searchChunks(
  chunks: DocumentChunk[],
  query: string,
  limit = 10
): Array<DocumentChunk & { score: number }> {
  const terms = query
    .toLowerCase()
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  if (terms.length === 0) {
    return chunks.slice(0, limit).map((c) => ({ ...c, score: 0 }));
  }

  const scored = chunks
    .map((chunk) => {
      const lower = chunk.text.toLowerCase();
      let score = 0;
      for (const term of terms) {
        let idx = lower.indexOf(term);
        while (idx !== -1) {
          score += 1;
          idx = lower.indexOf(term, idx + term.length);
        }
      }
      if (lower.includes(query.toLowerCase())) {
        score += 3;
      }
      return { ...chunk, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, limit);
}
