import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true } as dotenv.DotenvConfigOptions);

export const LogLevelSchema = z.enum(["debug", "info", "warn", "error", "silent"]);
export type LogLevel = z.infer<typeof LogLevelSchema>;

export const TransportSchema = z.enum(["stdio", "http"]);
export type TransportMode = z.infer<typeof TransportSchema>;

export const AuthModeSchema = z.enum(["auto", "token", "session"]);
export type AuthMode = z.infer<typeof AuthModeSchema>;

/**
 * Normalizes a MoodleSession cookie value.
 * Accepts either a raw session value (e.g. "abc12345...") or a cookie pair
 * (e.g. "MoodleSession=abc12345..." or "MoodleSessionumspectrum=abc12345...").
 */
export function normalizeSessionCookie(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.includes("=")) {
    return trimmed;
  }
  return `MoodleSession=${trimmed}`;
}

const ConfigSchema = z
  .object({
    moodleBaseUrl: z
      .string()
      .trim()
      .min(1, "MOODLE_BASE_URL is required")
      .url("MOODLE_BASE_URL must be a valid HTTP/HTTPS URL")
      .refine(
        (url) => url.startsWith("https://") || url.startsWith("http://"),
        "MOODLE_BASE_URL must use http:// or https://"
      )
      .transform((url) =>
        url.replace(/\/+$/, "").replace(/\/webservice\/rest\/server\.php$/, "")
      ),
    moodleToken: z
      .string()
      .trim()
      .optional()
      .default("")
      .refine(
        (val) => val === "" || val.length >= 8,
        "MOODLE_TOKEN must be at least 8 characters when provided"
      ),
    moodleSessionCookie: z
      .string()
      .trim()
      .optional()
      .transform((val) => normalizeSessionCookie(val))
      .refine((val) => {
        if (!val) return true;
        const eqIdx = val.indexOf("=");
        const cookieVal = eqIdx >= 0 ? val.slice(eqIdx + 1).trim() : val;
        return cookieVal.length >= 8;
      }, "MOODLE_SESSION_COOKIE must contain a valid MoodleSession value (at least 8 characters)"),
    authMode: AuthModeSchema.default("auto"),
    moodleDefaultFormat: z.enum(["json", "xml"]).default("json"),
    requestTimeoutMs: z.coerce.number().int().min(1000).max(300000).default(30000),
    logLevel: LogLevelSchema.default("info"),
    maxFileSizeBytes: z.coerce.number().int().min(1024).max(104857600).default(26214400),
    defaultTimezone: z.string().trim().min(1).default("UTC"),
    mcpTransport: TransportSchema.default("stdio"),
    mcpHttpPort: z.coerce.number().int().min(1).max(65535).default(3000),
    mcpHttpHost: z.string().trim().min(1).default("127.0.0.1"),
    cacheDir: z.string().trim().min(1).default(".moodle-cache"),
    cacheTtlMs: z.coerce.number().int().min(0).max(2592000000).default(86400000),
    cacheMaxBytes: z.coerce.number().int().min(1048576).max(2147483648).default(104857600),
  })
  .superRefine((data, ctx) => {
    const hasToken = data.moodleToken.length >= 8;
    const hasSession = Boolean(data.moodleSessionCookie);

    if (data.authMode === "token" && !hasToken) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["moodleToken"],
        message: "MOODLE_TOKEN is required when MOODLE_AUTH_MODE=token",
      });
    } else if (data.authMode === "session" && !hasSession) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["moodleSessionCookie"],
        message: "MOODLE_SESSION_COOKIE is required when MOODLE_AUTH_MODE=session",
      });
    } else if (!hasToken && !hasSession) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["moodleToken"],
        message:
          "MOODLE_TOKEN is required (or provide MOODLE_SESSION_COOKIE for read-only browser session fallback)",
      });
    }
  });

export interface AppConfig {
  moodleBaseUrl: string;
  moodleToken: string;
  moodleSessionCookie?: string;
  authMode?: AuthMode;
  moodleDefaultFormat: "json" | "xml";
  requestTimeoutMs: number;
  logLevel: LogLevel;
  maxFileSizeBytes: number;
  defaultTimezone: string;
  mcpTransport: TransportMode;
  mcpHttpPort: number;
  mcpHttpHost: string;
  cacheDir?: string;
  cacheTtlMs?: number;
  cacheMaxBytes?: number;
}

export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}

/**
 * Returns all configured sensitive secrets (token + session cookie) for redaction.
 */
export function getConfigSecrets(config: Partial<AppConfig>): string[] {
  const secrets: string[] = [];
  if (config.moodleToken) secrets.push(config.moodleToken);
  if (config.moodleSessionCookie) secrets.push(config.moodleSessionCookie);
  return secrets;
}

/**
 * Loads and validates configuration from environment variables.
 * Never includes the raw MOODLE_TOKEN or MOODLE_SESSION_COOKIE in any error message.
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const raw = {
    moodleBaseUrl: env.MOODLE_BASE_URL,
    moodleToken: env.MOODLE_TOKEN ?? "",
    moodleSessionCookie: env.MOODLE_SESSION_COOKIE,
    authMode: env.MOODLE_AUTH_MODE || "auto",
    moodleDefaultFormat: env.MOODLE_DEFAULT_FORMAT || "json",
    requestTimeoutMs: env.REQUEST_TIMEOUT || "30000",
    logLevel: env.LOG_LEVEL || "info",
    maxFileSizeBytes: env.MAX_FILE_SIZE_BYTES || "26214400",
    defaultTimezone: env.DEFAULT_TIMEZONE || "UTC",
    mcpTransport: env.MCP_TRANSPORT || "stdio",
    mcpHttpPort: env.MCP_HTTP_PORT || "3000",
    mcpHttpHost: env.MCP_HTTP_HOST || "127.0.0.1",
    cacheDir: env.MOODLE_CACHE_DIR || ".moodle-cache",
    cacheTtlMs: env.MOODLE_CACHE_TTL_MS ?? "86400000",
    cacheMaxBytes: env.MOODLE_CACHE_MAX_BYTES ?? "104857600",
  };

  const result = ConfigSchema.safeParse(raw);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new ConfigurationError(`Invalid configuration: ${issues}`);
  }

  return result.data;
}
