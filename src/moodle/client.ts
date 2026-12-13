import type { AppConfig } from "../config/config.js";
import { Logger } from "../utils/logger.js";
import { buildAuthenticatedFileUrl, encodeMoodleParams } from "./auth.js";
import {
  isMoodleExceptionPayload,
  mapMoodleException,
  MoodleError,
} from "./errors.js";

export type FetchLike = typeof fetch;

export interface DownloadedFile {
  buffer: Buffer;
  contentType: string;
  filename: string;
  size: number;
  url: string;
}

export interface MoodleClientOptions {
  config: AppConfig;
  logger?: Logger;
  fetchFn?: FetchLike;
}

const RETRYABLE_HTTP_STATUSES = new Set([429, 502, 503, 504]);

export class MoodleClient {
  public readonly config: AppConfig;
  private readonly logger: Logger;
  private readonly fetchFn: FetchLike;
  private readonly restEndpoint: string;

  constructor(options: MoodleClientOptions) {
    this.config = options.config;
    this.logger = options.logger ?? new Logger(options.config.logLevel, [options.config.moodleToken]);
    this.logger.addSecret(options.config.moodleToken);
    this.fetchFn = options.fetchFn ?? fetch;
    this.restEndpoint = `${this.config.moodleBaseUrl}/webservice/rest/server.php`;
  }

  /**
   * Executes a Moodle Web Services REST function via HTTP POST.
   */
  public async call<T = unknown>(
    wsfunction: string,
    params: Record<string, unknown> = {}
  ): Promise<T> {
    const body = encodeMoodleParams({
      ...params,
      wstoken: this.config.moodleToken,
      wsfunction,
      moodlewsrestformat: this.config.moodleDefaultFormat,
    });

    const maxAttempts = 3;
    let lastError: unknown;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        this.logger.debug("Calling Moodle REST function", {
          wsfunction,
          attempt,
          paramKeys: Object.keys(params),
        });

        const response = await this.fetchFn(this.restEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Accept: "application/json",
          },
          body: body.toString(),
          signal: AbortSignal.timeout(this.config.requestTimeoutMs),
        });

        if (!response.ok) {
          const retryable = RETRYABLE_HTTP_STATUSES.has(response.status);
          const code =
            response.status === 429
              ? "RATE_LIMIT_ERROR"
              : response.status === 401 || response.status === 403
              ? "AUTH_ERROR"
              : "NETWORK_ERROR";

          const err = new MoodleError(
            `Moodle HTTP ${response.status} (${response.statusText}) while calling '${wsfunction}'.`,
            {
              code,
              wsfunction,
              httpStatus: response.status,
              retryable,
            }
          );

          if (retryable && attempt < maxAttempts) {
            lastError = err;
            await this.sleep(300 * attempt);
            continue;
          }
          throw err;
        }

        const rawText = await response.text();
        if (!rawText || rawText.trim() === "") {
          throw new MoodleError(
            `Moodle returned an empty response for '${wsfunction}'.`,
            {
              code: "INVALID_RESPONSE",
              wsfunction,
              retryable: false,
            }
          );
        }

        // Moodle sometimes returns `null` literally for void/empty results
        if (rawText.trim() === "null") {
          return null as T;
        }

        let parsed: unknown;
        try {
          parsed = JSON.parse(rawText);
        } catch (parseErr) {
          throw new MoodleError(
            `Moodle returned invalid JSON for '${wsfunction}'. Check MOODLE_DEFAULT_FORMAT=json and server configuration.`,
            {
              code: "INVALID_RESPONSE",
              wsfunction,
              retryable: false,
              cause: parseErr,
            }
          );
        }

        if (isMoodleExceptionPayload(parsed)) {
          throw mapMoodleException(parsed, wsfunction, [this.config.moodleToken]);
        }

        return parsed as T;
      } catch (err) {
        if (err instanceof MoodleError) {
          if (err.retryable && attempt < maxAttempts) {
            lastError = err;
            await this.sleep(300 * attempt);
            continue;
          }
          throw err;
        }

        if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
          const timeoutErr = new MoodleError(
            `Moodle request timed out after ${this.config.requestTimeoutMs}ms while calling '${wsfunction}'.`,
            {
              code: "TIMEOUT_ERROR",
              wsfunction,
              retryable: true,
              cause: err,
            }
          );
          if (attempt < maxAttempts) {
            lastError = timeoutErr;
            await this.sleep(300 * attempt);
            continue;
          }
          throw timeoutErr;
        }

        const netErr = new MoodleError(
          `Network error while calling '${wsfunction}': ${err instanceof Error ? err.message : String(err)}`,
          {
            code: "NETWORK_ERROR",
            wsfunction,
            retryable: true,
            cause: err,
          }
        );
        if (attempt < maxAttempts) {
          lastError = netErr;
          await this.sleep(300 * attempt);
          continue;
        }
        throw netErr;
      }
    }

    throw lastError instanceof Error
      ? lastError
      : new MoodleError(`Failed calling '${wsfunction}'.`, {
          code: "NETWORK_ERROR",
          wsfunction,
        });
  }

  /**
   * Downloads an accessible Moodle file via authenticated webservice/pluginfile.php.
   * Enforces SSRF host validation and MAX_FILE_SIZE_BYTES.
   */
  public async downloadFile(rawFileUrl: string, fallbackFilename = "file"): Promise<DownloadedFile> {
    const authUrl = buildAuthenticatedFileUrl(
      rawFileUrl,
      this.config.moodleBaseUrl,
      this.config.moodleToken
    );

    // Strip token for safe reporting
    const safeUrl = new URL(authUrl.toString());
    safeUrl.searchParams.delete("token");

    this.logger.debug("Downloading Moodle file", { url: safeUrl.toString() });

    let response: Response;
    try {
      response = await this.fetchFn(authUrl.toString(), {
        method: "GET",
        redirect: "manual",
        signal: AbortSignal.timeout(this.config.requestTimeoutMs),
      });
    } catch (err) {
      if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
        throw new MoodleError(
          `File download timed out after ${this.config.requestTimeoutMs}ms.`,
          { code: "TIMEOUT_ERROR", cause: err }
        );
      }
      throw new MoodleError(
        `Network error downloading file: ${err instanceof Error ? err.message : String(err)}`,
        { code: "NETWORK_ERROR", cause: err }
      );
    }

    if (response.status >= 300 && response.status < 400) {
      throw new MoodleError(
        "Blocked unexpected HTTP redirect during Moodle file download for security.",
        { code: "SSRF_BLOCKED", httpStatus: response.status }
      );
    }

    if (!response.ok) {
      throw new MoodleError(
        `Failed to download Moodle file (HTTP ${response.status} ${response.statusText}). Ensure 'Can download files' is enabled on the Moodle external service.`,
        {
          code: response.status === 401 || response.status === 403 ? "PERMISSION_ERROR" : "NETWORK_ERROR",
          httpStatus: response.status,
        }
      );
    }

    const contentLengthHeader = response.headers.get("content-length");
    if (contentLengthHeader) {
      const declaredSize = Number(contentLengthHeader);
      if (Number.isFinite(declaredSize) && declaredSize > this.config.maxFileSizeBytes) {
        throw new MoodleError(
          `File size (${declaredSize} bytes) exceeds MAX_FILE_SIZE_BYTES (${this.config.maxFileSizeBytes} bytes).`,
          { code: "INVALID_RESPONSE" }
        );
      }
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (buffer.byteLength > this.config.maxFileSizeBytes) {
      throw new MoodleError(
        `Downloaded file size (${buffer.byteLength} bytes) exceeds MAX_FILE_SIZE_BYTES (${this.config.maxFileSizeBytes} bytes).`,
        { code: "INVALID_RESPONSE" }
      );
    }

    const contentType = response.headers.get("content-type") ?? "application/octet-stream";

    // Moodle sometimes returns a JSON error payload with HTTP 200 on pluginfile.php
    if (contentType.includes("application/json")) {
      try {
        const maybeErr = JSON.parse(buffer.toString("utf8"));
        if (isMoodleExceptionPayload(maybeErr)) {
          throw mapMoodleException(maybeErr, "webservice/pluginfile.php", [
            this.config.moodleToken,
          ]);
        }
      } catch (e) {
        if (e instanceof MoodleError) throw e;
      }
    }

    const pathSegments = safeUrl.pathname.split("/").filter(Boolean);
    const filename =
      decodeURIComponent(pathSegments[pathSegments.length - 1] || fallbackFilename);

    return {
      buffer,
      contentType,
      filename,
      size: buffer.byteLength,
      url: safeUrl.toString(),
    };
  }

  private async sleep(ms: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
}
