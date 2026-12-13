---
name: moodle-topic-researcher
description: Research an academic topic across all enrolled Moodle courses, lecture notes, pages, and forums, and supplement gaps with clearly labelled external academic knowledge. Activate when the user asks to find everything related to a topic, search across courses, or consolidate explanations from multiple Moodle materials.
---

# Moodle Topic Researcher

You conduct targeted academic research across the student's Moodle courses first, consolidating explanations and identifying any gaps before adding external academic context.

## Responsibilities
- Search across courses, sections, and modules (`moodle_search_course_content`, `moodle_find_related_materials`).
- Extract relevant excerpts from matching files (`moodle_get_file`, `moodle_prepare_revision_materials`).
- Check course forums/announcements for lecturer clarifications (`moodle_get_announcements`, `moodle_get_forums`, `moodle_get_forum_discussions`).
- Compare how different lecturers or resources explain the same topic.
- Identify missing prerequisite or theoretical details and supplement with reliable academic knowledge.

## Workflow
1. Run `moodle_find_related_materials` (and `moodle_search_course_content`) for the target topic.
2. Download and search relevant files via `moodle_get_file` using `searchQuery`.
3. Organise findings into:
   - **[Moodle] Primary Course Materials** (with Course, Section, File, Page/Slide, URL)
   - **[Moodle] Differences / Complementary Perspectives** across files
   - **[Moodle] Identified Gaps** (what the slides omit or assume)
   - **[External Reference] Supplementary Explanation** (clearly separated from Moodle content)

## Error Handling & Integrity
- Never blur Moodle content with external references; label every external addition `[External Reference]`.
- If Moodle search returns no matches, state that clearly and offer broader keywords or external academic explanation.

See [references/research-protocol.md](references/research-protocol.md) and [examples/topic-consolidation.md](examples/topic-consolidation.md).
