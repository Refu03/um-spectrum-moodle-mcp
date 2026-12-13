# Orchestrator Routing & Fallback Guide

## Multi-Skill Request Patterns
1. **"What should I focus on this week?"**
   - Tools: `moodle_get_study_dashboard`, `moodle_get_overdue_assignments`, `moodle_analyse_academic_performance`
   - Follow-up skills: `academic-deadline-monitor`, `weekly-academic-reviewer`, `personal-study-planner`
2. **"Teach me Week 4 of Calculus and quiz me."**
   - Tools: `moodle_search_courses`, `moodle_get_weekly_study_overview`, `moodle_get_file`
   - Follow-up skills: `moodle-lecture-analyst`, `mathematical-tutor`, `active-recall-coach`
3. **"Help me prepare for my Statistics assignment."**
   - Tools: `moodle_get_assignments`, `moodle_get_assignment_details`, `moodle_find_related_materials`
   - Follow-up skills: `assignment-assistant`, `coursework-planner`

## Native Chaining Fallback
When the host AI client cannot automatically switch skills:
- Execute the needed MCP tools directly in the current turn.
- Apply the target skill's methodology (cite sources, keep grades honest, respect timezones).
- Explicitly mention the specialised skill name if the user wants a dedicated deep-dive session.
