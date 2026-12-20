import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { type StructuredWarning, toStructuredWarning } from "../moodle/errors.js";
import type {
  MoodleForum,
  MoodleForumDiscussionsResponse,
  MoodleForumPostsResponse,
} from "../moodle/types.js";
import { htmlToPlainText } from "../moodle/validators.js";
import { formatMoodleTimestamp } from "../utils/dates.js";
import {
  fetchEnrolledCourses,
  indexCoursesById,
  type ToolContext,
  toolError,
  toolSuccess,
} from "./helpers.js";

export function registerForumTools(server: McpServer, ctx: ToolContext): void {
  server.registerTool(
    "moodle_get_forums",
    {
      title: "Get Course Forums",
      description:
        "Retrieve accessible forums across enrolled courses or for a specific course.",
      inputSchema: {
        courseId: z.number().int().positive().optional().describe("Optional course ID filter."),
      },
    },
    async ({ courseId }) => {
      try {
        const courses = await fetchEnrolledCourses(ctx);
        const courseMap = indexCoursesById(courses);
        const forums = await ctx.client.call<MoodleForum[]>(
          "mod_forum_get_forums_by_courses",
          courseId !== undefined ? { courseids: [courseId] } : {}
        );

        const normalized = (Array.isArray(forums) ? forums : []).map((f) => ({
          forumId: f.id,
          cmid: f.cmid,
          courseId: f.course,
          courseName: courseMap.get(f.course)?.fullname ?? `Course ${f.course}`,
          name: f.name,
          type: f.type,
          intro: htmlToPlainText(f.intro),
          numDiscussions: f.numdiscussions ?? null,
          url: `${ctx.client.config.moodleBaseUrl}/mod/forum/view.php?id=${f.cmid}`,
        }));

        return toolSuccess(
          {
            totalForums: normalized.length,
            forums: normalized,
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_announcements",
    {
      title: "Get Course Announcements",
      description:
        "Retrieve recent announcements from Moodle's Announcements (news) forums across enrolled courses or for a specific course.",
      inputSchema: {
        courseId: z.number().int().positive().optional().describe("Optional course ID filter."),
        perCourseLimit: z.number().int().min(1).max(20).default(5),
      },
    },
    async ({ courseId, perCourseLimit }) => {
      try {
        const tz = ctx.client.config.defaultTimezone;
        const courses = await fetchEnrolledCourses(ctx);
        const courseMap = indexCoursesById(courses);
        const forums = await ctx.client.call<MoodleForum[]>(
          "mod_forum_get_forums_by_courses",
          courseId !== undefined ? { courseids: [courseId] } : {}
        );

        const newsForums = (Array.isArray(forums) ? forums : []).filter(
          (f) => f.type === "news" || f.name.toLowerCase().includes("announcement")
        );

        const announcements = [];
        const warnings: StructuredWarning[] = [];
        const secrets = ctx.client.getKnownSecrets();
        for (const forum of newsForums) {
          try {
            const res = await ctx.client.call<MoodleForumDiscussionsResponse>(
              "mod_forum_get_forum_discussions",
              {
                forumid: forum.id,
                page: 0,
                perpage: perCourseLimit,
              }
            );
            for (const d of res.discussions ?? []) {
              announcements.push({
                courseId: forum.course,
                courseName: courseMap.get(forum.course)?.fullname ?? `Course ${forum.course}`,
                forumId: forum.id,
                forumName: forum.name,
                discussionId: d.discussion || d.id,
                subject: d.subject || d.name,
                author: d.userfullname ?? null,
                created: formatMoodleTimestamp(d.created, tz),
                modified: formatMoodleTimestamp(d.timemodified, tz),
                message: htmlToPlainText(d.message),
                url: `${ctx.client.config.moodleBaseUrl}/mod/forum/discuss.php?d=${d.discussion || d.id}`,
                _sortTs: d.timemodified || d.created,
              });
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
          }
        }

        announcements.sort((a, b) => b._sortTs - a._sortTs);
        return toolSuccess(
          {
            timezone: tz,
            totalAnnouncements: announcements.length,
            announcements: announcements.map(({ _sortTs: _s, ...rest }) => rest),
            ...(warnings.length > 0 ? { warnings } : {}),
          },
          secrets
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_forum_discussions",
    {
      title: "Get Forum Discussions",
      description: "Retrieve discussions from a selected Moodle forum.",
      inputSchema: {
        forumId: z.number().int().positive().describe("Moodle forum ID."),
        page: z.number().int().min(0).default(0).describe("0-based page number."),
        perPage: z.number().int().min(1).max(50).default(20),
      },
    },
    async ({ forumId, page, perPage }) => {
      try {
        const tz = ctx.client.config.defaultTimezone;
        const res = await ctx.client.call<MoodleForumDiscussionsResponse>(
          "mod_forum_get_forum_discussions",
          {
            forumid: forumId,
            page,
            perpage: perPage,
          }
        );

        const discussions = (res.discussions ?? []).map((d) => ({
          discussionId: d.discussion || d.id,
          name: d.name,
          subject: d.subject,
          author: d.userfullname ?? null,
          pinned: Boolean(d.pinned),
          locked: Boolean(d.locked),
          numReplies: d.numreplies ?? 0,
          created: formatMoodleTimestamp(d.created, tz),
          modified: formatMoodleTimestamp(d.timemodified, tz),
          message: htmlToPlainText(d.message),
          url: `${ctx.client.config.moodleBaseUrl}/mod/forum/discuss.php?d=${d.discussion || d.id}`,
        }));

        return toolSuccess(
          {
            forumId,
            timezone: tz,
            page,
            perPage,
            discussions,
            ...(res.warnings && res.warnings.length > 0 ? { moodleWarnings: res.warnings } : {}),
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );

  server.registerTool(
    "moodle_get_forum_posts",
    {
      title: "Get Forum Discussion Posts",
      description: "Retrieve all accessible posts within a specific Moodle forum discussion.",
      inputSchema: {
        discussionId: z.number().int().positive().describe("Moodle discussion ID."),
      },
    },
    async ({ discussionId }) => {
      try {
        const tz = ctx.client.config.defaultTimezone;
        const res = await ctx.client.call<MoodleForumPostsResponse>(
          "mod_forum_get_discussion_posts",
          { discussionid: discussionId }
        );

        const posts = (res.posts ?? [])
          .filter((p) => !p.isdeleted)
          .map((p) => ({
            postId: p.id,
            parentId: p.parentid ?? null,
            subject: p.subject,
            author: p.author?.fullname ?? null,
            created: formatMoodleTimestamp(p.timecreated, tz),
            message: htmlToPlainText(p.message),
          }));

        return toolSuccess(
          {
            discussionId,
            timezone: tz,
            totalPosts: posts.length,
            posts,
            ...(res.warnings && res.warnings.length > 0 ? { moodleWarnings: res.warnings } : {}),
          },
          ctx.client.getKnownSecrets()
        );
      } catch (err) {
        return toolError(err, ctx.client.getKnownSecrets());
      }
    }
  );
}
