// Fair-use rate limiting (in-memory token bucket per key, e.g. IP + actor).
// NOTE: in-memory buckets are per-process. For multi-instance deploys, move
// this to Redis/Upstash — the interface (rateLimit(key)) stays the same.

const MAX_PER_MIN = parseInt(process.env.RATE_MAX_PER_MIN || '6', 10);      // generous for humans
const MAX_PER_HOUR = parseInt(process.env.RATE_MAX_PER_HOUR || '120', 10); // bot brake, not a paywall for people
const WINDOW_MIN = 60_000, WINDOW_HOUR = 3_600_000;

interface Bucket { minutes: number[]; hours: number[]; }
const buckets = new Map<string, Bucket>();

function prune(arr: number[], since: number) { while (arr.length && arr[0] < since) arr.shift(); }

export function rateLimit(key: string): { ok: boolean; message?: string; retryAfterSec?: number } {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b) { b = { minutes: [], hours: [] }; buckets.set(key, b); }
  prune(b.minutes, now - WINDOW_MIN);
  prune(b.hours, now - WINDOW_HOUR);
  if (b.minutes.length >= MAX_PER_MIN) {
    const retry = Math.ceil((b.minutes[0] + WINDOW_MIN - now) / 1000);
    return { ok: false, message: 'You\'re generating very fast. IB AI is free — please wait a few seconds between image batches (fair-use protection).', retryAfterSec: Math.max(1, retry) };
  }
  if (b.hours.length >= MAX_PER_HOUR) {
    const retry = Math.ceil((b.hours[0] + WINDOW_HOUR - now) / 1000);
    return { ok: false, message: 'Hourly fair-use limit reached. This protects the free models for everyone — please try again later.', retryAfterSec: Math.max(1, retry) };
  }
  b.minutes.push(now); b.hours.push(now);
  if (buckets.size > 10000) buckets.clear();
  return { ok: true };
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for') || '';
  return (fwd.split(',')[0] || req.headers.get('x-real-ip') || 'unknown').trim();
}
