import { NextRequest, NextResponse } from "next/server";
import { isRedisConfigured, redisExpire, redisIncr } from "@/lib/redis";

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 2000;

function prune(now: number) {
  if (buckets.size < MAX_BUCKETS) return;
  for (const [k, v] of buckets.entries()) {
    if (now > v.resetAt) buckets.delete(k);
  }
}

export function getRateKey(req: NextRequest, scope: string): string {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "local";
  return `${scope}:${ip}`;
}

/**
 * Lightweight in-memory sliding-window rate limiter (sync fallback).
 */
export function checkRateLimit(
  req: NextRequest,
  scope: string,
  limit = 15,
  windowMs = 60_000
): NextResponse | null {
  const now = Date.now();
  prune(now);
  const key = getRateKey(req, scope);
  const existing = buckets.get(key);
  if (!existing || now > existing.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }
  if (existing.count >= limit) {
    const retrySec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return NextResponse.json(
      { error: "Too many requests — slow down a bit and try again shortly." },
      { status: 429, headers: { "Retry-After": String(retrySec) } }
    );
  }
  existing.count += 1;
  return null;
}

/**
 * Distributed Upstash Redis rate limiter (INCR + EXPIRE) with automatic in-memory fallback.
 */
export async function checkRateLimitAsync(
  req: NextRequest,
  scope: string,
  limit = 15,
  windowMs = 60_000
): Promise<NextResponse | null> {
  if (!isRedisConfigured()) {
    return checkRateLimit(req, scope, limit, windowMs);
  }
  try {
    const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
    const bucket = Math.floor(Date.now() / windowMs);
    const key = `kavi:rl:${getRateKey(req, scope)}:${bucket}`;
    const count = await redisIncr(key);
    if (count === 1) {
      await redisExpire(key, windowSec + 2);
    }
    if (count > limit) {
      return NextResponse.json(
        { error: "Too many requests — slow down a bit and try again shortly." },
        { status: 429, headers: { "Retry-After": String(windowSec) } }
      );
    }
    return null;
  } catch {
    return checkRateLimit(req, scope, limit, windowMs);
  }
}
