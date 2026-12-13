# Example: Sunday Weekly Review

**User**: "Run my weekly academic review and tell me what to focus on next week."

**Steps**:
1. Call `moodle_get_study_dashboard` (`daysAhead: 14`), `moodle_get_overdue_assignments`, `moodle_get_announcements`, and `moodle_analyse_academic_performance`.
2. Present the 6-section Weekly Academic Review with exact dates in `Asia/Kuala_Lumpur` (or configured timezone), highlight any overdue or due-this-week items, and recommend the top 3 priorities for next week.
