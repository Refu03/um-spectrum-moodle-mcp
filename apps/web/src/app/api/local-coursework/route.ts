import {
  type CourseworkFileCategory,
  type CourseworkProjectId,
  isValidProjectId,
  listCourseworkFiles,
  listCourseworkProjects,
} from "@moodle-core/coursework/registry.js";
import { NextResponse } from "next/server";

const VALID_CATEGORIES = new Set<CourseworkFileCategory>([
  "interactive-guide",
  "document",
  "spreadsheet",
  "script",
  "asset",
]);

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const projectParam = searchParams.get("projectId") ?? undefined;
  const categoryParam = searchParams.get("category") ?? undefined;
  const courseCode = searchParams.get("courseCode") ?? undefined;
  const query = searchParams.get("q") ?? undefined;

  const projectId: CourseworkProjectId | undefined =
    projectParam && isValidProjectId(projectParam) ? projectParam : undefined;
  const category: CourseworkFileCategory | undefined =
    categoryParam && VALID_CATEGORIES.has(categoryParam as CourseworkFileCategory)
      ? (categoryParam as CourseworkFileCategory)
      : undefined;

  const projects = listCourseworkProjects();
  const files = listCourseworkFiles({
    projectId,
    category,
    courseCode,
    query,
  });

  return NextResponse.json({
    projects,
    totalFiles: files.length,
    files,
  });
}
