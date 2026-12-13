# Example: Comparing Two Lectures

**User**: "Compare the lecture notes from Week 3 and Week 4 in SIM1002."

**Steps**:
1. Call `moodle_search_courses` (`query: "SIM1002"`).
2. Call `moodle_get_weekly_study_overview` for `weekNumber: 3` and `weekNumber: 4`.
3. Call `moodle_get_file` on the Week 3 and Week 4 PDFs/slides.
4. Present: (a) Week 3 core concepts with page/slide citations, (b) Week 4 core concepts with citations, (c) how Week 4 builds on Week 3, and (d) any new notation or assumptions introduced.
