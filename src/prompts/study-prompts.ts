import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

export function registerStudyPrompts(server: McpServer): void {
  server.registerPrompt(
    "study_course",
    {
      title: "Study a Moodle Course",
      description: "Help the student understand, navigate, and study a selected Moodle course.",
      argsSchema: {
        courseNameOrId: z.string().describe("Course name, shortname, or Moodle course ID."),
      },
    },
    ({ courseNameOrId }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `I want to study my Moodle course: "${courseNameOrId}".
Please:
1. Find the course using moodle_search_courses or moodle_get_my_courses.
2. Call moodle_get_course_study_overview and moodle_get_course_learning_objectives.
3. Present a clear syllabus/topic map, highlight upcoming assignments or quizzes, and ask which week or topic I want to dive into first.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    "revise_topic",
    {
      title: "Revise a Topic",
      description: "Create a comprehensive revision session for a topic using actual Moodle materials.",
      argsSchema: {
        topic: z.string().describe("The academic topic or concept to revise."),
        courseId: z.string().optional().describe("Optional Moodle course ID."),
      },
    },
    ({ topic, courseId }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Create a rigorous revision session for the topic "${topic}"${courseId ? ` (Course ID: ${courseId})` : ""}.
Please:
1. Search my Moodle materials using moodle_find_related_materials${courseId ? " and moodle_prepare_revision_materials" : ""}.
2. Extract relevant lecture notes/slides using moodle_get_file and cite exact course, section, file, and page/slide numbers.
3. Teach the topic progressively (intuition, formal definitions, derivations, worked examples, common mistakes) and offer active recall practice questions afterward.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    "prepare_for_exam",
    {
      title: "Prepare for Exam",
      description: "Build an examination preparation plan from Moodle course content and exam/quiz dates.",
      argsSchema: {
        courseNameOrId: z.string().describe("Course name or Moodle course ID."),
      },
    },
    ({ courseNameOrId }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Help me prepare for an upcoming exam in "${courseNameOrId}".
Please:
1. Retrieve the course overview, quizzes (moodle_get_upcoming_exams), assignments, and recent announcements (moodle_get_announcements).
2. Identify the core examinable topics from the course sections and materials.
3. Propose a structured revision schedule with spaced repetition intervals and offer practice questions grounded in my Moodle notes.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    "assignment_planner",
    {
      title: "Assignment Planner",
      description: "Break down assignment requirements, marking criteria, and create a work plan.",
      argsSchema: {
        assignmentNameOrId: z.string().optional().describe("Optional assignment name or ID."),
      },
    },
    ({ assignmentNameOrId }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Help me understand and plan my coursework${assignmentNameOrId ? ` for "${assignmentNameOrId}"` : ""}.
Please:
1. Retrieve my assignments using moodle_get_assignments or moodle_get_upcoming_deadlines.
2. Fetch detailed instructions and attachments with moodle_get_assignment_details (and moodle_get_file for any attached brief).
3. Break down the requirements, identify relevant lecture materials, and propose a step-by-step milestone plan without doing the graded submission for me.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    "weekly_academic_review",
    {
      title: "Weekly Academic Review",
      description: "Review upcoming deadlines, quizzes, announcements, and build a realistic weekly study plan.",
      argsSchema: {
        daysAhead: z.string().optional().describe("Lookahead window in days (default 14)."),
      },
    },
    ({ daysAhead }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Run a weekly academic review for the next ${daysAhead || "14"} days.
Please:
1. Call moodle_get_study_dashboard, moodle_get_upcoming_deadlines, moodle_get_overdue_assignments, and moodle_analyse_academic_performance.
2. Summarise urgent deadlines, overdue items, upcoming quizzes, and courses that need extra revision.
3. Recommend study priorities for this week with clear reasoning, and ask for my personal availability only if needed to schedule specific time blocks.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    "test_my_knowledge",
    {
      title: "Test My Knowledge",
      description: "Generate interactive active-recall practice questions from Moodle course materials.",
      argsSchema: {
        topic: z.string().describe("Topic to be tested on."),
        questionCount: z.string().optional().describe("Number of questions (default 5)."),
      },
    },
    ({ topic, questionCount }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Test my understanding of "${topic}" with ${questionCount || "5"} practice questions grounded in my Moodle materials.
Please:
1. Retrieve relevant Moodle materials via moodle_find_related_materials and moodle_get_file.
2. Label all questions clearly as AI-generated practice questions (not official Moodle exam questions).
3. Ask one question (or a small set) at a time and wait for my attempt before revealing the solution, then evaluate my reasoning and identify any gaps.`,
          },
        },
      ],
    })
  );

  server.registerPrompt(
    "explain_lecture",
    {
      title: "Explain Lecture",
      description: "Teach the content of a specific Moodle lecture progressively from intuition to rigorous detail.",
      argsSchema: {
        lectureNameOrKeyword: z.string().describe("Lecture title, week, or keyword."),
        courseId: z.string().optional().describe("Optional Moodle course ID."),
      },
    },
    ({ lectureNameOrKeyword, courseId }) => ({
      messages: [
        {
          role: "user",
          content: {
            type: "text",
            text: `Teach me the lecture "${lectureNameOrKeyword}"${courseId ? ` in course ${courseId}` : ""}.
Please:
1. Locate the lecture via moodle_search_course_content and read its attached slides/notes using moodle_get_file.
2. Cite the exact course, section, filename, and page/slide numbers.
3. Explain the material progressively: intuition -> definitions -> principles/formulation -> derivations -> worked examples -> common mistakes -> check my understanding.`,
          },
        },
      ],
    })
  );
}
