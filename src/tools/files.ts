import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { chunkDocumentUnits, searchChunks } from "../document-processing/chunk.js";
import {
  buildDocumentOutline,
  selectDocumentRange,
} from "../document-processing/extract.js";
import { paginate } from "../utils/pagination.js";
import {
  downloadAndExtractMoodleFile,
  type ToolContext,
  toolError,
  toolSuccess,
} from "./helpers.js";

export function registerFileTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "moodle_get_file",
    {
      title: "Download and Extract Moodle File",
      description:
        "Download (with local caching) and extract an accessible Moodle file (PDF, DOCX, PPTX, XLSX, TXT, CSV, HTML, or image) using its Moodle pluginfile URL. Supports lightweight 'metadata' and 'outline' modes, page/slide/sheet range selection (startPage/endPage, startSlide/endSlide, startUnit/endUnit), keyword search, and bounded chunk pagination with explicit truncation metadata. Never follows arbitrary external URLs.",
      inputSchema: {
        fileUrl: z
          .string()
          .url()
          .describe("The Moodle file URL (from course contents or assignment attachments)."),
        filename: z.string().optional().describe("Optional expected filename."),
        courseId: z
          .number()
          .int()
          .positive()
          .optional()
          .describe("Optional source course ID for citation metadata."),
        courseName: z
          .string()
          .optional()
          .describe("Optional source course name for citation metadata."),
        sectionName: z
          .string()
          .optional()
          .describe("Optional source section name for citation metadata."),
        moduleName: z.string().optional().describe("Optional source module/lecture name."),
        mode: z
          .enum(["extract", "outline", "metadata"])
          .default("extract")
          .describe(
            "'metadata' returns file/page/slide counts only; 'outline' returns per-page/slide/sheet previews without full text; 'extract' returns bounded extracted content."
          ),
        startPage: z
          .number()
          .int()
          .min(1)
          .optional()
          .describe("1-based inclusive start page (for PDFs or alias for startUnit)."),
        endPage: z
          .number()
          .int()
          .min(1)
          .optional()
          .describe("1-based inclusive end page (for PDFs or alias for endUnit)."),
        startSlide: z
          .number()
          .int()
          .min(1)
          .optional()
          .describe("1-based inclusive start slide (for PPTX or alias for startUnit)."),
        endSlide: z
          .number()
          .int()
          .min(1)
          .optional()
          .describe("1-based inclusive end slide (for PPTX or alias for endUnit)."),
        startUnit: z
          .number()
          .int()
          .min(1)
          .optional()
          .describe("1-based inclusive start unit (page/slide/sheet/section)."),
        endUnit: z
          .number()
          .int()
          .min(1)
          .optional()
          .describe("1-based inclusive end unit (page/slide/sheet/section)."),
        maxChars: z
          .number()
          .int()
          .min(500)
          .max(100000)
          .default(25000)
          .describe("Maximum total extracted characters to return in extract mode to prevent context bloat."),
        timeModified: z
          .union([z.number().int().nonnegative(), z.string()])
          .optional()
          .describe("Optional Moodle timemodified timestamp for accurate local cache keying/invalidation."),
        fileSize: z
          .number()
          .int()
          .nonnegative()
          .optional()
          .describe("Optional Moodle file size in bytes for accurate local cache keying/invalidation."),
        bypassCache: z
          .boolean()
          .default(false)
          .describe("Set true to bypass the local cache and re-download from Moodle."),
        searchQuery: z
          .string()
          .optional()
          .describe("Optional keyword query to return only matching chunks from a long document."),
        page: z
          .number()
          .int()
          .min(1)
          .default(1)
          .describe("1-based chunk page number for paginated reading of large documents."),
        chunksPerPage: z
          .number()
          .int()
          .min(1)
          .max(30)
          .default(10)
          .describe("Number of extracted chunks per page."),
      },
    },
    async ({
      fileUrl,
      filename,
      courseId,
      courseName,
      sectionName,
      moduleName,
      mode,
      startPage,
      endPage,
      startSlide,
      endSlide,
      startUnit,
      endUnit,
      maxChars,
      timeModified,
      fileSize,
      bypassCache,
      searchQuery,
      page,
      chunksPerPage,
    }) => {
      const secrets = ctx.client.getKnownSecrets();
      try {
        const result = await downloadAndExtractMoodleFile(ctx, {
          fileUrl,
          filename,
          courseId,
          courseName,
          sectionName,
          moduleName,
          timeModified,
          fileSize,
          bypassCache,
        });

        const { extracted, contentType, cacheHit } = result;

        if (!extracted.supported) {
          return toolSuccess(
            {
              supported: false,
              cacheHit,
              metadata: extracted.metadata,
              message: extracted.note,
            },
            secrets
          );
        }

        if (extracted.kind === "image" && extracted.imageBase64) {
          if (mode === "metadata" || mode === "outline") {
            return toolSuccess(
              {
                supported: true,
                kind: "image",
                mode,
                cacheHit,
                metadata: extracted.metadata,
                note: extracted.note,
              },
              secrets
            );
          }

          return {
            content: [
              {
                type: "text" as const,
                text: JSON.stringify(
                  {
                    supported: true,
                    kind: "image",
                    cacheHit,
                    metadata: extracted.metadata,
                    note: extracted.note,
                  },
                  null,
                  2
                ),
              },
              {
                type: "image" as const,
                data: extracted.imageBase64,
                mimeType: contentType.split(";")[0].trim() || "image/png",
              },
            ],
          };
        }

        const outlineData = buildDocumentOutline(extracted);

        if (mode === "metadata") {
          return toolSuccess(
            {
              supported: true,
              kind: "text",
              mode: "metadata",
              cacheHit,
              metadata: extracted.metadata,
              totalUnits: outlineData.totalUnits,
              ...(outlineData.totalPages !== undefined
                ? { totalPages: outlineData.totalPages }
                : {}),
              ...(outlineData.totalSlides !== undefined
                ? { totalSlides: outlineData.totalSlides }
                : {}),
              ...(outlineData.totalSheets !== undefined
                ? { totalSheets: outlineData.totalSheets }
                : {}),
              ...(outlineData.totalSections !== undefined
                ? { totalSections: outlineData.totalSections }
                : {}),
              ...(extracted.note ? { note: extracted.note } : {}),
            },
            secrets
          );
        }

        if (mode === "outline") {
          return toolSuccess(
            {
              supported: true,
              kind: "text",
              mode: "outline",
              cacheHit,
              ...outlineData,
              ...(extracted.note ? { note: extracted.note } : {}),
            },
            secrets
          );
        }

        const resolvedStart = startUnit ?? startPage ?? startSlide;
        const resolvedEnd = endUnit ?? endPage ?? endSlide;
        if (
          resolvedStart !== undefined &&
          resolvedEnd !== undefined &&
          resolvedEnd < resolvedStart
        ) {
          return toolSuccess(
            {
              supported: true,
              kind: "text",
              mode: "range",
              cacheHit,
              metadata: extracted.metadata,
              error: true,
              message: `Invalid range: end (${resolvedEnd}) must be greater than or equal to start (${resolvedStart}).`,
            },
            secrets
          );
        }

        const hasExplicitRange =
          resolvedStart !== undefined || resolvedEnd !== undefined;

        const rangeSelection = selectDocumentRange(extracted, {
          startUnit: resolvedStart,
          endUnit: resolvedEnd,
          maxChars: searchQuery ? undefined : maxChars,
        });

        const chunks = chunkDocumentUnits(rangeSelection.units, extracted.metadata, {
          maxCharsPerChunk: 2500,
          overlapChars: 200,
        });

        const truncationMeta = {
          totalUnits: rangeSelection.totalUnits,
          ...(rangeSelection.totalPages !== undefined
            ? { totalPages: rangeSelection.totalPages }
            : {}),
          ...(rangeSelection.totalSlides !== undefined
            ? { totalSlides: rangeSelection.totalSlides }
            : {}),
          ...(rangeSelection.totalSheets !== undefined
            ? { totalSheets: rangeSelection.totalSheets }
            : {}),
          ...(rangeSelection.totalSections !== undefined
            ? { totalSections: rangeSelection.totalSections }
            : {}),
        };

        if (searchQuery && searchQuery.trim()) {
          const matches = searchChunks(chunks, searchQuery.trim(), chunksPerPage);
          const matchUnits = matches
            .map((m) => m.unitNumber)
            .filter((n): n is number => typeof n === "number");
          const matchRange =
            matchUnits.length > 0 && rangeSelection.unitType
              ? {
                  start: Math.min(...matchUnits),
                  end: Math.max(...matchUnits),
                  unitType: rangeSelection.unitType,
                }
              : rangeSelection.returnedRange;

          return toolSuccess(
            {
              supported: true,
              kind: "text",
              mode: "search",
              cacheHit,
              searchQuery: searchQuery.trim(),
              metadata: extracted.metadata,
              ...truncationMeta,
              returnedRange: matchRange,
              truncated: rangeSelection.truncated || matches.length < chunks.length,
              totalChunks: chunks.length,
              matches: matches.map((m) => ({
                chunkIndex: m.chunkIndex,
                unitNumber: m.unitNumber,
                unitType: m.unitType,
                unitLabel: m.unitLabel,
                score: m.score,
                text: m.text,
              })),
            },
            secrets
          );
        }

        const paged = paginate(chunks, page, chunksPerPage);
        const returnedUnitNumbers = paged.items
          .map((c) => c.unitNumber)
          .filter((n): n is number => typeof n === "number");
        const effectiveReturnedRange =
          returnedUnitNumbers.length > 0 && rangeSelection.unitType
            ? {
                start: Math.min(...returnedUnitNumbers),
                end: Math.max(...returnedUnitNumbers),
                unitType: rangeSelection.unitType,
              }
            : rangeSelection.returnedRange;

        const isTruncated =
          rangeSelection.truncated ||
          paged.hasNextPage ||
          paged.hasPreviousPage ||
          (effectiveReturnedRange !== null &&
            (effectiveReturnedRange.start > 1 ||
              effectiveReturnedRange.end < rangeSelection.totalUnits));

        return toolSuccess(
          {
            supported: true,
            kind: "text",
            mode: hasExplicitRange ? "range" : "paginated",
            cacheHit,
            metadata: extracted.metadata,
            ...truncationMeta,
            returnedRange: effectiveReturnedRange,
            truncated: isTruncated,
            ...(isTruncated
              ? {
                  truncationReason:
                    rangeSelection.truncationReason ??
                    (paged.hasNextPage || paged.hasPreviousPage
                      ? "pagination"
                      : "range_selection"),
                }
              : {}),
            pagination: {
              page: paged.page,
              perPage: paged.perPage,
              totalChunks: paged.totalItems,
              totalPages: paged.totalPages,
              hasNextPage: paged.hasNextPage,
            },
            chunks: paged.items.map((c) => ({
              chunkIndex: c.chunkIndex,
              unitNumber: c.unitNumber,
              unitType: c.unitType,
              unitLabel: c.unitLabel,
              text: c.text,
            })),
            ...(extracted.note ? { note: extracted.note } : {}),
          },
          secrets
        );
      } catch (err) {
        return toolError(err, secrets);
      }
    }
  );
}
