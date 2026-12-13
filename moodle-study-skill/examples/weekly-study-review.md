# Example: Weekly Academic Review

**User Prompt**: "Which subjects should I prioritise this week and what is my current academic standing?"

## Recommended Tool Sequence
1. `moodle_get_study_dashboard` (`daysAhead: 14`) → courses, upcoming deadlines, quizzes, events, announcements.
2. `moodle_get_overdue_assignments` → verify nothing was missed or left unsubmitted.
3. `moodle_analyse_academic_performance` → review graded items, percentages, and courses needing attention.

## Expected Output Structure
1. **Immediate Action Items**: Overdue unsubmitted work or deadlines within 7 days (exact dates & timezone).
2. **Upcoming Quizzes & Announcements**: Recent lecturer updates that may affect priorities.
3. **Performance Snapshot**: Clearly separate Moodle raw marks/percentages from AI-estimated averages; explicitly note ungraded items are excluded (not zero).
4. **Prioritised Weekly Focus**: Ranked list of 2–4 study priorities with transparent reasoning (urgency + weight + current performance).
5. **Next Step**: Ask for the student's available study hours if they want a day-by-day time-blocked schedule.
