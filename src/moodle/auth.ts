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
