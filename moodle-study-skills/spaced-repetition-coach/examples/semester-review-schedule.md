# Example: Semester Spaced Repetition Plan

**User**: "Create a spaced repetition schedule for Weeks 1–4 of Calculus I before my midterm."

**Steps**:
1. Call `moodle_get_course_contents` and `moodle_get_upcoming_exams` for `SIM1002`.
2. Map Weeks 1–4 topics into Day 1 / Day 3 / Day 7 / Day 14 review checkpoints leading up to the quiz/midterm date (with timezone).
3. Pair each review slot with a concrete active-recall task and clearly note that the student should track checkoffs locally.
