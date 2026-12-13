import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { evaluateAntiSlopQuality } from "../apps/web/src/lib/ai-provider.js";
import { getDb, getSqliteInstance } from "../apps/web/src/lib/db/index.js";
import { flashcards, studyNotes } from "../apps/web/src/lib/db/schema.js";
import { listStudySkills, routeStudySkill } from "../apps/web/src/lib/skills-registry.js";

describe("Web Study Skills Registry & Routing", () => {
  it("loads all 20 skills and routes mathematical and deadline queries accurately", () => {
    const skills = listStudySkills(true);
    expect(skills.length).toBe(20);

    expect(routeStudySkill("Derive the Black-Scholes PDE step by step")?.name).toBe(
      "mathematical-tutor"
    );
    expect(routeStudySkill("What assignments are overdue this week?")?.name).toBe(
      "academic-deadline-monitor"
    );
    expect(routeStudySkill("Create Anki flashcards for Week 3")?.name).toBe(
      "flashcard-creator"
    );
    expect(routeStudySkill("Help me study my courses")?.name).toBe(
      "moodle-study-orchestrator"
    );
  });
});

describe("Anti-Slop Content Quality Gate", () => {
  it("passes grounded, provenance-labelled responses and flags filler", () => {
    const sources = [
      {
        courseName: "SIM1002 Calculus I",
        sectionName: "Week 4",
        resourceName: "integration_by_parts.pdf",
        unitLabel: "Page 3",
        excerpt: "Formula: integral u dv = uv - integral v du.",
      },
    ];

    const good = evaluateAntiSlopQuality(
      "[OFFICIAL SOURCE] From SIM1002 Calculus I (integration_by_parts.pdf, Page 3), $\\int u\\,dv = uv - \\int v\\,du$.\n[AI INTERPRETATION] This follows directly from integrating the product rule $(uv)' = u'v + uv'$.",
      sources,
      "derivation"
    );
    expect(good.passed).toBe(true);
    expect(good.score).toBe(100);

    const sloppy = evaluateAntiSlopQuality(
      "Great question! Happy to help! You've got this! Integration by parts is super useful.",
      sources,
      "derivation"
    );
    expect(sloppy.passed).toBe(false);
    expect(sloppy.score).toBeLessThan(60);
  });
});

describe("Local SQLite Database Persistence", () => {
  it("creates tables and persists notes and flashcards locally", () => {
    const tmpDb = path.join(os.tmpdir(), `moodle-study-test-${Date.now()}.db`);
    process.env.SQLITE_DB_PATH = tmpDb;

    const db = getDb();
    const now = Math.floor(Date.now() / 1000);

    const note = db
      .insert(studyNotes)
      .values({
        topic: "Limits",
        title: "Epsilon-Delta Definition",
        contentMarkdown: "For every $\\epsilon > 0$, there exists $\\delta > 0$...",
        createdAt: now,
        updatedAt: now,
      })
      .returning()
      .get();

    expect(note.id).toBeGreaterThan(0);
    expect(note.title).toBe("Epsilon-Delta Definition");

    const card = db
      .insert(flashcards)
      .values({
        topic: "Limits",
        cardType: "definition",
        front: "State the $\\epsilon$-$\\delta$ limit definition.",
        back: "$0 < |x - a| < \\delta \\implies |f(x) - L| < \\epsilon$",
        sourceRef: "SIM1002 Week 1",
        createdAt: now,
      })
      .returning()
      .get();

    expect(card.id).toBeGreaterThan(0);
    expect(card.difficulty).toBe("new");

    try {
      getSqliteInstance().close();
      fs.unlinkSync(tmpDb);
    } catch {
      // Ignore cleanup lock on Windows if still open
    }
  });
});
