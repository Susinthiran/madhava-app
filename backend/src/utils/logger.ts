const SENSITIVE_KEY_PATTERN =
  /password|passwd|secret|token|authorization|cookie|hash|email|credential/i;

function sanitize(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (typeof value === 'string') return value.slice(0, 200);
  if (Array.isArray(value)) return value.slice(0, 10).map(sanitize);
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SENSITIVE_KEY_PATTERN.test(k) ? '[REDACTED]' : sanitize(v);
    }
    return out;
  }
  return value;
}

export const logger = {
  info(message: string, meta?: Record<string, unknown>): void {
    if (meta) {
      console.info(`[MADHAVA-API] ${message}`, sanitize(meta));
    } else {
      console.info(`[MADHAVA-API] ${message}`);
    }
  },
  warn(message: string, meta?: Record<string, unknown>): void {
    if (meta) {
      console.warn(`[MADHAVA-API] ${message}`, sanitize(meta));
    } else {
      console.warn(`[MADHAVA-API] ${message}`);
    }
  },
  error(message: string, err?: unknown): void {
    const code = err instanceof Error ? err.name : 'UnknownError';
    console.error(`[MADHAVA-API] ${message} (${code})`);
  },
};
