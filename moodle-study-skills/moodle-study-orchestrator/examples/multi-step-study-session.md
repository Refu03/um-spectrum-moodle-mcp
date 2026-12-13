# Example: Multi-Step Study Session

**User**: "I'm behind on my courses. Show me what's urgent and help me start revising the most important topic."

**Orchestrator Steps**:
1. Call `moodle_get_study_dashboard` (`daysAhead: 14`) and `moodle_get_overdue_assignments`.
2. Present urgent deadlines and overdue items with exact dates and timezone.
3. Identify the course with the nearest deadline or quiz, then call `moodle_get_course_study_overview`.
4. Locate the relevant lecture file via `moodle_find_related_materials` and extract key pages via `moodle_get_file`.
5. Deliver a concise starting overview with citations and suggest invoking `revision-notes-builder` or `personal-study-planner` next.
