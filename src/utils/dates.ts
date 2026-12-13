export interface FormattedDate {
  unix: number;
  iso: string;
  formatted: string;
  timezone: string;
}

/**
 * Validates an IANA timezone string, falling back to UTC if invalid.
 */
export function resolveTimezone(timezone?: string | null): string {
  if (!timezone || timezone === "99" || timezone === "Server" || timezone.trim() === "") {
    return "UTC";
  }
  try {
    Intl.DateTimeFormat(undefined, { timeZone: timezone });
    return timezone;
  } catch {
    return "UTC";
  }
}

/**
 * Converts a Moodle Unix timestamp (seconds) into ISO and human-readable forms.
 * Returns null if the timestamp is missing or <= 0.
 */
export function formatMoodleTimestamp(
  unixSeconds: number | undefined | null,
  timezone = "UTC"
): FormattedDate | null {
  if (unixSeconds === undefined || unixSeconds === null || unixSeconds <= 0) {
    return null;
  }

  const tz = resolveTimezone(timezone);
  const date = new Date(unixSeconds * 1000);
  const formatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZoneName: "short",
  }).format(date);

  return {
    unix: unixSeconds,
    iso: date.toISOString(),
    formatted,
    timezone: tz,
  };
}

/**
 * Calculates whole/fractional days from `nowUnix` until `targetUnix`.
 * Negative values indicate the target is in the past.
 */
export function daysUntil(targetUnix: number, nowUnix = Math.floor(Date.now() / 1000)): number {
  return Math.round(((targetUnix - nowUnix) / 86400) * 10) / 10;
}
