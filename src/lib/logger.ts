import "server-only";

interface SafeErrorLogParams {
  route: string;
  operation: string;
  error: unknown;
  statusCode?: number;
}

/**
 * Logs strictly non-sensitive technical error metadata to server stdout/stderr.
 * NEVER logs API keys, tokens, cookies, personal identifiers, prompts,
 * symptom details, or image content.
 */
export function logApiError({
  route,
  operation,
  error,
  statusCode,
}: SafeErrorLogParams): void {
  const errObj =
    error && typeof error === "object" ? (error as Record<string, unknown>) : null;

  const code =
    typeof errObj?.code === "string"
      ? errObj.code
      : typeof errObj?.status === "number"
        ? String(errObj.status)
        : undefined;

  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof errObj?.message === "string"
        ? errObj.message
        : "Unknown technical error";

  // Redact any accidental key-like patterns before writing to logs
  const safeMessage = rawMessage
    .replace(/(sb_(?:publishable|secret)_[A-Za-z0-9_-]+)/gi, "[REDACTED_SUPABASE_KEY]")
    .replace(/(AIza[0-9A-Za-z_-]{20,}|AQ\.[0-9A-Za-z_-]{20,})/g, "[REDACTED_AI_KEY]")
    .replace(/(eyJ[0-9A-Za-z_-]+\.[0-9A-Za-z_-]+\.[0-9A-Za-z_-]+)/g, "[REDACTED_JWT]")
    .slice(0, 300);

  const hint =
    typeof errObj?.hint === "string" ? errObj.hint.slice(0, 200) : undefined;

  console.error(
    JSON.stringify({
      level: "error",
      timestamp: new Date().toISOString(),
      route,
      operation,
      ...(statusCode ? { statusCode } : {}),
      ...(code ? { code } : {}),
      message: safeMessage,
      ...(hint ? { hint } : {}),
    })
  );
}

export function isPermissionDeniedError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const code = (error as Record<string, unknown>).code;
  return code === "42501";
}
