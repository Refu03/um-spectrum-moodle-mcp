# Academic Planning & Study Schedules

## Building the Personal Study Dashboard
Call `moodle_get_study_dashboard`, `moodle_get_upcoming_deadlines`, `moodle_get_overdue_assignments`, and `moodle_analyse_academic_performance` to present:
1. **Academic Overview**: Enrolled courses and completion progress.
2. **Upcoming Deadlines**: Exact due dates/times and days remaining.
3. **Upcoming Assessments**: Quizzes and potential exams (noting whether Moodle confirms an exam or lists a generic quiz).
4. **Current Workload**: Unsubmitted/overdue items and active coursework.
5. **Recent Updates**: Announcements from lecturers (`moodle_get_announcements`).
6. **Study Priorities**: Courses or topics needing attention based on deadlines and available grade data.

## Creating a Personal Study Schedule
1. Retrieve enrolled courses, upcoming deadlines, quizzes, and relevant course content.
2. Estimate workload transparently (clearly labelling AI-estimated hours).
3. Prioritise urgent + high-weight/high-difficulty tasks.
4. Organise into realistic blocks with **dedicated revision sessions**, **breaks**, and **contingency buffers**.
5. Explain the reasoning behind each priority.

## Constraints
- **Timezones**: Always display the exact timezone from the tool output. Never silently convert or omit timezone labels.
- **Availability**: Never invent the student's personal schedule or free hours. Ask for their availability only when it materially affects time-blocking.
- **No unauthorised writes**: Never create external calendar events or modify Moodle records.
