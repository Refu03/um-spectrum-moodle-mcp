import fs from "node:fs";
import { resolveCourseworkFile } from "@moodle-core/coursework/registry.js";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  context: { params: Promise<{ projectId: string; filename: string }> }
) {
  const { projectId, filename } = await context.params;
  const decodedProject = decodeURIComponent(projectId);
  const decodedFilename = decodeURIComponent(filename);

  const resolved = resolveCourseworkFile(`${decodedProject}/${decodedFilename}`);
  if (!resolved) {
    return NextResponse.json({ error: "File not found" }, { status: 404 });
  }

  const { searchParams } = new URL(req.url);
  const forceDownload = searchParams.get("download") === "1";

  const buffer = fs.readFileSync(resolved.absolutePath);
  const disposition = forceDownload
    ? `attachment; filename="${encodeURIComponent(resolved.item.filename)}"`
    : `inline; filename="${encodeURIComponent(resolved.item.filename)}"`;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": resolved.item.mimeType,
      "Content-Disposition": disposition,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=300",
    },
  });
}
