# Example: Course & Topic Revision

**User Prompt**: "Create a comprehensive revision guide for Black-Scholes in Financial Mathematics and test me afterwards."

## Recommended Tool Sequence
1. `moodle_search_courses` (`query: "Financial Mathematics"`) → obtain `courseId`.
2. `moodle_prepare_revision_materials` (`courseId`, `topic: "Black-Scholes"`, `extractTopFiles: 3`) → retrieve matching sections, files, and extracted page/slide chunks.
3. If additional pages are needed from a specific PDF/PPTX, call `moodle_get_file` with `fileUrl` and `page` / `searchQuery`.
4. `moodle_get_course_learning_objectives` (`courseId`) → check for explicit syllabus objectives.

## Expected Output Structure
1. **Source Scope**: List the exact Moodle course, sections, files, and page/slide numbers used.
2. **Topic Overview & Objectives**: Distinguish Moodle-stated objectives from AI-inferred ones.
3. **Progressive Explanation**:
   - Intuition (hedging & replication)
   - Formal model assumptions (lognormal dynamics, constant $r$, $\sigma$, no arbitrage)
   - Black-Scholes PDE & closed-form call/put formulas in LaTeX
   - Step-by-step derivation highlights & Greeks
   - Worked numerical example (referencing Moodle slides if present)
   - Common exam mistakes (e.g., forgetting continuous compounding or $T$ in years)
4. **Interactive Active Recall**: Present Question 1 (labelled `[AI-Generated Practice]`) and wait for the user's answer before revealing the solution.
