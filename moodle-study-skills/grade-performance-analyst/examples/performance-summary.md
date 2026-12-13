# Example: Performance Summary

**User**: "Show me my available grades and tell me which subjects need extra revision."

**Steps**:
1. Call `moodle_analyse_academic_performance` and `moodle_get_my_grades`.
2. Present a per-course table: Graded vs Ungraded counts, Raw Marks, Percentages, Exposed Weight Coverage, and Official Course Total (or "Hidden/Not Exposed").
3. Flag courses with lower graded percentages or upcoming high-weight ungraded assessments for extra revision.
