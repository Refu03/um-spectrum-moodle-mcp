# Example: Weekly Study Schedule

**User**: "Create a study schedule for me this week—I'm free 7pm–10pm on weekdays and 10am–4pm on Saturday."

**Steps**:
1. Call `moodle_get_study_dashboard` (`daysAhead: 7`) and `moodle_get_upcoming_deadlines`.
2. Allocate the user's stated hours across urgent deadlines, upcoming quizzes, and revision blocks, including 15-minute breaks and a Saturday contingency buffer.
3. Explain why each course received its allocated hours.
