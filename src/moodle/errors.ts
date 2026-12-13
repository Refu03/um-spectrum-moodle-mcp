import { redactSecrets } from "../utils/logger.js";

export type MoodleErrorCode =
  | "AUTH_ERROR"
  | "PERMISSION_ERROR"
  | "UNSUPPORTED_FUNCTION"
  | "NOT_FOUND"
  | "NETWORK_ERROR"
  | "TIMEOUT_ERROR"
  | "RATE_LIMIT_ERROR"
  | "INVALID_RESPONSE"
  | "SSRF_BLOCKED"
  | "MOODLE_EXCEPTION";

export class MoodleError extends Error {
  public readonly code: MoodleErrorCode;
  public readonly wsfunction?: string;
  public readonly moodleErrorCode?: string;
  public readonly httpStatus?: number;
  public readonly retryable: boolean;

  constructor(
    message: string,
    options: {
      code: MoodleErrorCode;
      wsfunction?: string;
      moodleErrorCode?: string;
      httpStatus?: number;
      retryable?: boolean;
      cause?: unknown;
    }
  ) {
    super(String(redactSecrets(message)), { cause: options.cause });
    this.name = "MoodleError";
    this.code = options.code;
    this.wsfunction = options.wsfunction;
    this.moodleErrorCode = options.moodleErrorCode;
    this.httpStatus = options.httpStatus;
    this.retryable = options.retryable ?? false;
  }
}

export interface RawMoodleException {
  exception?: string;
  errorcode?: string;
  message?: string;
  debuginfo?: string;
}

export function isMoodleExceptionPayload(data: unknown): data is RawMoodleException {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return false;
  }
  const obj = data as Record<string, unknown>;
  return typeof obj.exception === "string" || typeof obj.errorcode === "string";
}

/**
 * Maps a raw Moodle JSON exception into a structured, safe MoodleError.
 */
export function mapMoodleException(
  payload: RawMoodleException,
  wsfunction: string,
  knownSecrets: string[] = []
): MoodleError {
  const errCode = payload.errorcode ?? "unknown";
  const rawMessage = payload.message ?? payload.exception ?? "Moodle API error";
  const safeMessage = String(redactSecrets(rawMessage, knownSecrets));

  if (
    errCode === "invalidtoken" ||
    errCode === "expiredtoken" ||
    errCode === "requireloginerror"
  ) {
    return new MoodleError(
      `Moodle authentication failed (${errCode}): ${safeMessage}. Verify MOODLE_TOKEN and ensure the external service token is active.`,
      {
        code: "AUTH_ERROR",
        wsfunction,
        moodleErrorCode: errCode,
        retryable: false,
      }
    );
  }

  if (
    errCode === "accessexception" ||
    errCode === "nopermissions" ||
    errCode === "webservice_access_exception" ||
    errCode === "cannotviewcourse"
  ) {
    return new MoodleError(
      `Insufficient Moodle permissions for '${wsfunction}' (${errCode}): ${safeMessage}. Check external service capabilities and course enrolment.`,
      {
        code: "PERMISSION_ERROR",
        wsfunction,
        moodleErrorCode: errCode,
        retryable: false,
      }
    );
  }

  if (
    errCode === "invalidfunction" ||
    errCode === "missingimpl" ||
    errCode === "servicenotavailable"
  ) {
    return new MoodleError(
      `Moodle function '${wsfunction}' is not supported or not enabled in the configured external service (${errCode}): ${safeMessage}.`,
      {
        code: "UNSUPPORTED_FUNCTION",
        wsfunction,
        moodleErrorCode: errCode,
        retryable: false,
      }
    );
  }

  if (errCode === "dml_missing_record_exception" || errCode === "invalidrecord") {
    return new MoodleError(
      `Requested Moodle record was not found in '${wsfunction}' (${errCode}): ${safeMessage}.`,
      {
        code: "NOT_FOUND",
        wsfunction,
        moodleErrorCode: errCode,
        retryable: false,
      }
    );
  }

  return new MoodleError(
    `Moodle API error in '${wsfunction}' (${errCode}): ${safeMessage}`,
    {
      code: "MOODLE_EXCEPTION",
      wsfunction,
      moodleErrorCode: errCode,
      retryable: false,
    }
  );
}
