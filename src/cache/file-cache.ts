import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { ExtractedDocument } from "../document-processing/extract.js";

export interface FileCacheOptions {
  cacheDir: string;
  ttlMs: number;
  maxBytes: number;
  nowFn?: () => number;
}

export interface FileCacheKeyInput {
  fileUrl: string;
  timeModified?: number | string | null;
  fileSize?: number | null;
  etag?: string | null;
}

export interface CachedDocumentEntry {
  key: string;
  normalizedUrl: string;
  timeModified: string | null;
  fileSize: number | null;
  etag: string | null;
  cachedAt: number;
  lastAccessedAt: number;
  filename: string;
  contentType: string;
  size: number;
  url: string;
  extracted: ExtractedDocument;
}

/**
 * Normalizes a Moodle file URL for cache keying: strips transient auth params
 * (token, wstoken) and unifies /webservice/pluginfile.php with /pluginfile.php
 * so token and session-cookie downloads share cache entries safely.
 */
export function normalizeFileUrlForCache(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    parsed.searchParams.delete("token");
    parsed.searchParams.delete("wstoken");
    parsed.pathname = parsed.pathname.replace(
      /\/webservice\/pluginfile\.php/i,
      "/pluginfile.php"
    );
    // Sort remaining query params for deterministic keys
    const entries = Array.from(parsed.searchParams.entries()).sort(([a], [b]) =>
      a.localeCompare(b)
    );
    parsed.search = "";
    for (const [k, v] of entries) {
      parsed.searchParams.append(k, v);
    }
    return parsed.toString();
  } catch {
    return rawUrl.trim();
  }
}

/**
 * Computes a deterministic SHA-256 cache key from normalized URL, timemodified, and size.
 */
export function buildFileCacheKey(input: FileCacheKeyInput): {
  key: string;
  normalizedUrl: string;
} {
  const normalizedUrl = normalizeFileUrlForCache(input.fileUrl);
  const modPart =
    input.timeModified !== undefined && input.timeModified !== null && input.timeModified !== ""
      ? String(input.timeModified)
      : input.etag
      ? `etag:${input.etag}`
      : "nomod";
  const sizePart =
    typeof input.fileSize === "number" && Number.isFinite(input.fileSize) && input.fileSize >= 0
      ? String(input.fileSize)
      : "nosize";

  const composite = `${normalizedUrl}|${modPart}|${sizePart}`;
  const key = createHash("sha256").update(composite).digest("hex");
  return { key, normalizedUrl };
}

/**
 * Disk-backed local cache for downloaded and parsed Moodle documents.
 * Enforces configurable TTL and total directory byte size cap (LRU eviction).
 */
export class LocalFileCache {
  private readonly filesDir: string;
  private readonly ttlMs: number;
  private readonly maxBytes: number;
  private readonly nowFn: () => number;

  constructor(options: FileCacheOptions) {
    this.filesDir = path.resolve(options.cacheDir, "files");
    this.ttlMs = Math.max(0, options.ttlMs);
    this.maxBytes = Math.max(0, options.maxBytes);
    this.nowFn = options.nowFn ?? (() => Date.now());
  }

  public isEnabled(): boolean {
    return this.ttlMs > 0 && this.maxBytes > 0;
  }

  private ensureDir(): void {
    fs.mkdirSync(this.filesDir, { recursive: true });
  }

  private entryPath(key: string): string {
    const safeKey = key.replace(/[^a-f0-9]/gi, "");
    return path.join(this.filesDir, `${safeKey}.json`);
  }

  public get(input: FileCacheKeyInput): CachedDocumentEntry | null {
    if (!this.isEnabled()) return null;

    try {
      const { key } = buildFileCacheKey(input);
      const filePath = this.entryPath(key);
      if (!fs.existsSync(filePath)) return null;

      const raw = fs.readFileSync(filePath, "utf8");
      const entry = JSON.parse(raw) as CachedDocumentEntry;
      const now = this.nowFn();

      if (now - entry.cachedAt > this.ttlMs) {
        this.safeUnlink(filePath);
        return null;
      }

      // Touch lastAccessedAt for LRU eviction
      entry.lastAccessedAt = now;
      try {
        fs.writeFileSync(filePath, JSON.stringify(entry), "utf8");
      } catch {
        // Non-fatal
      }

      return entry;
    } catch {
      return null;
    }
  }

  public set(
    input: FileCacheKeyInput,
    payload: {
      filename: string;
      contentType: string;
      size: number;
      url: string;
      extracted: ExtractedDocument;
    }
  ): boolean {
    if (!this.isEnabled()) return false;

    try {
      this.ensureDir();
      const { key, normalizedUrl } = buildFileCacheKey(input);
      const now = this.nowFn();
      const entry: CachedDocumentEntry = {
        key,
        normalizedUrl,
        timeModified:
          input.timeModified !== undefined && input.timeModified !== null
            ? String(input.timeModified)
            : null,
        fileSize: typeof input.fileSize === "number" ? input.fileSize : payload.size,
        etag: input.etag ?? null,
        cachedAt: now,
        lastAccessedAt: now,
        filename: payload.filename,
        contentType: payload.contentType,
        size: payload.size,
        url: payload.url,
        extracted: payload.extracted,
      };

      const serialized = JSON.stringify(entry);
      const serializedBytes = Buffer.byteLength(serialized, "utf8");

      // Never store a single entry larger than the total cache cap
      if (serializedBytes > this.maxBytes) {
        return false;
      }

      const filePath = this.entryPath(key);
      fs.writeFileSync(filePath, serialized, "utf8");
      this.prune(key);
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Removes expired entries and evicts least-recently-used entries until total
   * cache directory size is within `maxBytes`.
   */
  public prune(protectedKey?: string): void {
    if (!fs.existsSync(this.filesDir)) return;

    const now = this.nowFn();
    const entries: Array<{
      key: string;
      filePath: string;
      sizeBytes: number;
      lastAccessedAt: number;
    }> = [];

    let totalBytes = 0;

    for (const name of fs.readdirSync(this.filesDir)) {
      if (!name.endsWith(".json")) continue;
      const filePath = path.join(this.filesDir, name);
      try {
        const stat = fs.statSync(filePath);
        const raw = fs.readFileSync(filePath, "utf8");
        const parsed = JSON.parse(raw) as Partial<CachedDocumentEntry>;

        if (
          typeof parsed.cachedAt !== "number" ||
          now - parsed.cachedAt > this.ttlMs
        ) {
          this.safeUnlink(filePath);
          continue;
        }

        const key = name.slice(0, -5);
        entries.push({
          key,
          filePath,
          sizeBytes: stat.size,
          lastAccessedAt: parsed.lastAccessedAt ?? parsed.cachedAt,
        });
        totalBytes += stat.size;
      } catch {
        this.safeUnlink(filePath);
      }
    }

    if (totalBytes <= this.maxBytes) return;

    // Sort oldest lastAccessedAt first (LRU)
    entries.sort((a, b) => a.lastAccessedAt - b.lastAccessedAt);

    for (const item of entries) {
      if (totalBytes <= this.maxBytes) break;
      if (protectedKey && item.key === protectedKey) continue;
      this.safeUnlink(item.filePath);
      totalBytes -= item.sizeBytes;
    }
  }

  public getStats(): { entryCount: number; totalBytes: number } {
    if (!fs.existsSync(this.filesDir)) {
      return { entryCount: 0, totalBytes: 0 };
    }
    let entryCount = 0;
    let totalBytes = 0;
    for (const name of fs.readdirSync(this.filesDir)) {
      if (!name.endsWith(".json")) continue;
      try {
        const stat = fs.statSync(path.join(this.filesDir, name));
        entryCount += 1;
        totalBytes += stat.size;
      } catch {
        // Ignore racing deletions
      }
    }
    return { entryCount, totalBytes };
  }

  private safeUnlink(filePath: string): void {
    try {
      fs.unlinkSync(filePath);
    } catch {
      // Ignore
    }
  }
}
