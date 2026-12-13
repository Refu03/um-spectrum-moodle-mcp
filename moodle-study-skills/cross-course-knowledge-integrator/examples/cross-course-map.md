# Example: Cross-Course Concept Map

**User**: "How does what I'm learning in SIM1002 Calculus I connect to SIX1016 Statistics?"

**Steps**:
1. Call `moodle_get_course_contents` for `SIM1002` and `SIX1016`.
2. Call `moodle_find_related_materials` across both courses (e.g., integration, continuous distributions, optimisation/MLE).
3. Show how definite integrals in Calculus I directly underpin probability density functions $\int_{-\infty}^\infty f(x)\,dx = 1$, expectations, and CDFs in Statistics, citing the exact Moodle sections in both courses.
