# Examination Preparation

## Workflow
1. **Verify Dates & Scope**:
   - Call `moodle_get_upcoming_exams`, `moodle_get_quizzes`, `moodle_get_announcements`, and `moodle_get_calendar_events` for the target course.
   - Note explicitly that Moodle quizzes are not always formal exams, and formal exam timetables may be announced in forum posts or external university portals.
2. **Audit Course Coverage**:
   - Call `moodle_get_course_study_overview` and `moodle_get_course_learning_objectives`.
   - List all sections/weeks and identify core examinable topics.
3. **Diagnose Weak Areas**:
   - Call `moodle_get_course_grades` or `moodle_analyse_academic_performance` to see where past assignments or quizzes showed lower scores (excluding ungraded items).
4. **Build the Revision Plan**:
   - Sequence topics from foundational prerequisites to high-weight/weak areas.
   - Pair each topic with specific Moodle files (`moodle_get_file`) and active recall sets.
5. **Run Timed-Style Practice** (AI-Generated):
   - Generate practice questions grounded in the course materials, clearly labelled as AI-generated practice questions.
   - Never attempt to access or answer live Moodle assessments on the student's behalf.
