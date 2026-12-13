import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  listCourseworkFiles,
  listCourseworkProjects,
  readAndExtractCourseworkFile,
  resolveCourseworkFile,
} from "../src/coursework/registry.js";

const hasLocalCoursework = fs.existsSync(path.resolve("coursework", "study-guides"));

describe("Merged Local Coursework Registry", () => {
  it("lists configured coursework project slots", () => {
    const projects = listCourseworkProjects();
    expect(projects.map((p) => p.id)).toEqual([
      "study-guides",
      "stats-assignment",
      "talent-proposal",
    ]);
  });

  it.skipIf(!hasLocalCoursework)(
    "lists all 3 merged projects with non-empty file inventories when local coursework exists",
    () => {
      const projects = listCourseworkProjects();
      const studyGuides = projects.find((p) => p.id === "study-guides")!;
      const statsAssign = projects.find((p) => p.id === "stats-assignment")!;
      const talentProp = projects.find((p) => p.id === "talent-proposal")!;

      expect(studyGuides.interactiveCount).toBeGreaterThan(0);
      expect(studyGuides.fileCount).toBeGreaterThan(0);
      expect(statsAssign.fileCount).toBeGreaterThan(0);
      expect(talentProp.fileCount).toBeGreaterThan(0);
    }
  );

  it("blocks path traversal and unknown project IDs", () => {
    expect(resolveCourseworkFile("../package.json")).toBeNull();
    expect(resolveCourseworkFile("study-guides/../.env")).toBeNull();
    expect(resolveCourseworkFile("study-guides/../../README.md")).toBeNull();
    expect(resolveCourseworkFile("unknown-project/index.html")).toBeNull();
    expect(resolveCourseworkFile("study-guides/nonexistent.html")).toBeNull();
  });

  it.skipIf(!hasLocalCoursework)("filters files by courseCode and query", () => {
    const files = listCourseworkFiles({});
    expect(files.length).toBeGreaterThan(0);
    const filtered = listCourseworkFiles({ query: files[0].filename.slice(0, 4) });
    expect(filtered.length).toBeGreaterThan(0);
  });

  it.skipIf(!hasLocalCoursework)("extracts supported local deliverables when present", async () => {
    const files = listCourseworkFiles({});
    const firstSupported = files.find((f) => /\.(pdf|docx|xlsx|txt|md)$/i.test(f.filename));
    if (!firstSupported) return;
    const res = await readAndExtractCourseworkFile(`${firstSupported.projectId}/${firstSupported.relativePath}`);
    expect(res).not.toBeNull();
    expect(res!.extracted.supported).toBe(true);
  });
});
