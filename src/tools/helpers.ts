import type { MoodleClient } from "../moodle/client.js";
import type { MoodleDiscovery } from "../moodle/discovery.js";
import { MoodleError } from "../moodle/errors.js";
import type { MoodleCourse } from "../moodle/types.js";
import { redactSecrets } from "../utils/logger.js";

export interface ToolContext {
  client: MoodleClient;
  discovery: MoodleDiscovery;
}

export function toolSuccess(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

export function toolError(err: unknown, knownSecrets: string[] = []) {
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
