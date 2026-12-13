import { NextResponse } from "next/server";
import { getAiProviderConfig, isAiProviderConfigured } from "@/lib/ai-provider";
import { getDb, getDbPath } from "@/lib/db";
import { getMoodleService } from "@/lib/moodle-service";
import { listStudySkills } from "@/lib/skills-registry";

export async function GET() {
  getDb();
  const moodle = getMoodleService();
  const ai = getAiProviderConfig();
  const skills = listStudySkills();

  return NextResponse.json({
    ok: true,
    database: {
      connected: true,
      path: getDbPath(),
    },
    moodle: {
      configured: moodle.configured,
      baseUrl: moodle.configured ? moodle.config.moodleBaseUrl : null,
      timezone: moodle.configured ? moodle.config.defaultTimezone : "UTC",
      error: moodle.configured ? null : moodle.error,
    },
    ai: {
      configured: isAiProviderConfigured(ai),
      provider: ai.provider,
      model: ai.model || null,
      isLocalModel: ai.provider === "ollama",
    },
    skillsCount: skills.length,
  });
}
