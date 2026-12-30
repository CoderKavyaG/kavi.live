/**
 * Zero-dependency Upstash Redis REST client.
 * Uses plain fetch() so it works cleanly in Node.js serverless & Edge runtimes.
 */

const LOCK_RELEASE_LUA =
  'if redis.call("get", KEYS[1]) == ARGV[1] then return redis.call("del", KEYS[1]) else return 0 end';

export function getRedisConfig(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ""
  ).trim();
  if (!url || !token) return null;
  return { url, token };
}

export function isRedisConfigured(): boolean {
  return getRedisConfig() !== null;
}

export async function redisCommand<T = unknown>(
  args: (string | number)[]
): Promise<T> {
  const cfg = getRedisConfig();
  if (!cfg) {
    throw new Error("REDIS_NOT_CONFIGURED");
  }
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Upstash Redis HTTP ${res.status}: ${text.slice(0, 160)}`);
  }
  const json = (await res.json()) as { result?: T; error?: string };
  if (json.error) {
    throw new Error(`Upstash Redis error: ${json.error}`);
  }
  return json.result as T;
}

export async function redisGet(key: string): Promise<string | null> {
  const result = await redisCommand<string | null>(["GET", key]);
  return typeof result === "string" ? result : null;
}

export async function redisSet(
  key: string,
  value: string,
  opts?: { ex?: number; px?: number; nx?: boolean }
): Promise<"OK" | null> {
  const cmd: (string | number)[] = ["SET", key, value];
  if (opts?.ex) cmd.push("EX", opts.ex);
  if (opts?.px) cmd.push("PX", opts.px);
  if (opts?.nx) cmd.push("NX");
  const result = await redisCommand<"OK" | null>(cmd);
  return result === "OK" ? "OK" : null;
}

export async function redisDel(...keys: string[]): Promise<number> {
  if (keys.length === 0) return 0;
  return redisCommand<number>(["DEL", ...keys]);
}

export async function redisIncr(key: string): Promise<number> {
  return redisCommand<number>(["INCR", key]);
}

export async function redisExpire(key: string, seconds: number): Promise<number> {
  return redisCommand<number>(["EXPIRE", key, seconds]);
}

export async function redisKeys(pattern: string): Promise<string[]> {
  const res = await redisCommand<string[]>(["KEYS", pattern]);
  return Array.isArray(res) ? res : [];
}

export async function redisMGet(keys: string[]): Promise<(string | null)[]> {
  if (keys.length === 0) return [];
  const res = await redisCommand<(string | null)[]>(["MGET", ...keys]);
  return Array.isArray(res) ? res : [];
}

export async function redisAcquireLock(
  lockKey: string,
  token: string,
  ttlMs = 3000,
  maxWaitMs = 2500
): Promise<boolean> {
  const deadline = Date.now() + maxWaitMs;
  while (Date.now() < deadline) {
    const ok = await redisSet(lockKey, token, { px: ttlMs, nx: true });
    if (ok === "OK") return true;
    await new Promise((r) => setTimeout(r, 45 + Math.floor(Math.random() * 45)));
  }
  return false;
}

export async function redisReleaseLock(
  lockKey: string,
  token: string
): Promise<void> {
  try {
    await redisCommand(["EVAL", LOCK_RELEASE_LUA, 1, lockKey, token]);
  } catch {
    // Lock auto-expires via PX TTL
  }
}
