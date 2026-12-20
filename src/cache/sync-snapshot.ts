import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { formatMoodleTimestamp } from "../utils/dates.js";

export interface SnapshotCourse {
  id: number;
  fullname: string;
  shortname: string;
}

export interface SnapshotSection {
  courseId: number;
  sectionId: number;
  sectionNumber: number;
  name: string;
}

export interface SnapshotResourceFile {
  courseId: number;
  courseName: string;
  sectionNumber: number;
  sectionName: string;
  cmid: number;
  moduleName: string;
  modname: string;
  filename: string;
  fileurl: string | null;
  filesize: number;
  timemodified: number;
}

export interface SnapshotModule {
  courseId: number;
  courseName: string;
  sectionNumber: number;
  sectionName: string;
  cmid: number;
  name: string;
  modname: string;
  url: string | null;
}

export interface SnapshotAssignment {
  assignmentId: number;
  cmid: number;
  courseId: number;
  courseName: string;
  name: string;
  duedate: number;
  cutoffdate: number;
  timemodified: number;
}

export interface SnapshotQuiz {
  quizId: number;
  cmid: number;
  courseId: number;
  courseName: string;
  name: string;
  timeopen: number;
  timeclose: number;
}

export interface SnapshotForumPost {
  discussionId: number;
  forumId: number;
  forumName: string;
  courseId: number;
  courseName: string;
  subject: string;
  author: string | null;
  created: number;
  timemodified: number;
  numReplies: number;
  url: string | null;
}

export interface MoodleSyncSnapshot {
  schemaVersion: 1;
  siteUrl: string;
  userId: number;
  capturedAt: string;
  capturedAtUnix: number;
  courses: Record<string, SnapshotCourse>;
  sections: Record<string, SnapshotSection>;
  files: Record<string, SnapshotResourceFile>;
  modules: Record<string, SnapshotModule>;
  assignments: Record<string, SnapshotAssignment>;
  quizzes: Record<string, SnapshotQuiz>;
  announcements: Record<string, SnapshotForumPost>;
}

export interface SyncDiffResult {
  isFirstSync: boolean;
  hasChanges: boolean;
  previousSyncAt: string | null;
  currentSyncAt: string;
  timezone: string;
  summary: {
    newFilesCount: number;
    updatedFilesCount: number;
    newModulesCount: number;
    updatedDeadlinesCount: number;
    newForumPostsCount: number;
  };
  newFiles: Array<{
    courseId: number;
    courseName: string;
    sectionNumber: number;
    sectionName: string;
    cmid: number;
    moduleName: string;
    filename: string;
    filesize: number;
    fileurl: string | null;
    timeModified: ReturnType<typeof formatMoodleTimestamp>;
  }>;
  updatedFiles: Array<{
    courseId: number;
    courseName: string;
    sectionNumber: number;
    sectionName: string;
    cmid: number;
    moduleName: string;
    filename: string;
    fileurl: string | null;
    previousFileSize: number;
    newFileSize: number;
    previousTimeModified: ReturnType<typeof formatMoodleTimestamp>;
    newTimeModified: ReturnType<typeof formatMoodleTimestamp>;
  }>;
  newModules: Array<{
    courseId: number;
    courseName: string;
    sectionNumber: number;
    sectionName: string;
    cmid: number;
    name: string;
    modname: string;
    url: string | null;
  }>;
  updatedDeadlines: Array<{
    kind: "assignment" | "quiz";
    changeType: "added" | "deadline_updated" | "modified";
    id: number;
    cmid: number;
    courseId: number;
    courseName: string;
    name: string;
    previousDueDate: ReturnType<typeof formatMoodleTimestamp>;
    newDueDate: ReturnType<typeof formatMoodleTimestamp>;
    previousCutOffDate?: ReturnType<typeof formatMoodleTimestamp>;
    newCutOffDate?: ReturnType<typeof formatMoodleTimestamp>;
  }>;
  newForumPosts: Array<{
    changeType: "new_discussion" | "updated_or_new_replies";
    discussionId: number;
    forumId: number;
    forumName: string;
    courseId: number;
    courseName: string;
    subject: string;
    author: string | null;
    created: ReturnType<typeof formatMoodleTimestamp>;
    modified: ReturnType<typeof formatMoodleTimestamp>;
    previousReplies: number | null;
    newReplies: number;
    url: string | null;
  }>;
}

export function createEmptySnapshot(
  siteUrl: string,
  userId: number,
  nowMs = Date.now()
): MoodleSyncSnapshot {
  return {
    schemaVersion: 1,
    siteUrl,
    userId,
    capturedAt: new Date(nowMs).toISOString(),
    capturedAtUnix: Math.floor(nowMs / 1000),
    courses: {},
    sections: {},
    files: {},
    modules: {},
    assignments: {},
    quizzes: {},
    announcements: {},
  };
}

/**
 * Computes incremental differences between a previous snapshot and the current Moodle state.
 * Only reports newly uploaded/updated files, added/updated deadlines, new modules,
 * and new/updated forum announcements & posts.
 */
export function diffSyncSnapshots(
  previous: MoodleSyncSnapshot | null,
  current: MoodleSyncSnapshot,
  timezone = "UTC",
  courseIdFilter?: number
): SyncDiffResult {
  if (!previous) {
    return {
      isFirstSync: true,
      hasChanges: false,
      previousSyncAt: null,
      currentSyncAt: current.capturedAt,
      timezone,
      summary: {
        newFilesCount: 0,
        updatedFilesCount: 0,
        newModulesCount: 0,
        updatedDeadlinesCount: 0,
        newForumPostsCount: 0,
      },
      newFiles: [],
      updatedFiles: [],
      newModules: [],
      updatedDeadlines: [],
      newForumPosts: [],
    };
  }

  const matchesCourse = (cid: number): boolean =>
    courseIdFilter === undefined || cid === courseIdFilter;

  const newFiles: SyncDiffResult["newFiles"] = [];
  const updatedFiles: SyncDiffResult["updatedFiles"] = [];

  for (const [key, file] of Object.entries(current.files)) {
    if (!matchesCourse(file.courseId)) continue;
    const prev = previous.files[key];
    if (!prev) {
      newFiles.push({
        courseId: file.courseId,
        courseName: file.courseName,
        sectionNumber: file.sectionNumber,
        sectionName: file.sectionName,
        cmid: file.cmid,
        moduleName: file.moduleName,
        filename: file.filename,
        filesize: file.filesize,
        fileurl: file.fileurl,
        timeModified: formatMoodleTimestamp(file.timemodified, timezone),
      });
    } else if (
      (file.timemodified > 0 && file.timemodified !== prev.timemodified) ||
      file.filesize !== prev.filesize
    ) {
      updatedFiles.push({
        courseId: file.courseId,
        courseName: file.courseName,
        sectionNumber: file.sectionNumber,
        sectionName: file.sectionName,
        cmid: file.cmid,
        moduleName: file.moduleName,
        filename: file.filename,
        fileurl: file.fileurl,
        previousFileSize: prev.filesize,
        newFileSize: file.filesize,
        previousTimeModified: formatMoodleTimestamp(prev.timemodified, timezone),
        newTimeModified: formatMoodleTimestamp(file.timemodified, timezone),
      });
    }
  }

  const newModules: SyncDiffResult["newModules"] = [];
  for (const [key, mod] of Object.entries(current.modules)) {
    if (!matchesCourse(mod.courseId)) continue;
    if (!previous.modules[key]) {
      newModules.push({
        courseId: mod.courseId,
        courseName: mod.courseName,
        sectionNumber: mod.sectionNumber,
        sectionName: mod.sectionName,
        cmid: mod.cmid,
        name: mod.name,
        modname: mod.modname,
        url: mod.url,
      });
    }
  }

  const updatedDeadlines: SyncDiffResult["updatedDeadlines"] = [];
  for (const [key, assign] of Object.entries(current.assignments)) {
    if (!matchesCourse(assign.courseId)) continue;
    const prev = previous.assignments[key];
    if (!prev) {
      updatedDeadlines.push({
        kind: "assignment",
        changeType: "added",
        id: assign.assignmentId,
        cmid: assign.cmid,
        courseId: assign.courseId,
        courseName: assign.courseName,
        name: assign.name,
        previousDueDate: null,
        newDueDate: formatMoodleTimestamp(assign.duedate, timezone),
        newCutOffDate: formatMoodleTimestamp(assign.cutoffdate, timezone),
      });
    } else if (
      assign.duedate !== prev.duedate ||
      assign.cutoffdate !== prev.cutoffdate
    ) {
      updatedDeadlines.push({
        kind: "assignment",
        changeType: "deadline_updated",
        id: assign.assignmentId,
        cmid: assign.cmid,
        courseId: assign.courseId,
        courseName: assign.courseName,
        name: assign.name,
        previousDueDate: formatMoodleTimestamp(prev.duedate, timezone),
        newDueDate: formatMoodleTimestamp(assign.duedate, timezone),
        previousCutOffDate: formatMoodleTimestamp(prev.cutoffdate, timezone),
        newCutOffDate: formatMoodleTimestamp(assign.cutoffdate, timezone),
      });
    } else if (assign.timemodified > 0 && assign.timemodified !== prev.timemodified) {
      updatedDeadlines.push({
        kind: "assignment",
        changeType: "modified",
        id: assign.assignmentId,
        cmid: assign.cmid,
        courseId: assign.courseId,
        courseName: assign.courseName,
        name: assign.name,
        previousDueDate: formatMoodleTimestamp(prev.duedate, timezone),
        newDueDate: formatMoodleTimestamp(assign.duedate, timezone),
      });
    }
  }

  for (const [key, quiz] of Object.entries(current.quizzes)) {
    if (!matchesCourse(quiz.courseId)) continue;
    const prev = previous.quizzes[key];
    if (!prev) {
      updatedDeadlines.push({
        kind: "quiz",
        changeType: "added",
        id: quiz.quizId,
        cmid: quiz.cmid,
        courseId: quiz.courseId,
        courseName: quiz.courseName,
        name: quiz.name,
        previousDueDate: null,
        newDueDate: formatMoodleTimestamp(quiz.timeclose || quiz.timeopen, timezone),
      });
    } else if (quiz.timeclose !== prev.timeclose || quiz.timeopen !== prev.timeopen) {
      updatedDeadlines.push({
        kind: "quiz",
        changeType: "deadline_updated",
        id: quiz.quizId,
        cmid: quiz.cmid,
        courseId: quiz.courseId,
        courseName: quiz.courseName,
        name: quiz.name,
        previousDueDate: formatMoodleTimestamp(prev.timeclose || prev.timeopen, timezone),
        newDueDate: formatMoodleTimestamp(quiz.timeclose || quiz.timeopen, timezone),
      });
    }
  }

  const newForumPosts: SyncDiffResult["newForumPosts"] = [];
  for (const [key, post] of Object.entries(current.announcements)) {
    if (!matchesCourse(post.courseId)) continue;
    const prev = previous.announcements[key];
    if (!prev) {
      newForumPosts.push({
        changeType: "new_discussion",
        discussionId: post.discussionId,
        forumId: post.forumId,
        forumName: post.forumName,
        courseId: post.courseId,
        courseName: post.courseName,
        subject: post.subject,
        author: post.author,
        created: formatMoodleTimestamp(post.created, timezone),
        modified: formatMoodleTimestamp(post.timemodified, timezone),
        previousReplies: null,
        newReplies: post.numReplies,
        url: post.url,
      });
    } else if (
      post.timemodified > prev.timemodified ||
      post.numReplies > prev.numReplies
    ) {
      newForumPosts.push({
        changeType: "updated_or_new_replies",
        discussionId: post.discussionId,
        forumId: post.forumId,
        forumName: post.forumName,
        courseId: post.courseId,
        courseName: post.courseName,
        subject: post.subject,
        author: post.author,
        created: formatMoodleTimestamp(post.created, timezone),
        modified: formatMoodleTimestamp(post.timemodified, timezone),
        previousReplies: prev.numReplies,
        newReplies: post.numReplies,
        url: post.url,
      });
    }
  }

  const summary = {
    newFilesCount: newFiles.length,
    updatedFilesCount: updatedFiles.length,
    newModulesCount: newModules.length,
    updatedDeadlinesCount: updatedDeadlines.length,
    newForumPostsCount: newForumPosts.length,
  };

  const hasChanges =
    summary.newFilesCount > 0 ||
    summary.updatedFilesCount > 0 ||
    summary.newModulesCount > 0 ||
    summary.updatedDeadlinesCount > 0 ||
    summary.newForumPostsCount > 0;

  return {
    isFirstSync: false,
    hasChanges,
    previousSyncAt: previous.capturedAt,
    currentSyncAt: current.capturedAt,
    timezone,
    summary,
    newFiles,
    updatedFiles,
    newModules,
    updatedDeadlines,
    newForumPosts,
  };
}

/**
 * Persists lightweight Moodle sync snapshots locally inside `<cacheDir>/snapshots/`.
 */
export class SyncSnapshotStore {
  private readonly snapshotsDir: string;

  constructor(cacheDir: string) {
    this.snapshotsDir = path.resolve(cacheDir, "snapshots");
  }

  private getSnapshotPath(siteUrl: string, userId: number, scopeKey = "default"): string {
    const hash = createHash("sha256")
      .update(`${siteUrl.toLowerCase()}|${userId}|${scopeKey}`)
      .digest("hex")
      .slice(0, 24);
    return path.join(this.snapshotsDir, `snapshot-${hash}.json`);
  }

  public load(siteUrl: string, userId: number, scopeKey = "default"): MoodleSyncSnapshot | null {
    try {
      const filePath = this.getSnapshotPath(siteUrl, userId, scopeKey);
      if (!fs.existsSync(filePath)) return null;
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw) as MoodleSyncSnapshot;
      if (parsed && parsed.schemaVersion === 1) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }

  public save(snapshot: MoodleSyncSnapshot, scopeKey = "default"): boolean {
    try {
      fs.mkdirSync(this.snapshotsDir, { recursive: true });
      const filePath = this.getSnapshotPath(snapshot.siteUrl, snapshot.userId, scopeKey);
      fs.writeFileSync(filePath, JSON.stringify(snapshot, null, 2), "utf8");
      return true;
    } catch {
      return false;
    }
  }
}
