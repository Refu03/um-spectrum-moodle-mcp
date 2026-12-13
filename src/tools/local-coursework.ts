import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  COURSEWORK_PROJECTS,
  listCourseworkFiles,
  listCourseworkProjects,
  readAndExtractCourseworkFile,
} from "../coursework/registry.js";
import { chunkDocumentUnits, searchChunks } from "../document-processing/chunk.js";
import { paginate } from "../utils/pagination.js";
import { toolError, toolSuccess } from "./helpers.js";

const ProjectIdEnum = z.enum(["study-guides", "stats-assignment", "talent-proposal"]);
const CategoryEnum = z.enum([
  "interactive-guide",
  "document",
  "spreadsheet",
  "script",
  "asset",
]);

export function registerLocalCourseworkTools(server: McpServer): void {
  server.registerTool(
    "local_list_coursework",
    {
      title: "List Local Coursework & Study Guides",
      description:
        "List merged local coursework projects and files in this workspace: interactive Calculus I (SIM1002) and Statistics (SIX1004/SIX1016) study guides & tutorial PDFs, SIX1016 Group 70 Set J statistics assignment files, and GKP1002 Talent Development project proposal files.",
      inputSchema: {
        projectId: ProjectIdEnum.optional().describe(
          "Filter by merged project: 'study-guides', 'stats-assignment', or 'talent-proposal'."
        ),
        category: CategoryEnum.optional().describe(
          "Filter by file category: 'interactive-guide', 'document', 'spreadsheet', 'script', or 'asset'."
        ),
        courseCode: z
          .string()
          .optional()
          .describe("Filter by course code, e.g. 'SIM1002', 'SIX1016', or 'GKP1002'."),
        query: z
          .string()
          .optional()
          .describe("Optional case-insensitive substring filter on filename, title, or course."),
      },
    },
    async ({ projectId, category, courseCode, query }) => {
      try {
        const projects = listCourseworkProjects();
        const files = listCourseworkFiles({ projectId, category, courseCode, query });
        return toolSuccess({
          totalProjects: COURSEWORK_PROJECTS.length,
          projects,
          totalFiles: files.length,
          files,
        });
      } catch (err) {
        return toolError(err);
      }
    }
  );

  server.registerTool(
    "local_read_coursework_file",
    {
      title: "Read and Extract Local Coursework File",
      description:
        "Read and extract structured text (pages, Excel sheets, DOCX content, Markdown, HTML, or Python scripts) from a local merged coursework file using its relativePath (e.g. 'stats-assignment/Q4d_simple.xlsx', 'talent-proposal/GKP1002_PROJECT_PROPOSAL_AREF_FAROURKE.docx', or 'study-guides/SIM1002 Calculus I-Tutorial 1.pdf').",
      inputSchema: {
        relativePath: z
          .string()
          .min(3)
          .describe(
            "Relative coursework path in '<projectId>/<filename>' format, as returned by local_list_coursework."
          ),
        searchQuery: z
          .string()
          .optional()
          .describe("Optional keyword query to filter extracted chunks."),
        page: z
          .number()
          .int()
          .min(1)
          .default(1)
          .describe("1-based chunk page number for paginated reading."),
        chunksPerPage: z
          .number()
          .int()
          .min(1)
          .max(30)
          .default(10)
          .describe("Number of extracted chunks per page."),
      },
    },
    async ({ relativePath, searchQuery, page, chunksPerPage }) => {
      try {
        const result = await readAndExtractCourseworkFile(relativePath);
        if (!result) {
          return toolError(
            new Error(
              `Coursework file not found or invalid path: '${relativePath}'. Call local_list_coursework to see valid relativePath values.`
            )
          );
        }

        const { item, extracted } = result;
        if (!extracted.supported) {
          return toolSuccess({
            supported: false,
            item,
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
                    item,
                    note: extracted.note,
                  },
                  null,
                  2
                ),
              },
              {
                type: "image" as const,
                data: extracted.imageBase64,
                mimeType: item.mimeType,
              },
            ],
          };
        }

        const allChunks = chunkDocumentUnits(extracted.units, extracted.metadata);
        const filteredChunks = searchQuery
          ? searchChunks(allChunks, searchQuery)
          : allChunks;
        const paged = paginate(filteredChunks, page, chunksPerPage);

        return toolSuccess({
          supported: true,
          kind: "text",
          item,
          metadata: extracted.metadata,
          totalChunks: filteredChunks.length,
          page: paged.page,
          totalPages: paged.totalPages,
          hasNextPage: paged.hasNextPage,
          chunks: paged.items,
        });
      } catch (err) {
        return toolError(err);
      }
    }
  );
}
