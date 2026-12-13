import type { MoodleCourseSection } from "@moodle-core/moodle/types.js";
import { htmlToPlainText } from "@moodle-core/moodle/validators.js";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildTutorSystemPrompt,
  evaluateAntiSlopQuality,
  generateTutorCompletion,
  getAiProviderConfig,
  isAiProviderConfigured,
  type SourceExcerpt,
} from "@/lib/ai-provider";
import { getDb } from "@/lib/db";
import { documentCache, studyEvents } from "@/lib/db/schema";
import { getMoodleService } from "@/lib/moodle-service";
import { routeStudySkill } from "@/lib/skills-registry";

const TutorRequestSchema = z.object({
  message: z.string().trim().min(1),
  courseId: z.number().int().positive().optional(),
  courseName: z.string().optional(),
  skillName: z.string().optional(),
  mode: z
    .enum([
      "concise",
      "detailed",
      "rigorous",
      "derivation",
      "intuitive",
      "worked_examples",
      "socratic",
    ])
    .default("rigorous"),
  selectedExcerpts: z
    .array(
      z.object({
        courseName: z.string(),
        sectionName: z.string(),
        resourceName: z.string(),
        unitLabel: z.string().optional(),
        url: z.string().optional(),
        excerpt: z.string(),
      })
    )
    .optional(),
});

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = TutorRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.message }, { status: 400 });
  }

  const { message, courseId, courseName, skillName, mode, selectedExcerpts } = parsed.data;
  const skill = routeStudySkill(message, skillName);
  const db = getDb();
  const now = Math.floor(Date.now() / 1000);

  // Gather sources: user-selected passages + cached extracted docs + Moodle section matches
  const sources: SourceExcerpt[] = [...(selectedExcerpts ?? [])];

  if (sources.length < 4) {
    const terms = message
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 3);

    const cachedDocs = db.select().from(documentCache).all();
    for (const doc of cachedDocs) {
      if (courseId && doc.courseId && doc.courseId !== courseId) continue;
      const units = JSON.parse(doc.unitsJson || "[]") as Array<{
        label: string;
        text: string;
      }>;
      for (const u of units) {
        const lower = u.text.toLowerCase();
        if (terms.some((t) => lower.includes(t))) {
          sources.push({
            courseName: doc.courseName ?? courseName ?? "Moodle Course",
            sectionName: doc.sectionName ?? "Course Material",
            resourceName: doc.filename,
            unitLabel: u.label,
            url: doc.fileUrl,
            excerpt: u.text.slice(0, 1200),
          });
          if (sources.length >= 5) break;
        }
      }
      if (sources.length >= 5) break;
    }
  }

  // Fallback to live Moodle section metadata if no cached file chunks matched
  const moodle = getMoodleService();
  if (sources.length === 0 && moodle.configured && courseId) {
    try {
      const sections = await moodle.client.call<MoodleCourseSection[]>(
        "core_course_get_contents",
        { courseid: courseId }
      );
      const terms = message
        .toLowerCase()
        .split(/\s+/)
        .filter((t) => t.length >= 3);

      for (const sec of Array.isArray(sections) ? sections : []) {
        for (const mod of sec.modules ?? []) {
          const hay = `${sec.name} ${mod.name} ${htmlToPlainText(mod.description)}`.toLowerCase();
          if (terms.some((t) => hay.includes(t))) {
            sources.push({
              courseName: courseName ?? `Course ${courseId}`,
              sectionName: sec.name,
              resourceName: mod.name,
              url: mod.url ?? undefined,
              excerpt: htmlToPlainText(mod.description) || `Moodle ${mod.modname}: ${mod.name}`,
            });
            if (sources.length >= 4) break;
          }
        }
        if (sources.length >= 4) break;
      }
    } catch {
      // Proceed cleanly with whatever sources are available
    }
  }

  db.insert(studyEvents)
    .values({
      eventType: "tutor_query",
      courseId: courseId ?? null,
      topic: skill?.name ?? "orchestrator",
      metadataJson: JSON.stringify({ mode, queryLength: message.length, sourceCount: sources.length }),
      createdAt: now,
    })
    .run();

  const aiConfig = getAiProviderConfig();
  if (!isAiProviderConfigured(aiConfig)) {
    return NextResponse.json({
      aiConfigured: false,
      provider: aiConfig.provider,
      routedSkill: skill
        ? { name: skill.name, title: skill.title, mcpTools: skill.mcpTools }
        : null,
      mode,
      sources,
      answer: null,
      qualityGate: null,
      message:
        "No server-side AI provider is configured (AI_PROVIDER=none). Retrieved Moodle sources and routed skill workflow are shown below; configure an AI provider in .env (OpenAI, Anthropic, Gemini, or local Ollama) to enable AI-generated tutoring responses.",
    });
  }

  try {
    const systemPrompt = buildTutorSystemPrompt(skill, mode, sources);
    let completion = await generateTutorCompletion({
      systemPrompt,
      userMessage: message,
      config: aiConfig,
    });

    let qualityGate = evaluateAntiSlopQuality(completion.text, sources, mode);

    // Request one automatic revision if the quality gate fails
    if (!qualityGate.passed) {
      const failedReasons = qualityGate.checks
        .filter((c) => !c.passed)
        .map((c) => `${c.name}: ${c.detail}`)
        .join("; ");

      completion = await generateTutorCompletion({
        systemPrompt,
        userMessage: `${message}\n\n[QUALITY REVISION REQUIRED: Previous draft failed checks (${failedReasons}). Revise strictly with [OFFICIAL SOURCE] / [AI INTERPRETATION] / [EXTERNAL SOURCE] / [UNVERIFIED] labels, cite the provided sources, and remove any filler.]`,
        config: aiConfig,
      });
      qualityGate = evaluateAntiSlopQuality(completion.text, sources, mode);
    }

    return NextResponse.json({
      aiConfigured: true,
      provider: completion.provider,
      model: completion.model,
      routedSkill: skill
        ? { name: skill.name, title: skill.title, mcpTools: skill.mcpTools }
        : null,
      mode,
      sources,
      answer: completion.text,
      qualityGate,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : "AI tutor generation failed",
        routedSkill: skill ? { name: skill.name, title: skill.title } : null,
        sources,
      },
      { status: 502 }
    );
  }
}
