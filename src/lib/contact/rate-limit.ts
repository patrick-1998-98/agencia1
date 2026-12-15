/**
 * In-memory sliding-window rate limiter. On Vercel each function instance has
 * its own memory, so this only slows down bursts that hit a warm instance; the
 * honeypot and Turnstile (when enabled) are the real spam defence. Swap for a
 * shared store (Upstash Redis) if that stops being enough.
 */
export interface RateLimitResult {
  ok: boolean;
  /** Seconds until the oldest hit leaves the window (only when blocked). */
  retryAfter: number;
}

export function createRateLimiter({
  limit,
  windowMs,
  maxKeys = 10_000,
}: {
  limit: number;
  windowMs: number;
  maxKeys?: number;
}) {
  const hits = new Map<string, number[]>();

  function prune(now: number) {
    for (const [key, times] of hits) {
      const fresh = times.filter((t) => now - t < windowMs);
      if (fresh.length) hits.set(key, fresh);
      else hits.delete(key);
    }
  }

  return {
    check(key: string, now = Date.now()): RateLimitResult {
      if (hits.size > maxKeys) prune(now);
      const times = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (times.length >= limit) {
        hits.set(key, times);
        const oldest = times[0] ?? now;
        return { ok: false, retryAfter: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)) };
      }
      times.push(now);
      hits.set(key, times);
      return { ok: true, retryAfter: 0 };
    },
    reset() {
      hits.clear();
    },
  };
}

/**
 * Client IP on Vercel. The edge sets `x-real-ip` and overwrites
 * `x-forwarded-for` with the client address (it does not append to a value the
 * client sent), so the first entry is trustworthy there. Prefer `x-real-ip`.
 */
export function clientIp(headers: Headers, fallback?: string): string {
  const candidates = [
    headers.get('x-real-ip'),
    headers.get('x-forwarded-for')?.split(',')[0],
    fallback,
  ];
  for (const value of candidates) {
    const ip = value?.trim();
    if (ip && ip.length <= 64) return ip;
  }
  return 'unknown';
}
