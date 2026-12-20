import type { AppConfig } from "../config/config.js";
import { getConfigSecrets } from "../config/config.js";
import { Logger, redactSecrets } from "../utils/logger.js";
import {
  assertReadOnlyMoodleFunction,
  buildAuthenticatedFileUrl,
  buildSessionFileUrl,
  encodeMoodleParams,
  isWriteMoodleFunction,
} from "./auth.js";
import {
  isMoodleExceptionPayload,
  mapMoodleException,
  MoodleError,
  type RawMoodleException,
} from "./errors.js";
import type { MoodleCourse, MoodleSiteInfo } from "./types.js";
import {
  isMoodleLoginUrl,
  validateMoodleFileUrl,
  validateSameHostMoodleUrl,
} from "./validators.js";

export type FetchLike = typeof fetch;

export interface DownloadedFile {
  buffer: Buffer;
  contentType: string;
  filename: string;
  size: number;
  url: string;
  etag?: string;
  lastModified?: string;
  authUsed?: "token" | "session";
}

export interface MoodleClientOptions {
  config: AppConfig;
  logger?: Logger;
  fetchFn?: FetchLike;
}

interface SessionContext {
  sesskey: string;
  userid: number;
  sitename: string;
  fullname: string;
  username: string;
  lang: string;
  fetchedAt: number;
}

const RETRYABLE_HTTP_STATUSES = new Set([429, 502, 503, 504]);
const MAX_REDIRECT_HOPS = 5;

export class MoodleClient {
  public readonly config: AppConfig;
  private readonly logger: Logger;
  private readonly fetchFn: FetchLike;
  private readonly restEndpoint: string;
  private sessionContext: SessionContext | null = null;

  constructor(options: MoodleClientOptions) {
    this.config = options.config;
    const initialSecrets = getConfigSecrets(options.config);
    this.logger = options.logger ?? new Logger(options.config.logLevel, initialSecrets);
    for (const secret of initialSecrets) {
      this.logger.addSecret(secret);
    }
    this.fetchFn = options.fetchFn ?? fetch;
    this.restEndpoint = `${this.config.moodleBaseUrl}/webservice/rest/server.php`;
  }

  /**
   * Returns all active sensitive secrets (token, session cookie, sesskey) for redaction.
   */
  public getKnownSecrets(): string[] {
    const secrets = getConfigSecrets(this.config);
    if (this.sessionContext?.sesskey) {
      secrets.push(this.sessionContext.sesskey);
    }
    return secrets;
  }

  /**
   * Returns the primary authentication strategy for this client instance.
   */
  public getPrimaryAuthMode(): "token" | "session" {
    const mode = this.config.authMode ?? "auto";
    if (mode === "session") return "session";
    if (mode === "token") return "token";
    if (this.config.moodleToken && this.config.moodleToken.length >= 8) {
      return "token";
    }
    return "session";
  }

  /**
   * Whether read-only browser session cookie fallback is available.
   */
  public hasSessionFallback(): boolean {
    const mode = this.config.authMode ?? "auto";
    return mode !== "token" && Boolean(this.config.moodleSessionCookie);
  }

  /**
   * Executes a read-only Moodle Web Services function.
   * Defaults to MOODLE_TOKEN via Web Services REST, with optional read-only
   * MOODLE_SESSION_COOKIE fallback when tokens are unavailable or restricted.
   */
  public async call<T = unknown>(
    wsfunction: string,
    params: Record<string, unknown> = {}
  ): Promise<T> {
    if (isWriteMoodleFunction(wsfunction)) {
      throw new MoodleError(
        `Blocked non-read-only Moodle function '${wsfunction}'. This MCP server is strictly read-only.`,
        {
          code: "PERMISSION_ERROR",
          wsfunction,
          knownSecrets: this.getKnownSecrets(),
        }
      );
    }

    if (this.getPrimaryAuthMode() === "session") {
      return this.callViaSession<T>(wsfunction, params);
    }

    try {
      return await this.callViaToken<T>(wsfunction, params);
    } catch (err) {
      if (
        err instanceof MoodleError &&
        this.hasSessionFallback() &&
        (err.code === "AUTH_ERROR" ||
          err.code === "PERMISSION_ERROR" ||
          err.code === "UNSUPPORTED_FUNCTION")
      ) {
        this.logger.warn(
          `Token REST call failed for '${wsfunction}' (${err.code}); attempting read-only session cookie fallback`,
          { wsfunction, code: err.code }
        );
        try {
          return await this.callViaSession<T>(wsfunction, params);
        } catch (fallbackErr) {
          this.logger.debug("Session cookie fallback also failed", {
            wsfunction,
            error: fallbackErr,
          });
          throw err;
        }
      }
      throw err;
    }
  }

  private async callViaToken<T = unknown>(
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
          authMode: "token",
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

          const hint =
            response.status === 401 || response.status === 403
              ? "Check MOODLE_TOKEN validity and Web Services permissions, or configure MOODLE_SESSION_COOKIE fallback."
              : undefined;

          const err = new MoodleError(
            `Moodle HTTP ${response.status} (${response.statusText}) while calling '${wsfunction}'.`,
            {
              code,
              wsfunction,
              httpStatus: response.status,
              hint,
              retryable,
              knownSecrets: this.getKnownSecrets(),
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
              knownSecrets: this.getKnownSecrets(),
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
              hint: "Ensure Moodle REST protocol is enabled and the endpoint is not blocked by an SSO login redirect.",
              retryable: false,
              knownSecrets: this.getKnownSecrets(),
              cause: parseErr,
            }
          );
        }

        if (isMoodleExceptionPayload(parsed)) {
          throw mapMoodleException(parsed, wsfunction, this.getKnownSecrets());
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
              knownSecrets: this.getKnownSecrets(),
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
            knownSecrets: this.getKnownSecrets(),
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
          knownSecrets: this.getKnownSecrets(),
        });
  }

  /**
   * Bootstraps read-only browser session metadata (sesskey, userid, site name)
   * from `${moodleBaseUrl}/my/` using MOODLE_SESSION_COOKIE.
   */
  private async bootstrapSession(forceRefresh = false): Promise<SessionContext> {
    if (this.sessionContext && !forceRefresh) {
      return this.sessionContext;
    }

    const cookie = this.config.moodleSessionCookie;
    if (!cookie) {
      throw new MoodleError(
        "MOODLE_SESSION_COOKIE is not configured for browser session mode.",
        {
          code: "AUTH_ERROR",
          hint: "Set MOODLE_TOKEN or provide a valid read-only MOODLE_SESSION_COOKIE.",
          knownSecrets: this.getKnownSecrets(),
        }
      );
    }

    let currentUrl = new URL(`${this.config.moodleBaseUrl}/my/`);
    let response: Response | null = null;

    for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop++) {
      validateSameHostMoodleUrl(currentUrl.toString(), this.config.moodleBaseUrl);
      response = await this.fetchFn(currentUrl.toString(), {
        method: "GET",
        redirect: "manual",
        headers: {
          Cookie: cookie,
          Accept: "text/html,application/xhtml+xml",
        },
        signal: AbortSignal.timeout(this.config.requestTimeoutMs),
      });

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) {
          throw new MoodleError(
            "Moodle session bootstrap returned a redirect without a Location header.",
            { code: "AUTH_ERROR", httpStatus: response.status, knownSecrets: this.getKnownSecrets() }
          );
        }
        const nextUrl = new URL(location, currentUrl);
        if (nextUrl.host.toLowerCase() !== new URL(this.config.moodleBaseUrl).host.toLowerCase()) {
          // External SSO redirect (e.g. Shibboleth/IdP) or cross-host redirect
          throw new MoodleError(
            `MoodleSession cookie appears expired or redirected to external host '${nextUrl.host}'.`,
            {
              code: "AUTH_ERROR",
              httpStatus: response.status,
              hint: "Sign in to Moodle in your browser and refresh MOODLE_SESSION_COOKIE.",
              knownSecrets: this.getKnownSecrets(),
            }
          );
        }
        if (isMoodleLoginUrl(nextUrl, this.config.moodleBaseUrl)) {
          throw new MoodleError(
            "MoodleSession cookie is invalid or expired (redirected to Moodle login page).",
            {
              code: "AUTH_ERROR",
              httpStatus: response.status,
              hint: "Refresh MOODLE_SESSION_COOKIE from an active logged-in Moodle browser session.",
              knownSecrets: this.getKnownSecrets(),
            }
          );
        }
        currentUrl = nextUrl;
        continue;
      }
      break;
    }

    if (!response || !response.ok) {
      throw new MoodleError(
        `Failed to initialize Moodle browser session (HTTP ${response?.status ?? 0}).`,
        {
          code: "AUTH_ERROR",
          httpStatus: response?.status,
          hint: "Verify MOODLE_SESSION_COOKIE is active and not expired.",
          knownSecrets: this.getKnownSecrets(),
        }
      );
    }

    const html = await response.text();
    const sesskeyMatch =
      html.match(/"sesskey"\s*:\s*"([^"]+)"/) ??
      html.match(/sesskey=([A-Za-z0-9_-]{6,})/);
    if (!sesskeyMatch?.[1]) {
      throw new MoodleError(
        "Could not extract Moodle session key from /my/. Your MOODLE_SESSION_COOKIE may be expired or logged out.",
        {
          code: "AUTH_ERROR",
          hint: "Refresh MOODLE_SESSION_COOKIE from an active logged-in Moodle browser session.",
          knownSecrets: this.getKnownSecrets(),
        }
      );
    }

    const sesskey = sesskeyMatch[1];
    this.logger.addSecret(sesskey);

    const userIdMatch =
      html.match(/data-userid=["'](\d+)["']/i) ??
      html.match(/"userId"\s*:\s*(\d+)/) ??
      html.match(/user\/profile\.php\?id=(\d+)/);
    const userid = userIdMatch ? Number(userIdMatch[1]) : 0;

    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const sitename = titleMatch?.[1]?.trim() || new URL(this.config.moodleBaseUrl).host;

    const fullnameMatch =
      html.match(/class=["'][^"']*usertext[^"']*["'][^>]*>([^<]+)</i) ??
      html.match(/aria-label=["']User menu[^"']*["'][^>]*title=["']([^"']+)["']/i);
    const fullname = fullnameMatch?.[1]?.trim() || "Moodle Session User";

    const ctx: SessionContext = {
      sesskey,
      userid,
      sitename,
      fullname,
      username: "session-user",
      lang: "en",
      fetchedAt: Date.now(),
    };
    this.sessionContext = ctx;
    return ctx;
  }

  /**
   * Executes a strictly read-only Moodle AJAX call via `/lib/ajax/service.php`
   * using MOODLE_SESSION_COOKIE.
   */
  private async callViaSession<T = unknown>(
    wsfunction: string,
    params: Record<string, unknown> = {}
  ): Promise<T> {
    try {
      assertReadOnlyMoodleFunction(wsfunction);
    } catch (err) {
      throw new MoodleError(err instanceof Error ? err.message : String(err), {
        code: "PERMISSION_ERROR",
        wsfunction,
        knownSecrets: this.getKnownSecrets(),
      });
    }

    const session = await this.bootstrapSession();

    if (wsfunction === "core_webservice_get_site_info") {
      const siteInfo: MoodleSiteInfo = {
        sitename: session.sitename,
        username: session.username,
        firstname: session.fullname.split(" ")[0] || session.fullname,
        lastname: session.fullname.split(" ").slice(1).join(" "),
        fullname: session.fullname,
        lang: session.lang,
        userid: session.userid,
        siteurl: this.config.moodleBaseUrl,
        functions: [],
        downloadfiles: 1,
        uploadfiles: 0,
      };
      return siteInfo as T;
    }

    if (wsfunction === "core_enrol_get_users_courses") {
      try {
        const timelineRes = await this.invokeSessionAjax<{ courses?: MoodleCourse[] }>(
          "core_course_get_enrolled_courses_by_timeline_classification",
          {
            classification: "all",
            limit: 0,
            offset: 0,
          },
          session.sesskey
        );
        if (timelineRes && Array.isArray(timelineRes.courses)) {
          return timelineRes.courses as T;
        }
      } catch {
        // Fall through to try core_enrol_get_users_courses directly via AJAX
      }
    }

    return this.invokeSessionAjax<T>(wsfunction, params, session.sesskey);
  }

  private async invokeSessionAjax<T>(
    wsfunction: string,
    args: Record<string, unknown>,
    sesskey: string
  ): Promise<T> {
    const cookie = this.config.moodleSessionCookie;
    if (!cookie) {
      throw new MoodleError("MOODLE_SESSION_COOKIE is not configured.", {
        code: "AUTH_ERROR",
        wsfunction,
        knownSecrets: this.getKnownSecrets(),
      });
    }

    const ajaxUrl = `${this.config.moodleBaseUrl}/lib/ajax/service.php?sesskey=${encodeURIComponent(
      sesskey
    )}&info=${encodeURIComponent(wsfunction)}`;

    this.logger.debug("Calling Moodle read-only AJAX service (session mode)", {
      wsfunction,
      authMode: "session",
      argKeys: Object.keys(args),
    });

    const response = await this.fetchFn(ajaxUrl, {
      method: "POST",
      redirect: "manual",
      headers: {
        Cookie: cookie,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify([
        {
          index: 0,
          methodname: wsfunction,
          args,
        },
      ]),
      signal: AbortSignal.timeout(this.config.requestTimeoutMs),
    });

    if (response.status >= 300 && response.status < 400) {
      this.sessionContext = null;
      throw new MoodleError(
        `Moodle session AJAX call for '${wsfunction}' redirected (HTTP ${response.status}). Session cookie may have expired.`,
        {
          code: "AUTH_ERROR",
          wsfunction,
          httpStatus: response.status,
          hint: "Refresh MOODLE_SESSION_COOKIE from an active Moodle browser session.",
          knownSecrets: this.getKnownSecrets(),
        }
      );
    }

    if (!response.ok) {
      throw new MoodleError(
        `Moodle AJAX HTTP ${response.status} (${response.statusText}) while calling '${wsfunction}'.`,
        {
          code: response.status === 401 || response.status === 403 ? "AUTH_ERROR" : "NETWORK_ERROR",
          wsfunction,
          httpStatus: response.status,
          hint:
            response.status === 401 || response.status === 403
              ? "Refresh MOODLE_SESSION_COOKIE or check if your session has access to this endpoint."
              : undefined,
          knownSecrets: this.getKnownSecrets(),
        }
      );
    }

    const rawText = await response.text();
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText);
    } catch (parseErr) {
      throw new MoodleError(
        `Moodle AJAX returned invalid JSON for '${wsfunction}'.`,
        {
          code: "INVALID_RESPONSE",
          wsfunction,
          hint: "Your MOODLE_SESSION_COOKIE may have expired and returned an HTML login page.",
          knownSecrets: this.getKnownSecrets(),
          cause: parseErr,
        }
      );
    }

    if (isMoodleExceptionPayload(parsed)) {
      throw mapMoodleException(parsed, wsfunction, this.getKnownSecrets());
    }

    if (Array.isArray(parsed) && parsed.length > 0) {
      const first = parsed[0] as {
        error?: boolean;
        data?: T;
        exception?: RawMoodleException;
      };
      if (first.error) {
        const ex = first.exception ?? {
          errorcode: "moodle_exception",
          message: `AJAX error in '${wsfunction}'`,
        };
        if (
          ex.errorcode === "invalidsesskey" ||
          ex.errorcode === "servicerequireslogin" ||
          ex.errorcode === "requireloginerror"
        ) {
          this.sessionContext = null;
        }
        throw mapMoodleException(ex, wsfunction, this.getKnownSecrets());
      }
      return first.data as T;
    }

    throw new MoodleError(
      `Unexpected Moodle AJAX response shape for '${wsfunction}'.`,
      {
        code: "INVALID_RESPONSE",
        wsfunction,
        knownSecrets: this.getKnownSecrets(),
      }
    );
  }

  /**
   * Downloads an accessible Moodle file via authenticated webservice/pluginfile.php
   * (or /pluginfile.php with MOODLE_SESSION_COOKIE in session/fallback mode).
   * Enforces SSRF host + pluginfile path validation on the initial URL AND every redirect hop,
   * and enforces MAX_FILE_SIZE_BYTES.
   */
  public async downloadFile(rawFileUrl: string, fallbackFilename = "file"): Promise<DownloadedFile> {
    if (this.getPrimaryAuthMode() === "session") {
      return this.downloadFileWithMode(rawFileUrl, fallbackFilename, "session");
    }

    try {
      return await this.downloadFileWithMode(rawFileUrl, fallbackFilename, "token");
    } catch (err) {
      if (
        err instanceof MoodleError &&
        this.hasSessionFallback() &&
        (err.code === "PERMISSION_ERROR" || err.code === "AUTH_ERROR")
      ) {
        this.logger.warn(
          "Token file download failed; attempting read-only session cookie fallback",
          { code: err.code, httpStatus: err.httpStatus }
        );
        return this.downloadFileWithMode(rawFileUrl, fallbackFilename, "session");
      }
      throw err;
    }
  }

  private async downloadFileWithMode(
    rawFileUrl: string,
    fallbackFilename: string,
    mode: "token" | "session"
  ): Promise<DownloadedFile> {
    let currentUrl =
      mode === "token"
        ? buildAuthenticatedFileUrl(
            rawFileUrl,
            this.config.moodleBaseUrl,
            this.config.moodleToken
          )
        : buildSessionFileUrl(rawFileUrl, this.config.moodleBaseUrl);

    const cookie = mode === "session" ? this.config.moodleSessionCookie : undefined;
    if (mode === "session" && !cookie) {
      throw new MoodleError(
        "MOODLE_SESSION_COOKIE is required for session-based file downloads.",
        {
          code: "AUTH_ERROR",
          knownSecrets: this.getKnownSecrets(),
        }
      );
    }

    // Strip token for safe reporting
    const getSafeUrl = (u: URL): URL => {
      const safe = new URL(u.toString());
      safe.searchParams.delete("token");
      safe.searchParams.delete("wstoken");
      return safe;
    };

    let response: Response | null = null;
    for (let hop = 0; hop <= MAX_REDIRECT_HOPS; hop++) {
      const safeCurrent = getSafeUrl(currentUrl);
      this.logger.debug("Downloading Moodle file", {
        url: safeCurrent.toString(),
        authMode: mode,
        hop,
      });

      try {
        response = await this.fetchFn(currentUrl.toString(), {
          method: "GET",
          redirect: "manual",
          headers: cookie ? { Cookie: cookie } : undefined,
          signal: AbortSignal.timeout(this.config.requestTimeoutMs),
        });
      } catch (err) {
        if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
          throw new MoodleError(
            `File download timed out after ${this.config.requestTimeoutMs}ms.`,
            {
              code: "TIMEOUT_ERROR",
              knownSecrets: this.getKnownSecrets(),
              cause: err,
            }
          );
        }
        throw new MoodleError(
          `Network error downloading file: ${err instanceof Error ? err.message : String(err)}`,
          {
            code: "NETWORK_ERROR",
            knownSecrets: this.getKnownSecrets(),
            cause: err,
          }
        );
      }

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) {
          throw new MoodleError(
            "Blocked HTTP redirect without a Location header during Moodle file download.",
            {
              code: "SSRF_BLOCKED",
              httpStatus: response.status,
              knownSecrets: this.getKnownSecrets(),
            }
          );
        }

        if (hop === MAX_REDIRECT_HOPS) {
          throw new MoodleError(
            `Exceeded maximum redirect hops (${MAX_REDIRECT_HOPS}) during Moodle file download.`,
            {
              code: "SSRF_BLOCKED",
              httpStatus: response.status,
              knownSecrets: this.getKnownSecrets(),
            }
          );
        }

        const resolvedNext = new URL(location, currentUrl);
        const configuredHost = new URL(this.config.moodleBaseUrl).host.toLowerCase();

        // Enforce SSRF host check on EVERY redirect hop before following!
        if (resolvedNext.host.toLowerCase() !== configuredHost) {
          throw new MoodleError(
            `Blocked HTTP redirect to untrusted host '${resolvedNext.host}' during Moodle file download.`,
            {
              code: "SSRF_BLOCKED",
              httpStatus: response.status,
              hint: "File downloads only follow redirects within the configured MOODLE_BASE_URL host.",
              knownSecrets: this.getKnownSecrets(),
            }
          );
        }

        // Detect login/SSO redirect on same Moodle host
        if (isMoodleLoginUrl(resolvedNext, this.config.moodleBaseUrl)) {
          throw new MoodleError(
            "File download redirected to Moodle login page. Token or session cookie may be expired or lacks file download permission.",
            {
              code: "AUTH_ERROR",
              httpStatus: response.status,
              hint:
                mode === "session"
                  ? "Refresh MOODLE_SESSION_COOKIE from an active browser session."
                  : "Verify MOODLE_TOKEN and ensure 'Can download files' is enabled on the Moodle External Service.",
              knownSecrets: this.getKnownSecrets(),
            }
          );
        }

        // Re-validate full pluginfile SSRF rule (protocol, host, and permitted file path)
        const validatedNext = validateMoodleFileUrl(
          resolvedNext.toString(),
          this.config.moodleBaseUrl
        );

        if (mode === "token" && !validatedNext.searchParams.has("token")) {
          validatedNext.searchParams.set("token", this.config.moodleToken);
        } else if (mode === "session") {
          validatedNext.searchParams.delete("token");
          validatedNext.searchParams.delete("wstoken");
        }

        currentUrl = validatedNext;
        continue;
      }

      break;
    }

    if (!response) {
      throw new MoodleError("File download failed with no HTTP response.", {
        code: "NETWORK_ERROR",
        knownSecrets: this.getKnownSecrets(),
      });
    }

    if (!response.ok) {
      const hint =
        response.status === 401 || response.status === 403
          ? mode === "token"
            ? "Ensure 'Can download files' is enabled on the Moodle External Service, check group/availability restrictions, or configure MOODLE_SESSION_COOKIE fallback."
            : "Refresh MOODLE_SESSION_COOKIE and verify your account has access (including group restrictions) to this file."
          : undefined;
      throw new MoodleError(
        `Failed to download Moodle file (HTTP ${response.status} ${response.statusText}).`,
        {
          code:
            response.status === 401 || response.status === 403
              ? "PERMISSION_ERROR"
              : response.status === 404
              ? "NOT_FOUND"
              : "NETWORK_ERROR",
          httpStatus: response.status,
          hint,
          knownSecrets: this.getKnownSecrets(),
        }
      );
    }

    const contentLengthHeader = response.headers.get("content-length");
    if (contentLengthHeader) {
      const declaredSize = Number(contentLengthHeader);
      if (Number.isFinite(declaredSize) && declaredSize > this.config.maxFileSizeBytes) {
        throw new MoodleError(
          `File size (${declaredSize} bytes) exceeds MAX_FILE_SIZE_BYTES (${this.config.maxFileSizeBytes} bytes).`,
          { code: "INVALID_RESPONSE", knownSecrets: this.getKnownSecrets() }
        );
      }
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    if (buffer.byteLength > this.config.maxFileSizeBytes) {
      throw new MoodleError(
        `Downloaded file size (${buffer.byteLength} bytes) exceeds MAX_FILE_SIZE_BYTES (${this.config.maxFileSizeBytes} bytes).`,
        { code: "INVALID_RESPONSE", knownSecrets: this.getKnownSecrets() }
      );
    }

    const contentType = response.headers.get("content-type") ?? "application/octet-stream";

    // Moodle sometimes returns a JSON error payload with HTTP 200 on pluginfile.php
    // (either as application/json or text/plain / text/html)
    const snippet = buffer.subarray(0, Math.min(buffer.byteLength, 4096)).toString("utf8").trim();
    if (
      contentType.includes("application/json") ||
      (snippet.startsWith("{") &&
        (snippet.includes('"exception"') || snippet.includes('"errorcode"')))
    ) {
      try {
        const maybeErr = JSON.parse(buffer.toString("utf8"));
        if (isMoodleExceptionPayload(maybeErr)) {
          throw mapMoodleException(
            maybeErr,
            mode === "token" ? "webservice/pluginfile.php" : "pluginfile.php",
            this.getKnownSecrets()
          );
        }
      } catch (e) {
        if (e instanceof MoodleError) throw e;
      }
    }

    // Detect HTML login wall returned with HTTP 200 (common with expired MoodleSession cookies)
    if (
      contentType.includes("text/html") &&
      !fallbackFilename.toLowerCase().endsWith(".html") &&
      !fallbackFilename.toLowerCase().endsWith(".htm") &&
      (/\/login\/index\.php/i.test(snippet) || /id=["']login["']/i.test(snippet))
    ) {
      throw new MoodleError(
        "Moodle returned a login page instead of the requested file.",
        {
          code: "AUTH_ERROR",
          hint:
            mode === "session"
              ? "Refresh MOODLE_SESSION_COOKIE from an active Moodle browser session."
              : "Verify MOODLE_TOKEN and file download permissions on the External Service.",
          knownSecrets: this.getKnownSecrets(),
        }
      );
    }

    const safeUrl = getSafeUrl(currentUrl);
    const pathSegments = safeUrl.pathname.split("/").filter(Boolean);
    const filename = decodeURIComponent(
      pathSegments[pathSegments.length - 1] || fallbackFilename
    );

    return {
      buffer,
      contentType,
      filename: String(redactSecrets(filename, this.getKnownSecrets())),
      size: buffer.byteLength,
      url: safeUrl.toString(),
      etag: response.headers.get("etag") ?? undefined,
      lastModified: response.headers.get("last-modified") ?? undefined,
      authUsed: mode,
    };
  }

  private async sleep(ms: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
}
