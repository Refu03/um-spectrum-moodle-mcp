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
  public readonly hint?: string;
  public readonly retryable: boolean;

  constructor(
    message: string,
    options: {
      code: MoodleErrorCode;
      wsfunction?: string;
      moodleErrorCode?: string;
      httpStatus?: number;
      hint?: string;
      retryable?: boolean;
      knownSecrets?: Array<string | undefined | null>;
      cause?: unknown;
    }
  ) {
    const secrets = options.knownSecrets ?? [];
    super(String(redactSecrets(message, secrets)), { cause: options.cause });
    this.name = "MoodleError";
    this.code = options.code;
    this.wsfunction = options.wsfunction;
    this.moodleErrorCode = options.moodleErrorCode;
    this.httpStatus = options.httpStatus;
    this.hint = options.hint ? String(redactSecrets(options.hint, secrets)) : undefined;
    this.retryable = options.retryable ?? false;
  }
}

export interface StructuredWarning {
  scope: string;
  itemId?: number | string;
  itemName?: string;
  code: string;
  moodleErrorCode?: string;
  httpStatus?: number;
  message: string;
  hint?: string;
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
 * Converts an error thrown while processing a single item in a batch into a
 * structured, secret-redacted warning so partial failures do not abort the batch.
 */
export function toStructuredWarning(
  err: unknown,
  context: {
    scope: string;
    itemId?: number | string;
    itemName?: string;
  },
  knownSecrets: Array<string | undefined | null> = []
): StructuredWarning {
  if (err instanceof MoodleError) {
    return {
      scope: context.scope,
      ...(context.itemId !== undefined ? { itemId: context.itemId } : {}),
      ...(context.itemName ? { itemName: context.itemName } : {}),
      code: err.code,
      ...(err.moodleErrorCode ? { moodleErrorCode: err.moodleErrorCode } : {}),
      ...(err.httpStatus !== undefined ? { httpStatus: err.httpStatus } : {}),
      message: String(redactSecrets(err.message, knownSecrets)),
      ...(err.hint ? { hint: String(redactSecrets(err.hint, knownSecrets)) } : {}),
    };
  }

  const rawMsg = err instanceof Error ? err.message : String(err);
  return {
    scope: context.scope,
    ...(context.itemId !== undefined ? { itemId: context.itemId } : {}),
    ...(context.itemName ? { itemName: context.itemName } : {}),
    code: "PARTIAL_FAILURE",
    message: String(redactSecrets(rawMsg, knownSecrets)),
  };
}

/**
 * Maps a raw Moodle JSON exception into a structured, safe MoodleError with actionable hints.
 */
export function mapMoodleException(
  payload: RawMoodleException,
  wsfunction: string,
  knownSecrets: Array<string | undefined | null> = []
): MoodleError {
  const errCode = (payload.errorcode ?? "unknown").toLowerCase();
  const rawMessage = payload.message ?? payload.exception ?? "Moodle API error";
  const safeMessage = String(redactSecrets(rawMessage, knownSecrets));
  const safeException = payload.exception
    ? String(redactSecrets(payload.exception, knownSecrets))
    : "";

  if (
    errCode === "invalidtoken" ||
    errCode === "expiredtoken" ||
    errCode === "requireloginerror" ||
    errCode === "invalidlogin" ||
    errCode === "invalidsesskey" ||
    errCode === "servicerequireslogin"
  ) {
    const hint =
      errCode === "invalidsesskey" || errCode === "requireloginerror"
        ? "Your Moodle session or token is invalid or expired. Renew MOODLE_TOKEN in Moodle (or refresh MOODLE_SESSION_COOKIE from an active browser session)."
        : "Verify MOODLE_TOKEN is active and not expired. If your university disables /user/managetoken.php or blocks tokens via SSO, configure read-only MOODLE_SESSION_COOKIE fallback.";
    return new MoodleError(
      `Moodle authentication failed (${errCode}): ${safeMessage}.`,
      {
        code: "AUTH_ERROR",
        wsfunction,
        moodleErrorCode: errCode,
        hint,
        retryable: false,
        knownSecrets,
      }
    );
  }

  if (
    errCode === "cannotdownloadfiles" ||
    errCode === "webservice_download_disabled" ||
    errCode === "storedfilecannotread" ||
    (wsfunction.includes("pluginfile") && errCode === "accessexception")
  ) {
    return new MoodleError(
      `Moodle file download is restricted (${errCode}): ${safeMessage}.`,
      {
        code: "PERMISSION_ERROR",
        wsfunction,
        moodleErrorCode: errCode,
        hint: "Enable 'Can download files' on the Moodle External Service, check group/availability restrictions on this file, or set MOODLE_SESSION_COOKIE for read-only browser session download fallback.",
        retryable: false,
        knownSecrets,
      }
    );
  }

  if (
    errCode === "requiregroupmember" ||
    errCode === "notingroup" ||
    errCode === "cannotviewdiscussion" ||
    errCode === "restricted" ||
    errCode === "nopermissiontoview"
  ) {
    return new MoodleError(
      `Access to '${wsfunction}' is restricted (${errCode}): ${safeMessage}.`,
      {
        code: "PERMISSION_ERROR",
        wsfunction,
        moodleErrorCode: errCode,
        hint: "This course item, file, or forum is restricted by Moodle group membership or conditional availability settings for your account.",
        retryable: false,
        knownSecrets,
      }
    );
  }

  if (
    errCode === "accessexception" ||
    errCode === "nopermissions" ||
    errCode === "webservice_access_exception" ||
    errCode === "cannotviewcourse" ||
    safeException.toLowerCase().includes("webservice_access_exception")
  ) {
    return new MoodleError(
      `Insufficient Moodle permissions for '${wsfunction}' (${errCode}): ${safeMessage}.`,
      {
        code: "PERMISSION_ERROR",
        wsfunction,
        moodleErrorCode: errCode,
        hint: "Confirm this REST function is enabled on your Moodle External Service, your account is enrolled in the course, and no group/role restriction blocks access.",
        retryable: false,
        knownSecrets,
      }
    );
  }

  if (
    errCode === "invalidfunction" ||
    errCode === "missingimpl" ||
    errCode === "servicenotavailable" ||
    errCode === "webservice_not_enabled" ||
    errCode === "dml_missing_function"
  ) {
    return new MoodleError(
      `Moodle function '${wsfunction}' is not supported or disabled (${errCode}): ${safeMessage}.`,
      {
        code: "UNSUPPORTED_FUNCTION",
        wsfunction,
        moodleErrorCode: errCode,
        hint: `Add '${wsfunction}' to the Moodle External Service (or check available functions with 'npm run validate-connection').`,
        retryable: false,
        knownSecrets,
      }
    );
  }

  if (
    errCode === "dml_missing_record_exception" ||
    errCode === "invalidrecord" ||
    errCode === "invalidrecordunknown" ||
    errCode === "invalidcourseid" ||
    errCode === "filenotfound"
  ) {
    return new MoodleError(
      `Requested Moodle record was not found in '${wsfunction}' (${errCode}): ${safeMessage}.`,
      {
        code: "NOT_FOUND",
        wsfunction,
        moodleErrorCode: errCode,
        hint: "Verify the course ID, module ID, or file URL is still valid and visible to your account.",
        retryable: false,
        knownSecrets,
      }
    );
  }

  return new MoodleError(
    `Moodle API error in '${wsfunction}' (${errCode}): ${safeMessage}`,
    {
      code: "MOODLE_EXCEPTION",
      wsfunction,
      moodleErrorCode: errCode,
      hint: "Inspect Moodle External Service permissions or run 'npm run validate-connection' to check site capabilities.",
      retryable: false,
      knownSecrets,
    }
  );
}
