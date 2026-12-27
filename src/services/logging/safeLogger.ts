/**
 * Safe application logger that prevents leaking secrets, tokens,
 * credentials, or personal information into device/crash logs.
 */

const SENSITIVE_KEY_PATTERN =
  /token|secret|password|passwd|auth|credential|cookie|key|email|phone|session/i;

function redactValue(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') {
    return value.length > 240 ? `${value.slice(0, 240)}...[truncated]` : value;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 20).map(redactValue);
  }
  if (typeof value === 'object') {
    const sanitized: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        sanitized[key] = '[REDACTED]';
      } else {
        sanitized[key] = redactValue(entry);
      }
    }
    return sanitized;
  }
  return value;
}

export const safeLogger = {
  info(message: string, context?: Record<string, unknown>): void {
    if (!__DEV__) return;
    if (context) {
      console.info(`[MADHAVA] ${message}`, redactValue(context));
    } else {
      console.info(`[MADHAVA] ${message}`);
    }
  },
  warn(message: string, context?: Record<string, unknown>): void {
    if (!__DEV__) return;
    if (context) {
      console.warn(`[MADHAVA] ${message}`, redactValue(context));
    } else {
      console.warn(`[MADHAVA] ${message}`);
    }
  },
  error(message: string, error?: unknown): void {
    const errorCode =
      error instanceof Error ? error.name : 'UnknownError';
    if (__DEV__) {
      console.error(`[MADHAVA] ${message} (${errorCode})`);
    }
    // Production crash reporting hook belongs here with PII scrubbing enabled.
  },
};
