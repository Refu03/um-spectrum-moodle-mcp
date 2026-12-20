import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";

dotenv.config({ quiet: true } as dotenv.DotenvConfigOptions);

const ROOT = process.cwd();
const SKILLS_DIR = path.join(ROOT, "moodle-study-skills");
const TOOLS_DIR = path.join(ROOT, "src", "tools");
const RESOURCES_DIR = path.join(ROOT, "src", "resources");
const PROMPTS_DIR = path.join(ROOT, "src", "prompts");
const README_PATH = path.join(ROOT, "README.md");

const EXPECTED_SKILLS = [
  "moodle-study-orchestrator",
  "moodle-course-explorer",
  "moodle-lecture-analyst",
  "moodle-topic-researcher",
  "mathematical-tutor",
  "assignment-assistant",
  "coursework-planner",
  "exam-preparation",
  "quiz-generator",
  "active-recall-coach",
  "flashcard-creator",
  "revision-notes-builder",
  "spaced-repetition-coach",
  "personal-study-planner",
  "academic-deadline-monitor",
  "grade-performance-analyst",
  "lecturer-feedback-analyst",
  "academic-writing-assistant",
  "cross-course-knowledge-integrator",
  "weekly-academic-reviewer",
];

function collectRegisteredToolNames(): Set<string> {
  const names = new Set<string>();
  const files = fs.readdirSync(TOOLS_DIR).filter((f) => f.endsWith(".ts"));
  for (const file of files) {
    const content = fs.readFileSync(path.join(TOOLS_DIR, file), "utf8");
    const matches = content.matchAll(
      /registerTool\(\s*["'`]((?:moodle|local)_[a-z0-9_]+)["'`]/g
    );
    for (const m of matches) {
      names.add(m[1]);
    }
  }
  return names;
}

function collectRegisteredResources(): { exact: Set<string>; templates: RegExp[] } {
  const exact = new Set<string>();
  const templates: RegExp[] = [];
  if (!fs.existsSync(RESOURCES_DIR)) return { exact, templates };

  const files = fs.readdirSync(RESOURCES_DIR).filter((f) => f.endsWith(".ts"));
  for (const file of files) {
    const content = fs.readFileSync(path.join(RESOURCES_DIR, file), "utf8");
    const uriMatches = content.matchAll(/["'`](moodle:\/\/[^"'`\s]+)["'`]/g);
    for (const m of uriMatches) {
      const uri = m[1];
      exact.add(uri);
      if (uri.includes("{")) {
        const pattern =
          "^" +
          uri
            .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
            .replace(/\\\{[^}]+\\\}/g, "[^/]+") +
          "$";
        templates.push(new RegExp(pattern));
      }
    }
  }
  return { exact, templates };
}

function collectRegisteredPromptNames(): Set<string> {
  const names = new Set<string>();
  if (!fs.existsSync(PROMPTS_DIR)) return names;

  const files = fs.readdirSync(PROMPTS_DIR).filter((f) => f.endsWith(".ts"));
  for (const file of files) {
    const content = fs.readFileSync(path.join(PROMPTS_DIR, file), "utf8");
    const matches = content.matchAll(/registerPrompt\(\s*["'`]([a-z0-9_]+)["'`]/g);
    for (const m of matches) {
      names.add(m[1]);
    }
  }
  return names;
}

function isValidResourceUri(
  uri: string,
  registered: { exact: Set<string>; templates: RegExp[] }
): boolean {
  if (registered.exact.has(uri)) return true;
  return registered.templates.some((re) => re.test(uri));
}

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full));
    } else {
      out.push(full);
    }
  }
  return out;
}

function parseFrontmatter(markdown: string): { name?: string; description?: string } | null {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;

  const yaml = match[1];
  const nameMatch = yaml.match(/^name:\s*(.+)$/m);
  const descMatch = yaml.match(/^description:\s*(.+)$/m);
  return {
    name: nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, "") : undefined,
    description: descMatch ? descMatch[1].trim().replace(/^["']|["']$/g, "") : undefined,
  };
}

function main(): void {
  const errors: string[] = [];

  if (!fs.existsSync(SKILLS_DIR)) {
    console.error(`Missing directory: ${SKILLS_DIR}`);
    process.exit(1);
  }

  // 1. Check exactly 20 skill directories
  const dirEntries = fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  if (dirEntries.length !== 20) {
    errors.push(`Expected exactly 20 skill directories, found ${dirEntries.length}.`);
  }

  for (const expected of EXPECTED_SKILLS) {
    if (!dirEntries.includes(expected)) {
      errors.push(`Missing expected skill directory: ${expected}`);
    }
  }

  const validTools = collectRegisteredToolNames();
  const validResources = collectRegisteredResources();
  const validPrompts = collectRegisteredPromptNames();
  const seenNames = new Set<string>();
  const readmeContent = fs.existsSync(README_PATH)
    ? fs.readFileSync(README_PATH, "utf8")
    : "";

  const liveToken = process.env.MOODLE_TOKEN;
  const liveSession = process.env.MOODLE_SESSION_COOKIE;
  const placeholderRegex = /\b(TODO|TBD|FIXME|lorem ipsum)\b|\[insert\s+[^\]]+\]/i;

  const validateMarkdownReferences = (scopeLabel: string, filePath: string, text: string) => {
    // Check referenced moodle_* and local_* tools
    const toolRefs = text.matchAll(/\b((?:moodle|local)_[a-z0-9_]+)\b/g);
    for (const m of toolRefs) {
      if (!validTools.has(m[1])) {
        errors.push(`${scopeLabel}: References unknown MCP tool '${m[1]}' in ${filePath}`);
      }
    }

    // Check referenced moodle:// resource URIs
    const resourceRefs = text.matchAll(/moodle:\/\/[A-Za-z0-9_{}\/\-]+/g);
    for (const m of resourceRefs) {
      const uri = m[0].replace(/[.,;:]+$/, "");
      if (!isValidResourceUri(uri, validResources)) {
        errors.push(
          `${scopeLabel}: References unknown MCP resource URI '${uri}' in ${filePath}`
        );
      }
    }

    // Check explicit MCP prompt references like `prompt: <name>` or `prompts: \`...\``
    const promptRefs = text.matchAll(/\bprompt\s+`([a-z0-9_]+)`/gi);
    for (const m of promptRefs) {
      if (!validPrompts.has(m[1])) {
        errors.push(
          `${scopeLabel}: References unknown MCP prompt '${m[1]}' in ${filePath}`
        );
      }
    }

    // Check no secrets
    if (liveToken && liveToken.length >= 8 && text.includes(liveToken)) {
      errors.push(`${scopeLabel}: Live MOODLE_TOKEN leaked in ${filePath}`);
    }
    if (liveSession && liveSession.length >= 8 && text.includes(liveSession)) {
      errors.push(`${scopeLabel}: Live MOODLE_SESSION_COOKIE leaked in ${filePath}`);
    }
    if (/wstoken=[a-zA-Z0-9]{16,}/.test(text)) {
      errors.push(`${scopeLabel}: Hardcoded wstoken detected in ${filePath}`);
    }
    if (/MoodleSession=[a-zA-Z0-9]{16,}/.test(text)) {
      errors.push(`${scopeLabel}: Hardcoded MoodleSession cookie detected in ${filePath}`);
    }

    // Check no placeholders
    if (placeholderRegex.test(text)) {
      errors.push(`${scopeLabel}: Placeholder text detected in ${filePath}`);
    }
  };

  // Validate top-level catalogue/mapping markdown docs inside moodle-study-skills/
  for (const topFile of fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((d) => d.isFile() && d.name.endsWith(".md"))) {
    const full = path.join(SKILLS_DIR, topFile.name);
    const text = fs.readFileSync(full, "utf8");
    validateMarkdownReferences("moodle-study-skills", topFile.name, text);
  }

  for (const dirName of dirEntries) {
    const skillPath = path.join(SKILLS_DIR, dirName);
    const skillMdPath = path.join(skillPath, "SKILL.md");

    // 2. Check SKILL.md exists
    if (!fs.existsSync(skillMdPath)) {
      errors.push(`${dirName}: Missing SKILL.md`);
      continue;
    }

    const mdContent = fs.readFileSync(skillMdPath, "utf8");
    // 3. Valid YAML frontmatter
    const fm = parseFrontmatter(mdContent);
    if (!fm) {
      errors.push(`${dirName}: Missing or invalid YAML frontmatter in SKILL.md`);
    } else {
      // 4. Unique name matching directory
      if (!fm.name) {
        errors.push(`${dirName}: Missing 'name' in frontmatter`);
      } else {
        if (fm.name !== dirName) {
          errors.push(`${dirName}: Frontmatter name '${fm.name}' does not match directory name`);
        }
        if (seenNames.has(fm.name)) {
          errors.push(`${dirName}: Duplicate skill name '${fm.name}'`);
        }
        seenNames.add(fm.name);
      }

      // 5. Non-empty activation description
      if (!fm.description || fm.description.length < 20) {
        errors.push(`${dirName}: Missing or too-short 'description' in frontmatter`);
      }
    }

    // 6, 7, 8. Check all files inside the skill directory
    const allFiles = walkFiles(skillPath);
    for (const filePath of allFiles) {
      const text = fs.readFileSync(filePath, "utf8");
      if (text.trim().length === 0) {
        errors.push(`${dirName}: Empty file ${path.relative(skillPath, filePath)}`);
      }
      validateMarkdownReferences(dirName, path.relative(skillPath, filePath), text);
    }

    // 9. Documented in main README.md
    if (!readmeContent.includes(dirName)) {
      errors.push(`${dirName}: Not documented in README.md`);
    }
  }

  if (errors.length > 0) {
    console.error("Skill validation FAILED:\n");
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(`Skill validation PASSED:`);
  console.log(`  - Verified ${dirEntries.length} skill directories & SKILL.md files`);
  console.log(`  - Verified ${validTools.size} registered MCP tool names`);
  console.log(`  - Verified ${validResources.exact.size} registered MCP resource URIs/templates`);
  console.log(`  - Verified ${validPrompts.size} registered MCP prompt names`);
  console.log(`  - Verified zero secrets, zero placeholders, and full README.md coverage`);
}

main();
