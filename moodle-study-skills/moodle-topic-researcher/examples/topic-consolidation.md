# Example: Topic Consolidation

**User**: "Find everything in my Moodle about hypothesis testing and explain what's missing."

**Steps**:
1. Call `moodle_find_related_materials` (`topic: "hypothesis testing"`).
2. Call `moodle_get_file` (`searchQuery: "hypothesis"`) on matching SIX1016 Statistics files.
3. Consolidate definitions ($H_0$, $H_1$, $p$-value, Type I/II errors) from Moodle with exact slide/page citations, note any omitted proofs (e.g. Neyman-Pearson lemma), and add a clearly labelled `[External Reference]` section if helpful.
