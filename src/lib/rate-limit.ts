// In-memory fixed window. Counters are per server instance and reset on restart,
// so on serverless hosting this is a first line of defence, not a global quota.
const MAX_KEYS = 5000;

export function createRateLimiter(limit: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  /** Returns 0 when allowed, otherwise the seconds left until the window resets. */
  return (key: string, now = Date.now()) => {
    const entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      hits.delete(key);
      if (hits.size >= MAX_KEYS) hits.delete(hits.keys().next().value!);
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return 0;
    }
    if (entry.count >= limit) return Math.ceil((entry.resetAt - now) / 1000);
    entry.count += 1;
    return 0;
  };
}

/** Vercel overwrites these headers; other proxies must do the same to be trusted. */
export function clientIp(request: Request) {
  return (
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ||
    "unknown"
  );
}
