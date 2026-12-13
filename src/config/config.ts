import dotenv from "dotenv";
import { z } from "zod";

dotenv.config({ quiet: true } as dotenv.DotenvConfigOptions);

export const LogLevelSchema = z.enum(["debug", "info", "warn", "error", "silent"]);
export type LogLevel = z.infer<typeof LogLevelSchema>;

export const TransportSchema = z.enum(["stdio", "http"]);
export type TransportMode = z.infer<typeof TransportSchema>;

const ConfigSchema = z.object({
  moodleBaseUrl: z
    .string()
    .trim()
    .min(1, "MOODLE_BASE_URL is required")
    .url("MOODLE_BASE_URL must be a valid HTTP/HTTPS URL")
    .refine(
      (url) => url.startsWith("https://") || url.startsWith("http://"),
      "MOODLE_BASE_URL must use http:// or https://"
    )
    .transform((url) => url.replace(/\/+$/, "").replace(/\/webservice\/rest\/server\.php$/, "")),
  moodleToken: z
    .string()
    .trim()
    .min(8, "MOODLE_TOKEN is required and must be a valid Moodle web service token"),
  moodleDefaultFormat: z.enum(["json", "xml"]).default("json"),
  requestTimeoutMs: z.coerce.number().int().min(1000).max(300000).default(30000),
  logLevel: LogLevelSchema.default("info"),
  maxFileSizeBytes: z.coerce.number().int().min(1024).max(104857600).default(26214400),
  defaultTimezone: z.string().trim().min(1).default("UTC"),
  mcpTransport: TransportSchema.default("stdio"),
  mcpHttpPort: z.coerce.number().int().min(1).max(65535).default(3000),
  mcpHttpHost: z.string().trim().min(1).default("127.0.0.1"),
});

export type AppConfig = z.infer<typeof ConfigSchema>;

export class ConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConfigurationError";
  }
}

/**
 * Loads and validates configuration from environment variables.
 * Never includes the raw MOODLE_TOKEN in any error message.
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const raw = {
    moodleBaseUrl: env.MOODLE_BASE_URL,
    moodleToken: env.MOODLE_TOKEN,
    moodleDefaultFormat: env.MOODLE_DEFAULT_FORMAT || "json",
    requestTimeoutMs: env.REQUEST_TIMEOUT || "30000",
    logLevel: env.LOG_LEVEL || "info",
    maxFileSizeBytes: env.MAX_FILE_SIZE_BYTES || "26214400",
    defaultTimezone: env.DEFAULT_TIMEZONE || "UTC",
    mcpTransport: env.MCP_TRANSPORT || "stdio",
    mcpHttpPort: env.MCP_HTTP_PORT || "3000",
    mcpHttpHost: env.MCP_HTTP_HOST || "127.0.0.1",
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
