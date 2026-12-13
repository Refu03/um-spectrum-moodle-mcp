import type { LogLevel } from "../config/config.js";

const LEVEL_PRIORITY: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  silent: 4,
};

const SENSITIVE_KEYS = new Set([
  "wstoken",
  "token",
  "moodletoken",
  "moodle_token",
  "password",
  "secret",
  "authorization",
  "cookie",
]);

/**
 * Redacts sensitive tokens from arbitrary strings, URLs, and nested objects.
 */
export function redactSecrets(value: unknown, knownSecrets: string[] = []): unknown {
  if (typeof value === "string") {
    let redacted = value;
    for (const secret of knownSecrets) {
      if (secret && secret.length >= 4) {
        redacted = redacted.split(secret).join("[REDACTED]");
      }
    }
    // Redact wstoken=... or token=... in URLs / query strings
    redacted = redacted.replace(
      /([?&](?:ws)?token=)([^&\s]+)/gi,
      "$1[REDACTED]"
    );
    // Redact Bearer tokens
    redacted = redacted.replace(/(Bearer\s+)[^\s]+/gi, "$1[REDACTED]");
    return redacted;
  }

  if (Array.isArray(value)) {
    return value.map((item) => redactSecrets(item, knownSecrets));
  }

  if (value !== null && typeof value === "object") {
    if (value instanceof Error) {
      return {
        name: value.name,
        message: redactSecrets(value.message, knownSecrets),
      };
    }
    const output: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      if (SENSITIVE_KEYS.has(k.toLowerCase())) {
        output[k] = "[REDACTED]";
      } else {
        output[k] = redactSecrets(v, knownSecrets);
      }
    }
    return output;
  }

  return value;
}

export class Logger {
  private level: LogLevel;
  private secrets: string[];

  constructor(level: LogLevel = "info", secrets: string[] = []) {
    this.level = level;
    this.secrets = secrets.filter((s) => Boolean(s && s.length >= 4));
  }

  public addSecret(secret: string): void {
    if (secret && secret.length >= 4 && !this.secrets.includes(secret)) {
      this.secrets.push(secret);
    }
  }

  public setLevel(level: LogLevel): void {
    this.level = level;
  }

  private shouldLog(level: Exclude<LogLevel, "silent">): boolean {
    return LEVEL_PRIORITY[level] >= LEVEL_PRIORITY[this.level];
  }

  private write(level: Exclude<LogLevel, "silent">, message: string, meta?: unknown): void {
    if (!this.shouldLog(level)) {
      return;
    }

    const entry: Record<string, unknown> = {
      timestamp: new Date().toISOString(),
      level,
      message: redactSecrets(message, this.secrets),
    };

    if (meta !== undefined) {
      entry.meta = redactSecrets(meta, this.secrets);
    }

    // Always write to stderr so STDIO JSON-RPC on stdout is never corrupted.
    process.stderr.write(`${JSON.stringify(entry)}\n`);
  }

  public debug(message: string, meta?: unknown): void {
    this.write("debug", message, meta);
  }

  public info(message: string, meta?: unknown): void {
    this.write("info", message, meta);
  }

  public warn(message: string, meta?: unknown): void {
    this.write("warn", message, meta);
  }

  public error(message: string, meta?: unknown): void {
    this.write("error", message, meta);
  }
}
