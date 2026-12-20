# Moodle MCP Tool-to-Skill Mapping

All 20 skills in `moodle-study-skills/` share the single **Moodle Study MCP Server**.

## Domain Mapping

| Domain | MCP Tools | Primary Skills |
|---|---|---|
| **Orchestration & Dashboard** | `moodle_get_site_info`, `moodle_get_study_dashboard`, `moodle_get_changes_since_last_sync` | `moodle-study-orchestrator`, `personal-study-planner`, `weekly-academic-reviewer`, `academic-deadline-monitor` |
| **Course Exploration** | `moodle_get_my_courses`, `moodle_get_course_details`, `moodle_search_courses`, `moodle_get_course_study_overview`, `moodle_get_weekly_study_overview`, `moodle_get_course_learning_objectives` | `moodle-course-explorer`, `moodle-study-orchestrator`, `exam-preparation`, `cross-course-knowledge-integrator` |
| **Course Content & Lectures** | `moodle_get_course_contents`, `moodle_get_course_section`, `moodle_get_course_modules`, `moodle_get_resource_details`, `moodle_search_course_content`, `moodle_get_file` | `moodle-lecture-analyst`, `moodle-topic-researcher`, `mathematical-tutor`, `revision-notes-builder`, `flashcard-creator` |
| **Topic & Revision Synthesis** | `moodle_find_related_materials`, `moodle_prepare_revision_materials` | `moodle-topic-researcher`, `revision-notes-builder`, `quiz-generator`, `active-recall-coach`, `flashcard-creator`, `cross-course-knowledge-integrator` |
| **Assignments & Deadlines** | `moodle_get_assignments`, `moodle_get_assignment_details`, `moodle_get_assignment_submissions`, `moodle_get_upcoming_deadlines`, `moodle_get_overdue_assignments` | `assignment-assistant`, `coursework-planner`, `academic-deadline-monitor`, `academic-writing-assistant`, `weekly-academic-reviewer` |
| **Feedback** | `moodle_get_assignment_feedback`, `moodle_get_course_grades` | `lecturer-feedback-analyst` |
| **Quizzes & Exams** | `moodle_get_quizzes`, `moodle_get_quiz_details`, `moodle_get_quiz_grades`, `moodle_get_upcoming_exams` | `exam-preparation`, `academic-deadline-monitor`, `spaced-repetition-coach` |
| **Grades & Performance** | `moodle_get_my_grades`, `moodle_get_course_grades`, `moodle_get_assignment_grades`, `moodle_get_grade_report`, `moodle_analyse_academic_performance` | `grade-performance-analyst`, `weekly-academic-reviewer`, `exam-preparation` |
| **Calendar & Forums** | `moodle_get_calendar_events`, `moodle_get_upcoming_events`, `moodle_get_course_activity_dates`, `moodle_get_announcements`, `moodle_get_forums`, `moodle_get_forum_discussions`, `moodle_get_forum_posts` | `academic-deadline-monitor`, `personal-study-planner`, `moodle-topic-researcher`, `exam-preparation`, `weekly-academic-reviewer` |

## Registered MCP Resources & Prompts

- **Resources & Templates**: `moodle://me/site-info`, `moodle://me/courses`, `moodle://dashboard`, `moodle://changes/since-last-sync`, `moodle://calendar/upcoming`, `moodle://course/{courseId}`, `moodle://course/{courseId}/contents`, `moodle://course/{courseId}/assignments`, `moodle://course/{courseId}/grades`, `moodle://course/{courseId}/quizzes`
- **Prompts**: prompt `study_course`, prompt `revise_topic`, prompt `prepare_for_exam`, prompt `assignment_planner`, prompt `weekly_academic_review`, prompt `test_my_knowledge`, prompt `explain_lecture`
