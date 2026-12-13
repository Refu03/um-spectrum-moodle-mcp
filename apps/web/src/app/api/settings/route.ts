import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getAiProviderConfig, isAiProviderConfigured } from "@/lib/ai-provider";
import { getDb, getDbPath } from "@/lib/db";
import { appSettings, flashcards, practiceSessions, studyNotes, studyPlans } from "@/lib/db/schema";
import { getMoodleService } from "@/lib/moodle-service";

const UpdateSettingsSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).optional(),
  defaultExplanationMode: z
    .enum(["concise", "detailed", "rigorous", "derivation", "intuitive", "worked_examples", "socratic"])
    .optional(),
});

export async function GET() {
  const db = getDb();
  const rows = db.select().from(appSettings).all();
  const prefs: Record<string, string> = {};
  for (const r of rows) {
    prefs[r.key] = r.value;
  }

  const moodle = getMoodleService();
  const ai = getAiProviderConfig();

  return NextResponse.json({
    preferences: {
      theme: prefs.theme ?? "light",
      defaultExplanationMode: prefs.defaultExplanationMode ?? "rigorous",
    },
    moodle: {
      configured: moodle.configured,
      baseUrl: moodle.configured ? moodle.config.moodleBaseUrl : null,
      tokenConfigured: moodle.configured,
      timezone: moodle.configured ? moodle.config.defaultTimezone : "UTC",
      error: moodle.configured ? null : moodle.error,
    },
    ai: {
      configured: isAiProviderConfigured(ai),
      provider: ai.provider,
      model: ai.model || null,
      baseUrl: ai.baseUrl || null,
      hasApiKey: Boolean(ai.apiKey),
      isLocal: ai.provider === "ollama",
    },
    storage: {
      dbPath: getDbPath(),
    },
  });
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));

  if (body.action === "test_moodle") {
    const moodle = getMoodleService(true);
    if (!moodle.configured) {
      return NextResponse.json({ ok: false, error: moodle.error }, { status: 400 });
    }
    try {
      const info = await moodle.discovery.getSiteInfo(true);
      return NextResponse.json({
        ok: true,
        sitename: info.sitename,
        release: info.release ?? null,
        fullname: info.fullname,
        canDownloadFiles: info.downloadfiles === 1,
        exposedFunctions: (info.functions ?? []).length,
      });
    } catch (err) {
      return NextResponse.json(
        { ok: false, error: err instanceof Error ? err.message : "Moodle connection test failed" },
        { status: 502 }
      );
    }
  }

  if (body.action === "export_backup") {
    const db = getDb();
    return NextResponse.json({
      exportedAt: new Date().toISOString(),
      notes: db.select().from(studyNotes).orderBy(desc(studyNotes.updatedAt)).all(),
      flashcards: db.select().from(flashcards).all(),
      practiceSessions: db.select().from(practiceSessions).all(),
      studyPlans: db.select().from(studyPlans).all(),
    });
  }

  const parsed = UpdateSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const db = getDb();
  const now = Math.floor(Date.now() / 1000);
  for (const [key, value] of Object.entries(parsed.data)) {
    if (value === undefined) continue;
    const existing = db.select().from(appSettings).where(eq(appSettings.key, key)).get();
    if (existing) {
      db.update(appSettings).set({ value: String(value), updatedAt: now }).where(eq(appSettings.key, key)).run();
    } else {
      db.insert(appSettings).values({ key, value: String(value), updatedAt: now }).run();
    }
  }

  return NextResponse.json({ ok: true });
}
