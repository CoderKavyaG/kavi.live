/**
 * Upstash Redis sync utility for kavi.live
 *
 * Usage:
 *   npm run redis:seed              # seed kavi:board:state only if missing
 *   npm run redis:seed -- --force   # overwrite existing Redis state with local JSON
 *   npm run redis:pull              # pull live Redis state into data/board-store.backup.json
 *   npm run redis:pull -- --write   # pull live Redis state directly into data/board-store.json
 */
import fs from "fs";
import path from "path";

const BOARD_KEY = "kavi:board:state";
const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "board-store.json");
const BACKUP_PATH = path.join(DATA_DIR, "board-store.backup.json");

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

if (!url || !token) {
  console.error(
    "Missing UPSTASH_REDIS_REST_URL / KV_REST_API_URL or UPSTASH_REDIS_REST_TOKEN / KV_REST_API_TOKEN in environment."
  );
  process.exit(1);
}

async function redis(args) {
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) {
    throw new Error(`Redis HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  if (json.error) throw new Error(`Redis error: ${json.error}`);
  return json.result;
}

const mode = process.argv[2];
const flags = new Set(process.argv.slice(3));

async function main() {
  if (mode === "seed") {
    const force = flags.has("--force");
    if (!fs.existsSync(STORE_PATH)) {
      throw new Error(`Local store not found: ${STORE_PATH}`);
    }
    const raw = fs.readFileSync(STORE_PATH, "utf-8");
    JSON.parse(raw); // validate JSON before uploading

    if (force) {
      await redis(["SET", BOARD_KEY, raw]);
      console.log(`SEEDED (forced) ${BOARD_KEY} (${raw.length} bytes).`);
      return;
    }

    const res = await redis(["SET", BOARD_KEY, raw, "NX"]);
    if (res === "OK") {
      console.log(`SEEDED ${BOARD_KEY} (${raw.length} bytes).`);
    } else {
      console.error(
        `ABORTED: ${BOARD_KEY} already exists in Redis. Pass --force to overwrite.`
      );
      process.exit(2);
    }
    return;
  }

  if (mode === "pull") {
    const writeLive = flags.has("--write");
    const raw = await redis(["GET", BOARD_KEY]);
    if (!raw || typeof raw !== "string") {
      console.error(`Key ${BOARD_KEY} is empty or missing in Redis.`);
      process.exit(1);
    }
    const parsed = JSON.parse(raw);
    const pretty = JSON.stringify(parsed, null, 2);
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const target = writeLive ? STORE_PATH : BACKUP_PATH;
    const tmp = `${target}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, pretty, "utf-8");
    fs.renameSync(tmp, target);
    console.log(`PULLED ${BOARD_KEY} -> ${path.relative(process.cwd(), target)} (${pretty.length} bytes).`);
    return;
  }

  console.error("Usage: node scripts/sync-redis.mjs <seed|pull> [--force|--write]");
  process.exit(1);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
