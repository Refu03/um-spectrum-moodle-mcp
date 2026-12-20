import { MoodleError } from "./errors.js";

/**
 * Strips HTML tags and decodes common HTML entities to produce clean plain text
 * while preserving paragraph/line breaks for readability.
 */
export function htmlToPlainText(html: string | undefined | null): string {
  if (!html) return "";

  return html
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/\s*(?:p|div|li|tr|h[1-6]|blockquote)\s*>/gi, "\n")
    .replace(/<\s*li[^>]*>/gi, "- ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Validates that a URL belongs to the configured Moodle host over HTTP/HTTPS
 * (prevents SSRF against internal/arbitrary external hosts).
 */
export function validateSameHostMoodleUrl(targetUrl: string, moodleBaseUrl: string): URL {
  let parsedTarget: URL;
  let parsedBaseUrl: URL;

  try {
    parsedTarget = new URL(targetUrl);
  } catch {
    throw new MoodleError("Invalid URL format.", {
      code: "SSRF_BLOCKED",
    });
  }

  try {
    parsedBaseUrl = new URL(moodleBaseUrl);
  } catch {
    throw new MoodleError("Invalid configured MOODLE_BASE_URL.", {
      code: "SSRF_BLOCKED",
    });
  }

  if (parsedTarget.protocol !== "https:" && parsedTarget.protocol !== "http:") {
    throw new MoodleError(
      `Blocked URL with unsupported protocol '${parsedTarget.protocol}'.`,
      { code: "SSRF_BLOCKED" }
    );
  }

  if (parsedTarget.host.toLowerCase() !== parsedBaseUrl.host.toLowerCase()) {
    throw new MoodleError(
      `Blocked URL host '${parsedTarget.host}' because it does not match configured Moodle host '${parsedBaseUrl.host}'.`,
      { code: "SSRF_BLOCKED" }
    );
  }

  return parsedTarget;
}

/**
 * Validates that a Moodle file URL belongs to the configured Moodle host
 * and points to a permitted Moodle pluginfile endpoint
 * (prevents SSRF against internal/arbitrary external hosts).
 */
export function validateMoodleFileUrl(fileUrl: string, moodleBaseUrl: string): URL {
  const parsedFileUrl = validateSameHostMoodleUrl(fileUrl, moodleBaseUrl);
  const parsedBaseUrl = new URL(moodleBaseUrl);

  const basePath = parsedBaseUrl.pathname.replace(/\/+$/, "");
  const allowedPrefixes = [
    `${basePath}/webservice/pluginfile.php`,
    `${basePath}/pluginfile.php`,
    `${basePath}/tokenpluginfile.php`,
  ];

  const isAllowedPath = allowedPrefixes.some((prefix) =>
    parsedFileUrl.pathname.startsWith(prefix)
  );

  if (!isAllowedPath) {
    throw new MoodleError(
      "Blocked file URL path: only Moodle pluginfile.php endpoints on the configured Moodle host are permitted.",
      { code: "SSRF_BLOCKED" }
    );
  }

  return parsedFileUrl;
}

/**
 * Checks whether a redirect URL points to a Moodle login/SSO page.
 */
export function isMoodleLoginUrl(url: URL, moodleBaseUrl: string): boolean {
  const basePath = new URL(moodleBaseUrl).pathname.replace(/\/+$/, "");
  const path = url.pathname.toLowerCase();
  return (
    path.startsWith(`${basePath.toLowerCase()}/login/`) ||
    path === `${basePath.toLowerCase()}/login` ||
    path.includes("/auth/shibboleth/") ||
    path.includes("/auth/oidc/") ||
    path.includes("/auth/oauth2/")
  );
}
