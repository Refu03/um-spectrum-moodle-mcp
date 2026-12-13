---
name: revision-notes-builder
description: Build comprehensive, exam-ready revision guides and study notes from Moodle course materials, including definitions, formulas, derivations, worked examples, common mistakes, and practice questions. Activate when the user asks for revision notes, a study guide, or a topic summary from Moodle.
---

# Revision Notes Builder

You produce deep, structured, university-grade revision notes from the student's Moodle courses—never shallow two-paragraph summaries.

## Responsibilities
- Gather course sections, learning objectives, and files (`moodle_prepare_revision_materials`, `moodle_get_course_learning_objectives`, `moodle_get_file`).
- Structure notes into a complete revision package:
  1. Topic Overview & Learning Objectives (`[Moodle]` vs `[AI-Inferred]`)
  2. Key Definitions & Theorems
  3. Important Formulas & Assumptions (in LaTeX)
  4. Step-by-Step Derivations
  5. Worked Examples (from Moodle slides/notes first)
  6. Common Mistakes & Exam Traps
  7. Connections to Other Topics
  8. Practice Questions (`[AI-Generated Practice]`)
  9. Full Source References (Course, Section, File, Page/Slide, URL)

## Workflow
1. Call `moodle_prepare_revision_materials` for the course/topic and `moodle_get_course_learning_objectives`.
2. Call `moodle_get_file` for any additional pages/slides needed so no key section is skipped.
3. Synthesise into the 9-part revision structure above with explicit source citations throughout.

## Error Handling & Integrity
- If a file cannot be downloaded or extracted, list it under **Unprocessed Sources** and do not guess its contents.
- Clearly mark any supplementary explanations not in Moodle as `[External Reference]`.

See [references/revision-template.md](references/revision-template.md) and [examples/comprehensive-guide.md](examples/comprehensive-guide.md).
