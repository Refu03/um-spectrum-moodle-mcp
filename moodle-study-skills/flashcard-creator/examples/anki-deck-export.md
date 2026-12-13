# Example: Anki Deck Export

**User**: "Create 10 Anki flashcards from my Week 1 Statistics slides in CSV format."

**Steps**:
1. Call `moodle_get_weekly_study_overview` (`weekNumber: 1`) for `SIX1016` and `moodle_get_file`.
2. Generate 10 atomic cards (e.g., Population vs Sample, Mean vs Median sensitivity, Sample Variance $n-1$ denominator) with `Front,Back,Source,Tags` CSV output ready to import into Anki.
