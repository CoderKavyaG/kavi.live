import { NextRequest, NextResponse } from "next/server";
import { checkRateLimitAsync } from "@/lib/rateLimit";
import { isRedisConfigured, redisKeys, redisMGet, redisSet } from "@/lib/redis";

export const dynamic = "force-dynamic";

interface PresenceEntry {
  zone: string;
  lastSeen: number;
}

const TTL_SEC = 60;
const TTL_MS = TTL_SEC * 1000;
const PRESENCE_PREFIX = "kavi:presence:";
const sessions = new Map<string, PresenceEntry>();

function prune(now: number) {
  for (const [id, entry] of sessions.entries()) {
    if (now - entry.lastSeen > TTL_MS) sessions.delete(id);
  }
}

const ALLOWED_ZONES = new Set([
  "center",
  "home",
  "experience",
  "projects",
  "graveyard",
  "blogs",
  "photos",
  "socials",
  "contact",
]);

function normalizeZone(raw?: string | null): string {
  const z = String(raw || "home").toLowerCase();
  const safe = ALLOWED_ZONES.has(z) ? z : "home";
  return safe === "center" ? "home" : safe;
}

async function summarize(excludeId?: string) {
  if (isRedisConfigured()) {
    try {
      const keys = await redisKeys(`${PRESENCE_PREFIX}*`);
      const values = keys.length > 0 ? await redisMGet(keys) : [];
      const others: { zone: string; label: string }[] = [];
      let activeCount = 0;
      keys.forEach((k, i) => {
        const val = values[i];
        if (!val) return;
        activeCount++;
        const id = k.slice(PRESENCE_PREFIX.length);
        if (excludeId && id === excludeId) return;
        const z = normalizeZone(val);
        others.push({ zone: z, label: `wanderer · near ${z}` });
      });
      return { activeCount, othersCount: others.length, others: others.slice(0, 8) };
    } catch {
      // Fall through to local summary
    }
  }

  const now = Date.now();
  prune(now);
  const others: { zone: string; label: string }[] = [];
  for (const [id, entry] of sessions.entries()) {
    if (excludeId && id === excludeId) continue;
    const z = normalizeZone(entry.zone);
    others.push({ zone: z, label: `wanderer · near ${z}` });
  }
  return {
    activeCount: sessions.size,
    othersCount: others.length,
    others: others.slice(0, 8),
  };
}

export async function GET(req: NextRequest) {
  const sid = req.nextUrl.searchParams.get("sid") || undefined;
  return NextResponse.json(await summarize(sid), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: NextRequest) {
  const limited = await checkRateLimitAsync(req, "presence", 30, 60_000);
  if (limited) return limited;
  try {
    const body = await req.json();
    const sid = String(body?.sessionId || "").trim().slice(0, 64);
    const zone = normalizeZone(body?.zone);
    if (!sid || sid.length < 6) {
      return NextResponse.json({ error: "Invalid sessionId" }, { status: 400 });
    }
    if (isRedisConfigured()) {
      await redisSet(`${PRESENCE_PREFIX}${sid}`, zone, { ex: TTL_SEC });
    } else {
      const now = Date.now();
      prune(now);
      sessions.set(sid, { zone, lastSeen: now });
    }
    return NextResponse.json(await summarize(sid), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
