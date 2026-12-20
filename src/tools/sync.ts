import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import {
  createEmptySnapshot,
  diffSyncSnapshots,
  type MoodleSyncSnapshot,
  type SyncDiffResult,
} from "../cache/sync-snapshot.js";
import {
  type StructuredWarning,
  toStructuredWarning,
} from "../moodle/errors.js";
import type {
  MoodleAssignmentsResponse,
  MoodleCourseSection,
  MoodleForum,
  MoodleForumDiscussionsResponse,
  MoodleQuizzesResponse,
} from "../moodle/types.js";
import {
  fetchEnrolledCourses,
  indexCoursesById,
  sanitizeMoodleUrl,
  type ToolContext,
  toolError,
  toolSuccess,
} from "./helpers.js";

export interface SyncChangesOptions {
  courseId?: number;
  saveSnapshot?: boolean;
  includeCourseContents?: boolean;
  includeAssignments?: boolean;
  includeQuizzes?: boolean;
  includeAnnouncements?: boolean;
  snapshotScope?: string;
}

export interface SyncChangesOutput {
  diff: SyncDiffResult;
  snapshotSaved: boolean;
  snapshotCounts: {
    courses: number;
    sections: number;
    files: number;
    modules: number;
    assignments: number;
    quizzes: number;
    announcements: number;
  };
  warnings: StructuredWarning[];
}

function preserveCourseItems<T extends { courseId: number }>(
  previousMap: Record<string, T> | undefined,
  targetMap: Record<string, T>,
  courseId: number
): void {
  if (!previousMap) return;
  for (const [key, item] of Object.entries(previousMap)) {
    if (item.courseId === courseId) {
      targetMap[key] = item;
    }
  }
}

/**
 * Collects current read-only Moodle state (courses, sections, files/modules,
 * assignments/deadlines, quizzes, and announcements/forum posts), compares it
 * against the stored local snapshot, and optionally updates the snapshot.
 */
export async function collectAndDiffMoodleChanges(
  ctx: ToolContext,
  options: SyncChangesOptions = {}
): Promise<SyncChangesOutput> {
  const tz = ctx.client.config.defaultTimezone;
  const secrets = ctx.client.getKnownSecrets();
  const warnings: StructuredWarning[] = [];

  const siteInfo = await ctx.discovery.getSiteInfo();
  const userId = siteInfo.userid;
  const siteUrl = ctx.client.config.moodleBaseUrl;
  const scopeKey =
    options.snapshotScope ??
    (options.courseId !== undefined ? `course-${options.courseId}` : "all");

  const previous = ctx.snapshotStore
    ? ctx.snapshotStore.load(siteUrl, userId, scopeKey)
    : null;

  const current: MoodleSyncSnapshot = createEmptySnapshot(siteUrl, userId);

  const courses = await fetchEnrolledCourses(ctx);
  const courseMap = indexCoursesById(courses);
  const targetCourses =
    options.courseId !== undefined
      ? courses.filter((c) => c.id === options.courseId)
      : courses;

  for (const c of targetCourses) {
    current.courses[String(c.id)] = {
      id: c.id,
      fullname: c.fullname,
      shortname: c.shortname,
    };
  }

  // 1. Course sections, modules, and uploaded files
  if (options.includeCourseContents !== false) {
    for (const course of targetCourses) {
      try {
        const sections = await ctx.client.call<MoodleCourseSection[]>(
          "core_course_get_contents",
          { courseid: course.id }
        );
        for (const sec of Array.isArray(sections) ? sections : []) {
          current.sections[`${course.id}:${sec.id}`] = {
            courseId: course.id,
            sectionId: sec.id,
            sectionNumber: sec.section,
            name: sec.name,
          };

          for (const mod of sec.modules ?? []) {
            current.modules[`${course.id}:${mod.id}`] = {
              courseId: course.id,
              courseName: course.fullname,
              sectionNumber: sec.section,
              sectionName: sec.name,
              cmid: mod.id,
              name: mod.name,
              modname: mod.modname,
              url: sanitizeMoodleUrl(mod.url) ?? null,
            };

            for (const file of mod.contents ?? []) {
              if (!file.filename) continue;
              const fileKey = `${course.id}:${mod.id}:${file.filepath || "/"}${file.filename}`;
              current.files[fileKey] = {
                courseId: course.id,
                courseName: course.fullname,
                sectionNumber: sec.section,
                sectionName: sec.name,
                cmid: mod.id,
                moduleName: mod.name,
                modname: mod.modname,
                filename: file.filename,
                fileurl: sanitizeMoodleUrl(file.fileurl) ?? null,
                filesize: file.filesize ?? 0,
                timemodified: file.timemodified ?? 0,
              };
            }
          }
        }
      } catch (err) {
        warnings.push(
          toStructuredWarning(
            err,
            {
              scope: "course_contents",
              itemId: course.id,
              itemName: course.fullname,
            },
            secrets
          )
        );
        // Preserve previous course snapshot items so transient/permission failures
        // do not cause spurious diffs on the next sync.
        preserveCourseItems(previous?.sections, current.sections, course.id);
        preserveCourseItems(previous?.modules, current.modules, course.id);
        preserveCourseItems(previous?.files, current.files, course.id);
      }
    }
  }

  // 2. Assignments & deadlines
  if (options.includeAssignments !== false) {
    try {
      const assignRes = await ctx.client.call<MoodleAssignmentsResponse>(
        "mod_assign_get_assignments",
        options.courseId !== undefined ? { courseids: [options.courseId] } : {}
      );
      for (const c of assignRes.courses ?? []) {
        for (const a of c.assignments ?? []) {
          current.assignments[String(a.id)] = {
            assignmentId: a.id,
            cmid: a.cmid,
            courseId: a.course,
            courseName: c.fullname || courseMap.get(a.course)?.fullname || `Course ${a.course}`,
            name: a.name,
            duedate: a.duedate ?? 0,
            cutoffdate: a.cutoffdate ?? 0,
            timemodified: a.timemodified ?? 0,
          };
        }
      }
      for (const w of assignRes.warnings ?? []) {
        warnings.push({
          scope: "assignments",
          itemId: w.itemid,
          code: "MOODLE_WARNING",
          moodleErrorCode: w.warningcode,
          message: w.message,
        });
      }
    } catch (err) {
      warnings.push(
        toStructuredWarning(err, { scope: "assignments" }, secrets)
      );
      if (previous?.assignments) {
        Object.assign(current.assignments, previous.assignments);
      }
    }
  }

  // 3. Quizzes & exam windows
  if (options.includeQuizzes !== false) {
    try {
      const quizRes = await ctx.client.call<MoodleQuizzesResponse>(
        "mod_quiz_get_quizzes_by_courses",
        options.courseId !== undefined ? { courseids: [options.courseId] } : {}
      );
      for (const q of quizRes.quizzes ?? []) {
        current.quizzes[String(q.id)] = {
          quizId: q.id,
          cmid: q.coursemodule,
          courseId: q.course,
          courseName: courseMap.get(q.course)?.fullname ?? `Course ${q.course}`,
          name: q.name,
          timeopen: q.timeopen ?? 0,
          timeclose: q.timeclose ?? 0,
        };
      }
      for (const w of quizRes.warnings ?? []) {
        warnings.push({
          scope: "quizzes",
          itemId: w.itemid,
          code: "MOODLE_WARNING",
          moodleErrorCode: w.warningcode,
          message: w.message,
        });
      }
    } catch (err) {
      warnings.push(toStructuredWarning(err, { scope: "quizzes" }, secrets));
      if (previous?.quizzes) {
        Object.assign(current.quizzes, previous.quizzes);
      }
    }
  }

  // 4. Forums & announcements
  if (options.includeAnnouncements !== false) {
    try {
      const forums = await ctx.client.call<MoodleForum[]>(
        "mod_forum_get_forums_by_courses",
        options.courseId !== undefined ? { courseids: [options.courseId] } : {}
      );
      const targetForums = (Array.isArray(forums) ? forums : []).filter(
        (f) => f.type === "news" || f.name.toLowerCase().includes("announcement")
      );

      for (const forum of targetForums) {
        try {
          const discRes = await ctx.client.call<MoodleForumDiscussionsResponse>(
            "mod_forum_get_forum_discussions",
            {
              forumid: forum.id,
              page: 0,
              perpage: 20,
            }
          );
          for (const d of discRes.discussions ?? []) {
            const discId = d.discussion || d.id;
            current.announcements[String(discId)] = {
              discussionId: discId,
              forumId: forum.id,
              forumName: forum.name,
              courseId: forum.course,
              courseName: courseMap.get(forum.course)?.fullname ?? `Course ${forum.course}`,
              subject: d.subject || d.name,
              author: d.userfullname ?? null,
              created: d.created ?? 0,
              timemodified: d.timemodified || d.modified || d.created || 0,
              numReplies: d.numreplies ?? 0,
              url: `${siteUrl}/mod/forum/discuss.php?d=${discId}`,
            };
          }
        } catch (err) {
          warnings.push(
            toStructuredWarning(
              err,
              {
                scope: "forum_discussions",
                itemId: forum.id,
                itemName: `${courseMap.get(forum.course)?.shortname ?? `Course ${forum.course}`} / ${forum.name}`,
              },
              secrets
            )
          );
          if (previous?.announcements) {
            for (const [k, item] of Object.entries(previous.announcements)) {
              if (item.forumId === forum.id) {
                current.announcements[k] = item;
              }
            }
          }
        }
      }
    } catch (err) {
      warnings.push(toStructuredWarning(err, { scope: "forums" }, secrets));
      if (previous?.announcements) {
        Object.assign(current.announcements, previous.announcements);
      }
    }
  }

  const diff = diffSyncSnapshots(previous, current, tz, options.courseId);

  let snapshotSaved = false;
  if (options.saveSnapshot !== false && ctx.snapshotStore) {
    snapshotSaved = ctx.snapshotStore.save(current, scopeKey);
  }

  return {
    diff,
    snapshotSaved,
    snapshotCounts: {
      courses: Object.keys(current.courses).length,
      sections: Object.keys(current.sections).length,
      files: Object.keys(current.files).length,
      modules: Object.keys(current.modules).length,
      assignments: Object.keys(current.assignments).length,
      quizzes: Object.keys(current.quizzes).length,
      announcements: Object.keys(current.announcements).length,
    },
    warnings,
  };
}

export function registerSyncTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "moodle_get_changes_since_last_sync",
    {
      title: "Get Moodle Changes Since Last Sync",
      description:
        "Compare current Moodle course sections, uploaded files, assignments/quiz deadlines, and announcements against a lightweight local snapshot to report ONLY newly uploaded or updated files, updated deadlines, and new forum posts since the previous run.",
      inputSchema: {
        courseId: z
          .number()
          .int()
          .positive()
          .optional()
          .describe("Optional Moodle course ID to check changes for a single course."),
        saveSnapshot: z
          .boolean()
          .default(true)
          .describe(
            "When true (default), updates the local snapshot after computing the diff. Set false to preview changes without advancing the baseline."
          ),
        includeCourseContents: z
          .boolean()
          .default(true)
          .describe("Check course sections, modules, and uploaded files."),
        includeAssignments: z
          .boolean()
          .default(true)
          .describe("Check assignments and due/cutoff deadline changes."),
        includeQuizzes: z
          .boolean()
          .default(true)
          .describe("Check quiz open/close window changes."),
        includeAnnouncements: z
          .boolean()
          .default(true)
          .describe("Check announcement forum discussions and new replies."),
      },
    },
    async ({
      courseId,
      saveSnapshot,
      includeCourseContents,
      includeAssignments,
      includeQuizzes,
      includeAnnouncements,
    }) => {
      const secrets = ctx.client.getKnownSecrets();
      try {
        const result = await collectAndDiffMoodleChanges(ctx, {
          courseId,
          saveSnapshot,
          includeCourseContents,
          includeAssignments,
          includeQuizzes,
          includeAnnouncements,
        });

        return toolSuccess(
          {
            courseId: courseId ?? null,
            snapshotSaved: result.snapshotSaved,
            snapshotCounts: result.snapshotCounts,
            ...result.diff,
            ...(result.diff.isFirstSync
              ? {
                  note: "Baseline snapshot captured. Run moodle_get_changes_since_last_sync again later to see only newly uploaded files, updated deadlines, and new forum posts.",
                }
              : {}),
            ...(result.warnings.length > 0 ? { warnings: result.warnings } : {}),
          },
          secrets
        );
      } catch (err) {
        return toolError(err, secrets);
      }
    }
  );
}
