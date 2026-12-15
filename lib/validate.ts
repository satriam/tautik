export const MAX_URL = 2048;

// Returns the normalized URL, or null if it is not a public-looking http(s) URL.
export function parseUrl(input: unknown, selfHost?: string): string | null {
  if (typeof input !== "string" || input.length > MAX_URL) return null;
  try {
    const u = new URL(input.trim());
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    if (u.username || u.password) return null;
    if (selfHost && u.host === selfHost) return null; // would redirect to itself
    return u.toString();
  } catch {
    return null;
  }
}

// shortcut: in-memory fixed window, per process; use Redis/edge limiter when deployed on several instances.
const hits = new Map<string, { n: number; reset: number }>();
export function rateLimit(key: string, max = 20, windowMs = 60_000, now = Date.now()) {
  const h = hits.get(key);
  if (!h || now > h.reset) {
    hits.set(key, { n: 1, reset: now + windowMs });
    return true;
  }
  return ++h.n <= max;
}
