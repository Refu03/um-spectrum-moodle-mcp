# Example: Deadline Status Report

**User**: "What is due this week and do I have any overdue assignments?"

**Steps**:
1. Call `moodle_get_upcoming_deadlines` (`daysAhead: 7`), `moodle_get_overdue_assignments`, and `moodle_get_upcoming_exams` (`daysAhead: 7`).
2. Present a clean urgency-sorted table showing Course, Assessment, Due Date (with timezone), Days Remaining, and Submission/Grading Status.
