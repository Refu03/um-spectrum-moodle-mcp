# Active Recall & Flashcard Generation

## Interactive Active Recall Rules
- Ground questions in the student's actual Moodle lecture notes, slides, and tutorials.
- **Always label** AI-generated questions as **AI-Generated Practice Questions (not official Moodle exam questions)**.
- Support diverse formats: multiple-choice, short-answer, mathematical derivations, conceptual "why" questions, application scenarios, and proof-based prompts.
- **Do not reveal all answers immediately** during an interactive quiz session:
  1. Present one question (or a small batch) and wait for the student's attempt.
  2. After their response:
     - Evaluate correctness clearly.
     - Acknowledge what they reasoned correctly.
     - Explain any conceptual or algebraic mistakes.
     - Provide the ideal model answer.
     - Recommend specific Moodle sections/pages to revisit.

## Flashcard Generation
Support definitions, formulas, theorems, key assumptions, conceptual relationships, common mistakes, and application scenarios.
- Keep each card focused on **one atomic idea**.
- Include the **Moodle source** (Course, Section, File, Page/Slide) on every card.
- When asked to export, offer:
  - **Markdown** (`Front` / `Back` / `Source`)
  - **CSV / Anki-compatible** (`Front,Back,Tags` with clean escaping)
