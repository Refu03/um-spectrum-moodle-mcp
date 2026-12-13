# Grade Analysis Rules

## Reporting Checklist
- **Official Moodle Total**: Only quote `courseTotal` when `itemtype === "course"` has a non-null grade.
- **Ungraded Items**: List separately under *Awaiting Grading / Ungraded*; exclude from mean calculations.
- **Weight Coverage**: If only 40% of course weight has been graded, state *"Based on 40% of exposed course weight; remaining 60% is ungraded"*.
- **Target / "What-If" Scenarios**: If asked *"What do I need on the final?"*, only compute if Moodle exposes the final exam's weight; otherwise ask the user for the syllabus weighting.
