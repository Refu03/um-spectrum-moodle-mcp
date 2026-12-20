import type { LocalFileCache } from "../cache/file-cache.js";
import type { SyncSnapshotStore } from "../cache/sync-snapshot.js";
import {
  type ExtractedDocument,
  extractDocumentContent,
} from "../document-processing/extract.js";
import type { MoodleClient } from "../moodle/client.js";
import type { MoodleDiscovery } from "../moodle/discovery.js";
import { MoodleError } from "../moodle/errors.js";
import type { MoodleCourse } from "../moodle/types.js";
import { redactSecrets } from "../utils/logger.js";

export interface ToolContext {
  client: MoodleClient;
  discovery: MoodleDiscovery;
  fileCache?: LocalFileCache;
  snapshotStore?: SyncSnapshotStore;
}

export interface CachedExtractionResult {
  extracted: ExtractedDocument;
  filename: string;
  contentType: string;
  size: number;
  url: string;
  cacheHit: boolean;
  authUsed?: "token" | "session";
}

/**
 * Downloads and extracts a Moodle file while using LocalFileCache when enabled.
 * Always validates the URL via MoodleClient (SSRF + redirect hop checks).
 */
export async function downloadAndExtractMoodleFile(
  ctx: ToolContext,
  options: {
    fileUrl: string;
    filename?: string;
    courseId?: number;
    courseName?: string;
    sectionName?: string;
    moduleId?: number;
    moduleName?: string;
    timeModified?: number | string | null;
    fileSize?: number | null;
    bypassCache?: boolean;
  }
): Promise<CachedExtractionResult> {
  const cacheKeyInput = {
    fileUrl: options.fileUrl,
    timeModified: options.timeModified,
    fileSize: options.fileSize,
  };

  if (!options.bypassCache && ctx.fileCache?.isEnabled()) {
    const cached = ctx.fileCache.get(cacheKeyInput);
    if (cached) {
      return {
        extracted: {
          ...cached.extracted,
          metadata: {
            ...cached.extracted.metadata,
            courseId: options.courseId ?? cached.extracted.metadata.courseId,
            courseName: options.courseName ?? cached.extracted.metadata.courseName,
            sectionName: options.sectionName ?? cached.extracted.metadata.sectionName,
            moduleId: options.moduleId ?? cached.extracted.metadata.moduleId,
            moduleName: options.moduleName ?? cached.extracted.metadata.moduleName,
          },
        },
        filename: options.filename || cached.filename,
        contentType: cached.contentType,
        size: cached.size,
        url: cached.url,
        cacheHit: true,
      };
    }
  }

  const downloaded = await ctx.client.downloadFile(
    options.fileUrl,
    options.filename ?? "file"
  );
  const resolvedName = options.filename || downloaded.filename;

  const extracted = await extractDocumentContent(downloaded.buffer, {
    filename: resolvedName,
    mimeType: downloaded.contentType,
    sourceUrl: downloaded.url,
    courseId: options.courseId,
    courseName: options.courseName,
    sectionName: options.sectionName,
    moduleId: options.moduleId,
    moduleName: options.moduleName,
  });

  if (ctx.fileCache?.isEnabled()) {
    // Store under the lookup key (so callers passing same hints hit immediately)
    ctx.fileCache.set(cacheKeyInput, {
      filename: resolvedName,
      contentType: downloaded.contentType,
      size: downloaded.size,
      url: downloaded.url,
      extracted,
    });

    // If caller didn't pass timemodified/size, also store under response metadata key when available
    if (
      (options.timeModified === undefined || options.fileSize === undefined) &&
      (downloaded.lastModified || downloaded.etag || downloaded.size > 0)
    ) {
      ctx.fileCache.set(
        {
          fileUrl: options.fileUrl,
          timeModified: options.timeModified ?? downloaded.lastModified,
          fileSize: options.fileSize ?? downloaded.size,
          etag: downloaded.etag,
        },
        {
          filename: resolvedName,
          contentType: downloaded.contentType,
          size: downloaded.size,
          url: downloaded.url,
          extracted,
        }
      );
    }
  }

  return {
    extracted,
    filename: resolvedName,
    contentType: downloaded.contentType,
    size: downloaded.size,
    url: downloaded.url,
    cacheHit: false,
    authUsed: downloaded.authUsed,
  };
}

export function toolSuccess(
  data: unknown,
  knownSecrets: Array<string | undefined | null> = []
) {
  const safeData = redactSecrets(data, knownSecrets);
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(safeData, null, 2),
      },
    ],
  };
}

export function toolError(
  err: unknown,
  knownSecrets: Array<string | undefined | null> = []
) {
  const safeMessage =
    err instanceof Error
      ? String(redactSecrets(err.message, knownSecrets))
      : String(redactSecrets(String(err), knownSecrets));

  const payload =
    err instanceof MoodleError
      ? {
          error: true,
          code: err.code,
          wsfunction: err.wsfunction,
          moodleErrorCode: err.moodleErrorCode,
          httpStatus: err.httpStatus,
          ...(err.hint ? { hint: String(redactSecrets(err.hint, knownSecrets)) } : {}),
          message: safeMessage,
        }
      : {
          error: true,
          code: "INTERNAL_ERROR",
          message: safeMessage,
        };

  return {
    isError: true,
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(payload, null, 2),
      },
    ],
  };
}

/**
 * Fetches enrolled courses for the current authenticated user.
 */
export async function fetchEnrolledCourses(ctx: ToolContext): Promise<MoodleCourse[]> {
  const userId = await ctx.discovery.getUserId();
  const courses = await ctx.client.call<MoodleCourse[]>("core_enrol_get_users_courses", {
    userid: userId,
  });
  return Array.isArray(courses) ? courses : [];
}

/**
 * Builds a map from courseId to course summary metadata.
 */
export function indexCoursesById(courses: MoodleCourse[]): Map<number, MoodleCourse> {
  const map = new Map<number, MoodleCourse>();
  for (const c of courses) {
    map.set(c.id, c);
  }
  return map;
}

/**
 * Safely strips any token query parameter from a Moodle URL before returning it.
 */
export function sanitizeMoodleUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    parsed.searchParams.delete("token");
    parsed.searchParams.delete("wstoken");
    return parsed.toString();
  } catch {
    return url;
  }
}

export function getCourseViewUrl(baseUrl: string, courseId: number): string {
  return `${baseUrl}/course/view.php?id=${courseId}`;
}
