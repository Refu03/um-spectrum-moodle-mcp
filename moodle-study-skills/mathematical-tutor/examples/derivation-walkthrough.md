# Example: Derivation Walkthrough

**User**: "Explain integration by parts from my Calculus I notes and derive the reduction formula for $\int x^n e^x dx$."

**Steps**:
1. Call `moodle_find_related_materials` (`topic: "integration by parts"`) and `moodle_get_file` on the matching SIM1002 Calculus I PDF.
2. Cite the exact Moodle section/page where integration by parts appears.
3. Derive $\int u\,dv = uv - \int v\,du$ from the product rule $(uv)' = u'v + uv'$, showing every step.
4. Derive the reduction formula $I_n = x^n e^x - n I_{n-1}$ with full substitution steps, state the base case $I_0 = e^x + C$, and offer a practice problem.
