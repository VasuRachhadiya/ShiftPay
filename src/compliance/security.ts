// Legal templates should be reviewed by qualified counsel before commercial launch.

const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_RE = /(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3}\)?[\s-]?)?\d{3}[\s-]?\d{4}/g;
const SECRET_KEY_RE = /^(?:password|passwd|pwd|secret|token|apikey|api_key|authorization|cookie|card|cvv)$/i;
const BEARER_RE = /Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi;
const JWT_RE = /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g;

export function redactPII(value: unknown, depth = 0): unknown {
  if (depth > 4) return '[TRUNCATED]';
  if (typeof value === 'string') {
    return value
      .replace(BEARER_RE, 'Bearer [REDACTED]')
      .replace(JWT_RE, '[JWT_REDACTED]')
      .replace(EMAIL_RE, '[EMAIL_REDACTED]')
      .replace(PHONE_RE, (m) => (m.replace(/\D/g, '').length >= 10 ? '[PHONE_REDACTED]' : m));
  }
  if (Array.isArray(value)) {
    return value.map((item) => redactPII(item, depth + 1));
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SECRET_KEY_RE.test(k) ? '[REDACTED]' : redactPII(v, depth + 1);
    }
    return out;
  }
  return value;
}

export const safeLog = {
  info: (...args: unknown[]) => {
    if (import.meta.env.DEV) {
      console.info(...args.map((a) => redactPII(a)));
    }
  },
  warn: (...args: unknown[]) => {
    console.warn(...args.map((a) => redactPII(a)));
  },
  error: (...args: unknown[]) => {
    console.error(...args.map((a) => redactPII(a)));
  },
};
