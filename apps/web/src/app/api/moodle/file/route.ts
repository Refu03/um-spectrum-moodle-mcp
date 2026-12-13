import crypto from "node:crypto";
import { extractDocumentContent } from "@moodle-core/document-processing/extract.js";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { documentCache, studyEvents } from "@/lib/db/schema";
import { getMoodleService } from "@/lib/moodle-service";

const FileRequestSchema = z.object({
  fileUrl: z.string().url(),
  filename: z.string().optional(),
  courseId: z.number().int().positive().optional(),
  courseName: z.string().optional(),
  sectionName: z.string().optional(),
  moduleName: z.string().optional(),
  forceRefresh: z.boolean().optional(),
});

export async function POST(req: Request) {
  const moodle = getMoodleService();
  if (!moodle.configured) {
    return NextResponse.json({ error: moodle.error }, { status: 400 });
  }

  const body = await req.json().catch(() => null);
  const parsed = FileRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const { fileUrl, filename, courseId, courseName, sectionName, moduleName, forceRefresh } =
    parsed.data;

  const db = getDb();
  const urlHash = crypto.createHash("sha256").update(fileUrl).digest("hex");
  const now = Math.floor(Date.now() / 1000);

  if (!forceRefresh) {
    const cached = db
      .select()
      .from(documentCache)
      .where(eq(documentCache.fileUrlHash, urlHash))
      .get();

    if (cached && now - cached.extractedAt < 3600) {
      db.insert(studyEvents)
        .values({
          eventType: "material_accessed",
          courseId: courseId ?? cached.courseId ?? null,
          topic: cached.filename,
          metadataJson: JSON.stringify({
            filename: cached.filename,
            courseName: courseName ?? cached.courseName,
            sectionName: sectionName ?? cached.sectionName,
            fileUrl,
          }),
          createdAt: now,
        })
        .run();

      return NextResponse.json({
        cached: true,
        supported: true,
        kind: "text",
        metadata: {
          filename: cached.filename,
          mimeType: cached.mimeType,
          courseId: cached.courseId,
          courseName: cached.courseName,
          sectionName: cached.sectionName,
          totalUnits: cached.totalUnits,
          unitType: cached.unitType,
          sourceUrl: cached.fileUrl,
        },
        units: JSON.parse(cached.unitsJson || "[]"),
      });
    }
  }

  try {
    const downloaded = await moodle.client.downloadFile(fileUrl, filename ?? "document");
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

    db.insert(studyEvents)
      .values({
        eventType: "material_accessed",
        courseId: courseId ?? null,
        topic: resolvedName,
        metadataJson: JSON.stringify({
          filename: resolvedName,
          courseName,
          sectionName,
          fileUrl: downloaded.url,
        }),
        createdAt: now,
      })
      .run();

    if (extracted.supported && extracted.kind === "text") {
      const existing = db
        .select()
        .from(documentCache)
        .where(eq(documentCache.fileUrlHash, urlHash))
        .get();

      if (existing) {
        db.update(documentCache)
          .set({
            unitsJson: JSON.stringify(extracted.units),
            totalUnits: extracted.metadata.totalUnits ?? extracted.units.length,
            unitType: extracted.metadata.unitType ?? "section",
            extractedAt: now,
          })
          .where(eq(documentCache.id, existing.id))
          .run();
      } else {
        db.insert(documentCache)
          .values({
            fileUrlHash: urlHash,
            fileUrl: downloaded.url,
            filename: resolvedName,
            courseId: courseId ?? null,
            courseName: courseName ?? null,
            sectionName: sectionName ?? null,
            mimeType: downloaded.contentType,
            totalUnits: extracted.metadata.totalUnits ?? extracted.units.length,
            unitType: extracted.metadata.unitType ?? "section",
            unitsJson: JSON.stringify(extracted.units),
            extractedAt: now,
          })
          .run();
      }
    }

    return NextResponse.json({
      cached: false,
      ...extracted,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to download or extract file" },
      { status: 502 }
    );
  }
}

/**
 * Streams raw file bytes (e.g., PDF or image) safely via server-side SSRF-validated Moodle download.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const fileUrl = searchParams.get("fileUrl");
  const filename = searchParams.get("filename") ?? "document";

  if (!fileUrl) {
    return NextResponse.json({ error: "Missing fileUrl" }, { status: 400 });
  }

  const moodle = getMoodleService();
  if (!moodle.configured) {
    return NextResponse.json({ error: moodle.error }, { status: 400 });
  }

  try {
    const downloaded = await moodle.client.downloadFile(fileUrl, filename);
    return new NextResponse(new Uint8Array(downloaded.buffer), {
      status: 200,
      headers: {
        "Content-Type": downloaded.contentType,
        "Content-Disposition": `inline; filename="${encodeURIComponent(downloaded.filename)}"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to stream file" },
      { status: 502 }
    );
  }
}
