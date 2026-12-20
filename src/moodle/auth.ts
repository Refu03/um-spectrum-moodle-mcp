import { validateMoodleFileUrl } from "./validators.js";

/**
 * Encodes nested Moodle REST parameters (arrays and plain objects) into
 * PHP/Moodle-compatible form-urlencoded key/value pairs, e.g.:
 *   courseids: [1, 2] -> courseids[0]=1&courseids[1]=2
 *   options: { timestart: 123 } -> options[timestart]=123
 */
export function encodeMoodleParams(
  params: Record<string, unknown>,
  prefix = ""
): URLSearchParams {
  const searchParams = new URLSearchParams();

  const appendValue = (key: string, value: unknown): void => {
    if (value === undefined || value === null) {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item, index) => {
        appendValue(`${key}[${index}]`, item);
      });
      return;
    }

    if (typeof value === "object") {
      for (const [subKey, subVal] of Object.entries(value as Record<string, unknown>)) {
        appendValue(`${key}[${subKey}]`, subVal);
      }
      return;
    }

    if (typeof value === "boolean") {
      searchParams.append(key, value ? "1" : "0");
      return;
    }

    searchParams.append(key, String(value));
  };

  for (const [key, value] of Object.entries(params)) {
    const fullKey = prefix ? `${prefix}[${key}]` : key;
    appendValue(fullKey, value);
  }

  return searchParams;
}

/**
 * Builds an authenticated Moodle webservice/pluginfile.php URL.
 * Validates the target URL against the configured Moodle host to prevent SSRF.
 */
export function buildAuthenticatedFileUrl(
  rawFileUrl: string,
  moodleBaseUrl: string,
  token: string
): URL {
  const parsed = validateMoodleFileUrl(rawFileUrl, moodleBaseUrl);
  const basePath = new URL(moodleBaseUrl).pathname.replace(/\/+$/, "");

  // Moodle sometimes returns /pluginfile.php/... instead of /webservice/pluginfile.php/...
  const standardPluginPath = `${basePath}/pluginfile.php`;
  const wsPluginPath = `${basePath}/webservice/pluginfile.php`;
  if (parsed.pathname.startsWith(standardPluginPath) && !parsed.pathname.startsWith(wsPluginPath)) {
    parsed.pathname = wsPluginPath + parsed.pathname.slice(standardPluginPath.length);
  }

  parsed.searchParams.set("token", token);
  return parsed;
}

/**
 * Builds a browser-session Moodle /pluginfile.php URL (without token query param).
 * Validates the target URL against the configured Moodle host to prevent SSRF.
 */
export function buildSessionFileUrl(
  rawFileUrl: string,
  moodleBaseUrl: string
): URL {
  const parsed = validateMoodleFileUrl(rawFileUrl, moodleBaseUrl);
  const basePath = new URL(moodleBaseUrl).pathname.replace(/\/+$/, "");

  // Convert /webservice/pluginfile.php/... back to /pluginfile.php/... for browser session cookie auth
  const standardPluginPath = `${basePath}/pluginfile.php`;
  const wsPluginPath = `${basePath}/webservice/pluginfile.php`;
  if (parsed.pathname.startsWith(wsPluginPath)) {
    parsed.pathname = standardPluginPath + parsed.pathname.slice(wsPluginPath.length);
  }

  parsed.searchParams.delete("token");
  parsed.searchParams.delete("wstoken");
  return parsed;
}

const READ_ONLY_WS_PREFIXES = [
  "core_webservice_get_",
  "core_enrol_get_",
  "core_course_get_",
  "core_course_search_",
  "core_completion_get_",
  "core_calendar_get_",
  "mod_assign_get_",
  "mod_quiz_get_",
  "mod_forum_get_",
  "mod_page_get_",
  "mod_resource_get_",
  "mod_folder_get_",
  "gradereport_overview_get_",
  "gradereport_user_get_",
];

const FORBIDDEN_WRITE_ACTION_RE =
  /(?:^|_)(create|update|delete|remove|submit|save|add|send|post|unenrol|upload|edit|set|mark|start_attempt|process_attempt|finish_attempt|enrol_users|save_grade|update_grade)(?:$|_)/i;

/**
 * Returns true if the Moodle web service function name represents a write/mutation action.
 */
export function isWriteMoodleFunction(wsfunction: string): boolean {
  const normalized = wsfunction.trim().toLowerCase();
  if (READ_ONLY_WS_PREFIXES.some((prefix) => normalized.startsWith(prefix))) {
    return false;
  }
  return FORBIDDEN_WRITE_ACTION_RE.test(normalized);
}

/**
 * Strictly enforces that only read-only Moodle webservice/AJAX functions are called.
 */
export function assertReadOnlyMoodleFunction(wsfunction: string): void {
  const normalized = wsfunction.trim().toLowerCase();
  const matchesAllowedPrefix = READ_ONLY_WS_PREFIXES.some((prefix) =>
    normalized.startsWith(prefix)
  );
  if (!matchesAllowedPrefix || FORBIDDEN_WRITE_ACTION_RE.test(normalized)) {
    throw new Error(
      `Blocked non-read-only Moodle function '${wsfunction}'. This MCP server is strictly read-only.`
    );
  }
}
