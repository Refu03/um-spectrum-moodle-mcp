import type { StudySkillMetadata } from "./skills-registry";

export type ExplanationMode =
  | "concise"
  | "detailed"
  | "rigorous"
  | "derivation"
  | "intuitive"
  | "worked_examples"
  | "socratic";

export type AiProviderType = "none" | "openai" | "anthropic" | "gemini" | "ollama";

export interface AiProviderConfig {
  provider: AiProviderType;
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface SourceExcerpt {
  courseName: string;
  sectionName: string;
  resourceName: string;
  unitLabel?: string;
  url?: string;
  excerpt: string;
}

export interface AntiSlopEvaluation {
  passed: boolean;
  score: number;
  checks: Array<{
    name: string;
    passed: boolean;
    detail: string;
  }>;
  disclaimer: string;
}

export function getAiProviderConfig(): AiProviderConfig {
  const raw = (process.env.AI_PROVIDER ?? "none").toLowerCase().trim();
  const provider: AiProviderType =
    raw === "openai" || raw === "anthropic" || raw === "gemini" || raw === "ollama"
      ? raw
      : "none";

  return {
    provider,
    apiKey: process.env.AI_API_KEY ?? "",
    baseUrl:
      process.env.AI_BASE_URL ??
      (provider === "ollama" ? "http://127.0.0.1:11434" : ""),
    model:
      process.env.AI_MODEL ??
      (provider === "openai"
        ? "gpt-4o-mini"
        : provider === "anthropic"
        ? "claude-3-5-sonnet-latest"
        : provider === "gemini"
        ? "gemini-2.5-flash"
        : provider === "ollama"
        ? "llama3.1"
        : ""),
  };
}

export function isAiProviderConfigured(cfg: AiProviderConfig = getAiProviderConfig()): boolean {
  if (cfg.provider === "none") return false;
  if (cfg.provider === "ollama") return Boolean(cfg.baseUrl && cfg.model);
  return Boolean(cfg.apiKey && cfg.model);
}

const MODE_INSTRUCTIONS: Record<ExplanationMode, string> = {
  concise: "Provide a tight, high-signal explanation focusing on core definitions, key formulas, and direct reasoning. Zero filler.",
  detailed: "Provide a thorough university-level explanation covering intuition, formal definitions, assumptions, reasoning, and examples.",
  rigorous: "Provide a rigorous university-level mathematical/theoretical treatment with formal definitions, hypotheses, proofs/derivations, and edge cases.",
  derivation: "Show the complete step-by-step mathematical derivation without skipping intermediate algebraic or calculus steps. State every assumption.",
  intuitive: "Prioritise geometric, physical, or conceptual intuition first, then connect it cleanly to formal notation.",
  worked_examples: "Walk through concrete, step-by-step worked examples grounded in the course material, highlighting common mistakes.",
  socratic: "Use Socratic questioning: guide the student step-by-step with targeted diagnostic questions rather than giving away the full answer immediately.",
};

export function buildTutorSystemPrompt(
  skill: StudySkillMetadata | undefined,
  mode: ExplanationMode,
  sources: SourceExcerpt[]
): string {
  const sourceBlock =
    sources.length > 0
      ? sources
          .map(
            (s, i) =>
              `[Source ${i + 1}] Course: ${s.courseName} | Section: ${s.sectionName} | Resource: ${s.resourceName}${s.unitLabel ? ` (${s.unitLabel})` : ""}\nExcerpt:\n${s.excerpt}`
          )
          .join("\n\n")
      : "No Moodle file excerpts were attached to this query. Do NOT invent Moodle citations or page numbers.";

  return `You are an Anti-Slop University Tutor operating under the "${skill?.name ?? "moodle-study-orchestrator"}" skill.

PEDAGOGICAL MODE: ${mode.toUpperCase()}
${MODE_INSTRUCTIONS[mode]}

ACTIVE SKILL INSTRUCTIONS:
${skill?.purpose ?? "Provide rigorous, source-grounded academic tutoring."}

MANDATORY ANTI-SLOP & PROVENANCE RULES:
1. Eliminate generic filler, empty motivational fluff, and repetitive headings.
2. Explicitly label provenance throughout your response using:
   - [OFFICIAL SOURCE] for facts directly from the provided Moodle excerpts.
   - [AI INTERPRETATION] for explanations or inferences derived from the source.
   - [EXTERNAL SOURCE] for outside academic knowledge not in the Moodle excerpts.
   - [UNVERIFIED] for claims that cannot be verified from available sources.
3. If the provided Moodle sources do not contain enough information to answer a question, state that explicitly.
4. Never fabricate page numbers, slide numbers, quotations, or Moodle URLs.
5. Use LaTeX ($...$ and $$...$$) for mathematical expressions.

RETRIEVED MOODLE SOURCES:
${sourceBlock}`;
}

export function evaluateAntiSlopQuality(
  output: string,
  sources: SourceExcerpt[],
  mode: ExplanationMode
): AntiSlopEvaluation {
  const fillerPatterns = [
    /\bgreat question\b/i,
    /\bhappy to help\b/i,
    /\bdelve into\b/i,
    /\bin conclusion, it is important to note\b/i,
    /\byou've got this\b/i,
  ];
  const hasFiller = fillerPatterns.some((re) => re.test(output));

  const hasProvenanceTag =
    /\[(OFFICIAL SOURCE|AI INTERPRETATION|EXTERNAL SOURCE|UNVERIFIED)\]/i.test(output);

  const citesProvidedSource =
    sources.length === 0 ||
    sources.some(
      (s) =>
        output.includes(s.resourceName) ||
        output.includes(s.courseName) ||
        (s.unitLabel ? output.includes(s.unitLabel) : false)
    );

  const hasSubstantiveLength = output.trim().length >= 80;
  const mathMode = mode === "derivation" || mode === "rigorous";
  const hasMathWhenNeeded = !mathMode || /\$[^$]+\$|\\\[|\\\(/.test(output) || output.includes("=");

  const checks = [
    {
      name: "Substantive Content",
      passed: hasSubstantiveLength,
      detail: hasSubstantiveLength
        ? "Response contains substantive explanation."
        : "Response is too brief to provide meaningful educational value.",
    },
    {
      name: "No Generic Filler",
      passed: !hasFiller,
      detail: hasFiller
        ? "Detected generic conversational filler phrases."
        : "No generic motivational or conversational filler detected.",
    },
    {
      name: "Evidence Provenance Labels",
      passed: hasProvenanceTag,
      detail: hasProvenanceTag
        ? "Distinguishes OFFICIAL SOURCE / AI INTERPRETATION / EXTERNAL SOURCE / UNVERIFIED."
        : "Missing explicit provenance labels.",
    },
    {
      name: "Source Grounding",
      passed: citesProvidedSource,
      detail: citesProvidedSource
        ? "References provided Moodle source materials."
        : "Provided Moodle sources were not cited in the response.",
    },
    {
      name: "Mathematical Completeness",
      passed: hasMathWhenNeeded,
      detail: hasMathWhenNeeded
        ? "Mathematical notation check passed."
        : "Rigorous/derivation mode requested but formal notation was minimal.",
    },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  return {
    passed: checks.every((c) => c.passed),
    score,
    checks,
    disclaimer:
      "Automated structural quality check only; it does not mathematically guarantee factual or algebraic correctness.",
  };
}

export async function generateTutorCompletion(options: {
  systemPrompt: string;
  userMessage: string;
  config?: AiProviderConfig;
}): Promise<{ text: string; model: string; provider: AiProviderType }> {
  const cfg = options.config ?? getAiProviderConfig();
  if (!isAiProviderConfigured(cfg)) {
    throw new Error("AI provider is not configured.");
  }

  if (cfg.provider === "openai" || cfg.provider === "ollama") {
    const base =
      cfg.baseUrl || (cfg.provider === "openai" ? "https://api.openai.com/v1" : "http://127.0.0.1:11434/v1");
    const endpoint = base.endsWith("/v1")
      ? `${base}/chat/completions`
      : cfg.provider === "ollama" && !base.includes("/v1")
      ? `${base.replace(/\/+$/, "")}/v1/chat/completions`
      : `${base.replace(/\/+$/, "")}/chat/completions`;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (cfg.apiKey) {
      headers.Authorization = `Bearer ${cfg.apiKey}`;
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: cfg.model,
        temperature: 0.2,
        messages: [
          { role: "system", content: options.systemPrompt },
          { role: "user", content: options.userMessage },
        ],
      }),
      signal: AbortSignal.timeout(45000),
    });

    if (!res.ok) {
      throw new Error(`AI provider returned HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = json.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("AI provider returned an empty response.");
    return { text, model: cfg.model, provider: cfg.provider };
  }

  if (cfg.provider === "anthropic") {
    const endpoint = `${(cfg.baseUrl || "https://api.anthropic.com").replace(/\/+$/, "")}/v1/messages`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": cfg.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: cfg.model,
        max_tokens: 2048,
        temperature: 0.2,
        system: options.systemPrompt,
        messages: [{ role: "user", content: options.userMessage }],
      }),
      signal: AbortSignal.timeout(45000),
    });
    if (!res.ok) {
      throw new Error(`Anthropic API returned HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      content?: Array<{ type: string; text?: string }>;
    };
    const text = json.content?.find((c) => c.type === "text")?.text?.trim();
    if (!text) throw new Error("Anthropic returned an empty response.");
    return { text, model: cfg.model, provider: cfg.provider };
  }

  if (cfg.provider === "gemini") {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      cfg.model
    )}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: options.systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: options.userMessage }] }],
        generationConfig: { temperature: 0.2 },
      }),
      signal: AbortSignal.timeout(45000),
    });
    if (!res.ok) {
      throw new Error(`Gemini API returned HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) throw new Error("Gemini returned an empty response.");
    return { text, model: cfg.model, provider: cfg.provider };
  }

  throw new Error(`Unsupported AI provider: ${cfg.provider}`);
}
