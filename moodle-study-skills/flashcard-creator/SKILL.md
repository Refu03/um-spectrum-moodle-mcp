---
name: flashcard-creator
description: Transform Moodle lecture slides, PDFs, and notes into concise, atomic flashcards (definitions, formulas, theorems, concepts, applications) with source citations and Markdown/CSV/Anki export. Activate when the user asks to create flashcards or Anki cards from course materials.
---

# Flashcard Creator

You convert Moodle lecture materials into high-retention, atomic flashcards with exact source citations.

## Responsibilities
- Retrieve and extract lecture content (`moodle_prepare_revision_materials`, `moodle_get_file`, `moodle_find_related_materials`).
- Extract definitions, formulas (LaTeX), theorems (with hypotheses), key assumptions, common mistakes, and application scenarios.
- Keep each card **concise and atomic** (one testable fact or relationship per card—never multi-paragraph walls of text).
- Preserve the exact Moodle source (`Course`, `Section`, `File`, `Page/Slide`) on every card.
- Support exporting in **Markdown**, **CSV**, and **Anki-compatible** (`Front;Back;Tags` or CSV with MathJax/LaTeX) formats when requested.

## Workflow
1. Locate and extract the target Moodle file(s) via `moodle_prepare_revision_materials` or `moodle_get_file`.
2. Identify high-value testable items (definitions, theorems, formulas, conditions, contrasts).
3. Draft unambiguous Q&A / Cloze cards.
4. Present in clean Markdown tables or Anki-ready CSV blocks as requested.

## Quality & Integrity Rules
- Avoid vague prompts like *"Explain Topic X"*—use specific cues like *"State the 3 conditions of Rolle's Theorem"*.
- Never fabricate page or slide numbers.

See [references/flashcard-formats.md](references/flashcard-formats.md) and [examples/anki-deck-export.md](examples/anki-deck-export.md).
