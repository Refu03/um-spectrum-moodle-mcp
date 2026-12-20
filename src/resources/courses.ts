import { type McpServer, ResourceTemplate } from "@modelcontextprotocol/sdk/server/mcp.js";
import type {
  MoodleAssignmentsResponse,
  MoodleCourseSection,
  MoodleGradeItemsResponse,
  MoodleQuizzesResponse,
} from "../moodle/types.js";
import { htmlToPlainText } from "../moodle/validators.js";
import { fetchEnrolledCourses, getCourseViewUrl, type ToolContext } from "../tools/helpers.js";
import { formatMoodleTimestamp } from "../utils/dates.js";
import { redactSecrets } from "../utils/logger.js";

function jsonResource(
  uri: string,
  data: unknown,
  knownSecrets: Array<string | undefined | null> = []
) {
  return {
    contents: [
      {
        uri,
        mimeType: "application/json",
        text: JSON.stringify(redactSecrets(data, knownSecrets), null, 2),
      },
    ],
  };
}

export function registerCourseResources(server: McpServer, ctx: ToolContext): void {
  server.registerResource(
    "moodle-site-info",
    "moodle://me/site-info",
    {
      title: "Moodle Site Info",
      description: "Authenticated Moodle site, version, and user profile metadata.",
      mimeType: "application/json",
    },
    async (uri) => {
      const info = await ctx.discovery.getSiteInfo();
      return jsonResource(
        uri.href,
        {
          sitename: info.sitename,
          siteurl: info.siteurl,
          version: info.version ?? null,
          release: info.release ?? null,
          userid: info.userid,
          fullname: info.fullname,
          username: info.username,
        },
        ctx.client.getKnownSecrets()
      );
    }
  );

  server.registerResource(
    "moodle-my-courses",
    "moodle://me/courses",
    {
      title: "My Enrolled Courses",
      description: "List of courses the student is currently enrolled in.",
      mimeType: "application/json",
    },
    async (uri) => {
      const courses = await fetchEnrolledCourses(ctx);
      const tz = ctx.client.config.defaultTimezone;
      return jsonResource(
        uri.href,
        courses.map((c) => ({
          id: c.id,
          fullname: c.fullname,
          shortname: c.shortname,
          progress: c.progress ?? null,
          startDate: formatMoodleTimestamp(c.startdate, tz),
          endDate: formatMoodleTimestamp(c.enddate, tz),
          url: getCourseViewUrl(ctx.client.config.moodleBaseUrl, c.id),
        })),
        ctx.client.getKnownSecrets()
      );
    }
  );

  server.registerResource(
    "moodle-course-detail",
    new ResourceTemplate("moodle://course/{courseId}", { list: undefined }),
    {
      title: "Course Details",
      description: "Metadata and summary for a specific Moodle course.",
      mimeType: "application/json",
    },
    async (uri, { courseId }) => {
      const id = Number(courseId);
      const courses = await fetchEnrolledCourses(ctx);
      const course = courses.find((c) => c.id === id);
      if (!course) {
        return jsonResource(uri.href, { found: false, courseId: id });
      }
      return jsonResource(
        uri.href,
        {
          found: true,
          id: course.id,
          fullname: course.fullname,
          shortname: course.shortname,
          summary: htmlToPlainText(course.summary),
          progress: course.progress ?? null,
          url: getCourseViewUrl(ctx.client.config.moodleBaseUrl, course.id),
        },
        ctx.client.getKnownSecrets()
      );
    }
  );

  server.registerResource(
    "moodle-course-contents",
    new ResourceTemplate("moodle://course/{courseId}/contents", { list: undefined }),
    {
      title: "Course Contents",
      description: "Bounded section and activity outline for a specific Moodle course.",
      mimeType: "application/json",
    },
    async (uri, { courseId }) => {
      const id = Number(courseId);
      const sections = await ctx.client.call<MoodleCourseSection[]>(
        "core_course_get_contents",
        { courseid: id }
      );
      return jsonResource(
        uri.href,
        (Array.isArray(sections) ? sections : []).map((s) => ({
          sectionNumber: s.section,
          name: s.name,
          summary: htmlToPlainText(s.summary).slice(0, 500),
          modules: (s.modules ?? []).map((m) => ({
            cmid: m.id,
            name: m.name,
            modname: m.modname,
            files: (m.contents ?? []).map((f) => f.filename),
          })),
        })),
        ctx.client.getKnownSecrets()
      );
    }
  );

  server.registerResource(
    "moodle-course-assignments",
    new ResourceTemplate("moodle://course/{courseId}/assignments", { list: undefined }),
    {
      title: "Course Assignments",
      description: "Assignments and due dates for a specific Moodle course.",
      mimeType: "application/json",
    },
    async (uri, { courseId }) => {
      const id = Number(courseId);
      const tz = ctx.client.config.defaultTimezone;
      const res = await ctx.client.call<MoodleAssignmentsResponse>(
        "mod_assign_get_assignments",
        { courseids: [id] }
      );
      const assignments = (res.courses?.[0]?.assignments ?? []).map((a) => ({
        id: a.id,
        name: a.name,
        dueDate: formatMoodleTimestamp(a.duedate, tz),
        maxGrade: a.grade,
      }));
      return jsonResource(uri.href, { courseId: id, assignments }, ctx.client.getKnownSecrets());
    }
  );

  server.registerResource(
    "moodle-course-grades",
    new ResourceTemplate("moodle://course/{courseId}/grades", { list: undefined }),
    {
      title: "Course Grades",
      description: "Available gradebook items for a specific Moodle course.",
      mimeType: "application/json",
    },
    async (uri, { courseId }) => {
      const id = Number(courseId);
      const userId = await ctx.discovery.getUserId();
      const res = await ctx.client.call<MoodleGradeItemsResponse>(
        "gradereport_user_get_grade_items",
        { courseid: id, userid: userId }
      );
      const items = (res.usergrades?.[0]?.gradeitems ?? []).map((i) => ({
        itemName: i.itemname,
        itemModule: i.itemmodule,
        rawGrade: i.graderaw ?? null,
        gradeMax: i.grademax ?? null,
        percentageFormatted: i.percentageformatted ? htmlToPlainText(i.percentageformatted) : null,
      }));
      return jsonResource(uri.href, { courseId: id, gradeItems: items }, ctx.client.getKnownSecrets());
    }
  );

  server.registerResource(
    "moodle-course-quizzes",
    new ResourceTemplate("moodle://course/{courseId}/quizzes", { list: undefined }),
    {
      title: "Course Quizzes",
      description: "Quizzes and timing information for a specific Moodle course.",
      mimeType: "application/json",
    },
    async (uri, { courseId }) => {
      const id = Number(courseId);
      const tz = ctx.client.config.defaultTimezone;
      const res = await ctx.client.call<MoodleQuizzesResponse>(
        "mod_quiz_get_quizzes_by_courses",
        { courseids: [id] }
      );
      const quizzes = (res.quizzes ?? []).map((q) => ({
        id: q.id,
        name: q.name,
        openingDate: formatMoodleTimestamp(q.timeopen, tz),
        closingDate: formatMoodleTimestamp(q.timeclose, tz),
        timeLimitSeconds: q.timelimit ?? 0,
      }));
      return jsonResource(uri.href, { courseId: id, quizzes }, ctx.client.getKnownSecrets());
    }
  );
}
