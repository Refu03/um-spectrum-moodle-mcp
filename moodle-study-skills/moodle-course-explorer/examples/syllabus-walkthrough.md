# Example: Syllabus Walkthrough

**User**: "Show me the complete structure and Week 3 topics for SIM1002 Calculus I."

**Steps**:
1. Call `moodle_search_courses` (`query: "SIM1002"`).
2. Call `moodle_get_course_study_overview` (`courseId`) and `moodle_get_course_learning_objectives` (`courseId`).
3. Call `moodle_get_course_section` (`courseId`, `sectionNumber: 3`) for Week 3 details.
4. Present the full section-by-section outline, highlight Week 3 files and activities, and link each item to its Moodle URL.
