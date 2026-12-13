import fs from "node:fs";
import path from "node:path";

export interface StudySkillMetadata {
  name: string;
  description: string;
  title: string;
  purpose: string;
  responsibilities: string[];
  workflowSteps: string[];
  mcpTools: string[];
  references: string[];
  examples: string[];
  rawMarkdown: string;
}

function resolveSkillsDir(): string {
  const candidates = [
    path.resolve(process.cwd(), "moodle-study-skills"),
    path.resolve(process.cwd(), "..", "..", "moodle-study-skills"),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return candidates[0];
}

function parseFrontmatter(md: string): { name: string; description: string; body: string } {
  const match = md.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) return { name: "", description: "", body: md };
  const yaml = match[1];
  const name = yaml.match(/^name:\s*(.+)$/m)?.[1]?.trim().replace(/^["']|["']$/g, "") ?? "";
  const description =
    yaml.match(/^description:\s*(.+)$/m)?.[1]?.trim().replace(/^["']|["']$/g, "") ?? "";
  return { name, description, body: match[2] };
}

function extractSectionBullets(body: string, heading: string): string[] {
  const regex = new RegExp(`##\\s+${heading}[\\s\\S]*?(?=\\n##\\s+|$)`, "i");
  const section = body.match(regex)?.[0] ?? "";
  return section
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[-*\d.]+\s+/.test(l))
    .map((l) => l.replace(/^[-*\d.]+\s+/, "").trim())
    .slice(0, 10);
}

let cachedSkills: StudySkillMetadata[] | null = null;

export function listStudySkills(forceReload = false): StudySkillMetadata[] {
  if (cachedSkills && !forceReload) {
    return cachedSkills;
  }

  const skillsDir = resolveSkillsDir();
  if (!fs.existsSync(skillsDir)) {
    return [];
  }

  const dirs = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const skills: StudySkillMetadata[] = [];

  for (const dir of dirs) {
    const skillPath = path.join(skillsDir, dir);
    const skillMdPath = path.join(skillPath, "SKILL.md");
    if (!fs.existsSync(skillMdPath)) continue;

    const rawMarkdown = fs.readFileSync(skillMdPath, "utf8");
    const { name, description, body } = parseFrontmatter(rawMarkdown);
    const title = body.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? dir;

    const introPara =
      body
        .split(/\r?\n\r?\n/)
        .find((p) => p.trim() && !p.trim().startsWith("#"))
        ?.trim() ?? description;

    const mcpTools = Array.from(
      new Set(Array.from(rawMarkdown.matchAll(/\b(moodle_[a-z0-9_]+)\b/g)).map((m) => m[1]))
    );

    const refsDir = path.join(skillPath, "references");
    const references = fs.existsSync(refsDir)
      ? fs.readdirSync(refsDir).filter((f) => f.endsWith(".md"))
      : [];

    const exDir = path.join(skillPath, "examples");
    const examples = fs.existsSync(exDir)
      ? fs.readdirSync(exDir).filter((f) => f.endsWith(".md"))
      : [];

    skills.push({
      name: name || dir,
      description,
      title,
      purpose: introPara,
      responsibilities: extractSectionBullets(body, "Responsibilities"),
      workflowSteps: extractSectionBullets(body, "Workflow"),
      mcpTools,
      references,
      examples,
      rawMarkdown,
    });
  }

  cachedSkills = skills;
  return skills;
}

export function getStudySkill(skillName: string): StudySkillMetadata | undefined {
  return listStudySkills().find((s) => s.name === skillName);
}

/**
 * Deterministic server-side skill router matching user intent to one of the 20 skills.
 */
export function routeStudySkill(
  query: string,
  explicitSkill?: string
): StudySkillMetadata | undefined {
  if (explicitSkill) {
    const exact = getStudySkill(explicitSkill);
    if (exact) return exact;
  }

  const q = query.toLowerCase();
  const rules: Array<[RegExp, string]> = [
    [/\b(derive|derivation|proof|prove|theorem|equation|integral|derivative|eigen|calculus|matrix|probability|stochastic|black-scholes)\b/, "mathematical-tutor"],
    [/\b(flashcard|anki|card)\b/, "flashcard-creator"],
    [/\b(practice question|mcq|generate.*quiz|problem set|mock quiz)\b/, "quiz-generator"],
    [/\b(test me|quiz me|active recall|ask me)\b/, "active-recall-coach"],
    [/\b(revision note|study guide|comprehensive note)\b/, "revision-notes-builder"],
    [/\b(spaced repetition|review interval|retain|long-term)\b/, "spaced-repetition-coach"],
    [/\b(exam|midterm|final)\b/, "exam-preparation"],
    [/\b(feedback|comment|lost marks|grader)\b/, "lecturer-feedback-analyst"],
    [/\b(grade|gpa|percentage|weight|performance|score)\b/, "grade-performance-analyst"],
    [/\b(overdue|deadline|due|when is)\b/, "academic-deadline-monitor"],
    [/\b(coursework plan|milestone|break down.*assignment)\b/, "coursework-planner"],
    [/\b(assignment|rubric|brief|deliverable)\b/, "assignment-assistant"],
    [/\b(essay|draft|writing|citation|report structure)\b/, "academic-writing-assistant"],
    [/\b(schedule|timetable|time-block|study plan)\b/, "personal-study-planner"],
    [/\b(weekly review|this week|next week)\b/, "weekly-academic-reviewer"],
    [/\b(connect|across courses|interdisciplinary|relationship between)\b/, "cross-course-knowledge-integrator"],
    [/\b(slide|pdf|lecture note|compare lecture)\b/, "moodle-lecture-analyst"],
    [/\b(syllabus|outline|week \d+|enrolled|course overview)\b/, "moodle-course-explorer"],
    [/\b(search|find everything|research)\b/, "moodle-topic-researcher"],
  ];

  for (const [pattern, skillName] of rules) {
    if (pattern.test(q)) {
      return getStudySkill(skillName);
    }
  }

  return getStudySkill("moodle-study-orchestrator") ?? listStudySkills()[0];
}
