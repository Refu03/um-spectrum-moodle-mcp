import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { chunkDocumentUnits, searchChunks } from "../document-processing/chunk.js";
import { extractDocumentContent } from "../document-processing/extract.js";
import { paginate } from "../utils/pagination.js";
import { type ToolContext, toolError, toolSuccess } from "./helpers.js";

export function registerFileTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "moodle_get_file",
    {
      title: "Download and Extract Moodle File",
      description:
        "Download an accessible Moodle file (PDF, DOCX, PPTX, XLSX, TXT, CSV, HTML, or image) using its Moodle pluginfile URL and extract structured text with page/slide/sheet numbers. Never follows arbitrary external URLs.",
      inputSchema: {
        fileUrl: z
          .string()
          .url()
          .describe("The Moodle file URL (from course contents or assignment attachments)."),
        filename: z.string().optional().describe("Optional expected filename."),
        courseId: z.number().int().positive().optional().describe("Optional source course ID for citation metadata."),
        courseName: z.string().optional().describe("Optional source course name for citation metadata."),
        sectionName: z.string().optional().describe("Optional source section name for citation metadata."),
        moduleName: z.string().optional().describe("Optional source module/lecture name."),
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
      searchQuery,
      page,
      chunksPerPage,
    }) => {
      try {
        const downloaded = await ctx.client.downloadFile(fileUrl, filename ?? "file");
        const resolvedName = filename || downloaded.filename;

        const extracted = await extractDocumentContent(downloaded.buffer, {
          filename: resolvedName,
          mimeType: downloaded.contentType,
          sourceUrl: downloaded.url,
          courseId,
          courseName,
          sectionName,
          moduleName,
        });

        if (!extracted.supported) {
          return toolSuccess({
            supported: false,
            metadata: extracted.metadata,
            message: extracted.note,
          });
        }

        if (extracted.kind === "image" && extracted.imageBase64) {
          return {
            content: [
              {
                type: "text" as const,
                text: JSON.stringify(
                  {
                    supported: true,
                    kind: "image",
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
                mimeType: downloaded.contentType.split(";")[0].trim() || "image/png",
              },
            ],
          };
        }

        const chunks = chunkDocumentUnits(extracted.units, extracted.metadata, {
          maxCharsPerChunk: 2500,
          overlapChars: 200,
        });

        if (searchQuery && searchQuery.trim()) {
          const matches = searchChunks(chunks, searchQuery.trim(), chunksPerPage);
          return toolSuccess({
            supported: true,
            kind: "text",
            mode: "search",
            searchQuery: searchQuery.trim(),
            metadata: extracted.metadata,
            totalChunks: chunks.length,
            matches: matches.map((m) => ({
              chunkIndex: m.chunkIndex,
              unitNumber: m.unitNumber,
              unitType: m.unitType,
              unitLabel: m.unitLabel,
              score: m.score,
              text: m.text,
            })),
          });
        }

        const paged = paginate(chunks, page, chunksPerPage);
        return toolSuccess({
          supported: true,
          kind: "text",
          mode: "paginated",
          metadata: extracted.metadata,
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
        });
      } catch (err) {
        return toolError(err, [ctx.client.config.moodleToken]);
      }
    }
  );
}
