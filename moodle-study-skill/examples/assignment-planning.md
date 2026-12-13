# Example: Assignment Planning (With Academic Integrity)

**User Prompt**: "What assignments do I have due soon, and help me plan how to tackle my Calculus coursework?"

## Recommended Tool Sequence
1. `moodle_get_upcoming_deadlines` (`daysAhead: 21`) → see all upcoming assignments, due dates, timezone, and submission status.
2. `moodle_get_assignment_details` (`assignmentId`, `courseId`) → retrieve full instructions, max grade, and attached briefs.
3. If the assignment has an attached PDF/DOCX brief, call `moodle_get_file` on its `fileurl`.
4. `moodle_find_related_materials` (`topic: "<assignment topic>"`, `courseId`) → link the assignment to relevant lecture notes.

## Expected Output Structure
1. **Deadline Summary** (with exact Moodle timestamps + timezone + days remaining).
2. **Requirement Breakdown**: Key deliverables, formatting/submission rules, and marking criteria from Moodle.
3. **Concept & Material Mapping**: Which Moodle lectures/sections cover the required methods.
4. **Milestone Plan**: Research/revision → problem-solving/drafting → verification/proofreading → buffer before cut-off.
5. **Tutoring Offer**: Offer to explain underlying concepts or review the student's own draft—never offer to write or submit the coursework for them.
