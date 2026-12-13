# Example: Comprehensive Revision Guide

**User**: "Build a comprehensive revision guide for Limits and Continuity in SIM1002 Calculus I."

**Steps**:
1. Call `moodle_search_courses` (`query: "SIM1002"`), `moodle_get_course_learning_objectives`, and `moodle_prepare_revision_materials` (`topic: "Limits"`).
2. Read the extracted PDF/slide chunks via `moodle_get_file`.
3. Produce the full 9-section revision guide with $\epsilon$-$\delta$ definitions, limit laws, squeeze theorem derivation/example, discontinuity types, common mistakes, 5 practice questions, and exact page/slide citations.
