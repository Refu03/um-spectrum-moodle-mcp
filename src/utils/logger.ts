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
  "moodlesession",
  "moodle_session",
  "moodlesessioncookie",
  "moodle_session_cookie",
  "sessioncookie",
  "sesskey",
  "password",
  "secret",
  "authorization",
  "cookie",
  "set-cookie",
]);

/**
 * Extracts individual secret tokens from raw cookie/token strings so both full
 * headers (e.g. "MoodleSession=abc123") and bare values ("abc123") are redacted.
 */
export function expandSecrets(secrets: Array<string | undefined | null>): string[] {
  const expanded = new Set<string>();
  for (const raw of secrets) {
    if (!raw) continue;
    const trimmed = raw.trim();
    if (trimmed.length >= 4) {
      expanded.add(trimmed);
      const encoded = encodeURIComponent(trimmed);
      if (encoded !== trimmed && encoded.length >= 4) {
        expanded.add(encoded);
      }
    }
    // Extract cookie values from "Name=Value; Name2=Value2"
    for (const part of trimmed.split(";")) {
      const eqIdx = part.indexOf("=");
      if (eqIdx > 0) {
        const val = part.slice(eqIdx + 1).trim();
        if (val.length >= 4) {
          expanded.add(val);
          const encodedVal = encodeURIComponent(val);
          if (encodedVal !== val && encodedVal.length >= 4) {
            expanded.add(encodedVal);
          }
        }
      }
    }
  }
  return Array.from(expanded).sort((a, b) => b.length - a.length);
}

/**
 * Redacts sensitive tokens and session cookies from arbitrary strings, URLs, and nested objects.
 */
export function redactSecrets(
  value: unknown,
  knownSecrets: Array<string | undefined | null> = []
): unknown {
  const expandedSecrets = expandSecrets(knownSecrets);

  const redactInternal = (input: unknown): unknown => {
    if (typeof input === "string") {
      let redacted = input;
      for (const secret of expandedSecrets) {
        redacted = redacted.split(secret).join("[REDACTED]");
      }
      // Redact wstoken=... or token=... or sesskey=... in URLs / query strings / form bodies
      redacted = redacted.replace(
        /([?&](?:ws)?token=|(?:\b(?:ws)?token|sesskey)=)([^&\s"'`]+)/gi,
        "$1[REDACTED]"
      );
      // Redact MoodleSession cookie values (including prefixed/suffixed variants like MoodleSessionumspectrum)
      redacted = redacted.replace(
        /(MoodleSession[A-Za-z0-9_-]*=)([^;\s&"'`]+)/gi,
        "$1[REDACTED]"
      );
      // Redact Cookie header strings if echoed in errors or logs
      redacted = redacted.replace(
        /(Cookie\s*:\s*)([^\r\n]+)/gi,
        "$1[REDACTED]"
      );
      // Redact Bearer tokens
      redacted = redacted.replace(/(Bearer\s+)[^\s"'`]+/gi, "$1[REDACTED]");
      return redacted;
    }

    if (Array.isArray(input)) {
      return input.map((item) => redactInternal(item));
    }

    if (input !== null && typeof input === "object") {
      if (input instanceof Error) {
        return {
          name: input.name,
          message: redactInternal(input.message),
        };
      }
      const output: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(input)) {
        if (SENSITIVE_KEYS.has(k.toLowerCase())) {
          output[k] = "[REDACTED]";
        } else {
          output[k] = redactInternal(v);
        }
      }
      return output;
    }

    return input;
  };

  return redactInternal(value);
}

export class Logger {
  private level: LogLevel;
  private secrets: string[];

  constructor(level: LogLevel = "info", secrets: Array<string | undefined | null> = []) {
    this.level = level;
    this.secrets = expandSecrets(secrets);
  }

  public addSecret(secret: string | undefined | null): void {
    if (!secret) return;
    for (const item of expandSecrets([secret])) {
      if (!this.secrets.includes(item)) {
        this.secrets.push(item);
      }
    }
    this.secrets.sort((a, b) => b.length - a.length);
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
