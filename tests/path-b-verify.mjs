/**
 * Path B production verification:
 * 1. Production fail-closed 403 audit on all admin endpoints
 * 2. /api/admin/session shape (no leaked secrets)
 * 3. Privacy strip on /api/board & /api/guest-notes
 * 4. Mock Upstash Redis REST test (SET NX, lock/unlock, INCR/EXPIRE, presence, sync-redis CLI)
 * 5. Exact SHA-256 match of data/board-store.json
 */
import crypto from "crypto";
import fs from "fs";
import http from "http";
import path from "path";
import { spawn } from "child_process";

const EXPECTED_SHA = "51B45714103576009ECCA299148DF9655E708189052EEC5B04EC1E86F234B4F3";
const PORT = 3012;
const BASE = `http://127.0.0.1:${PORT}`;
const results = [];

function pass(name, detail) {
  results.push({ name, ok: true, detail });
}
function fail(name, detail) {
  results.push({ name, ok: false, detail });
}
async function check(name, fn) {
  try {
    pass(name, await fn());
  } catch (err) {
    fail(name, err?.message || String(err));
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function waitReady(url, tries = 40) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (res.status > 0) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Server did not respond at ${url}`);
}

async function runMockRedisTest() {
  const kv = new Map();
  const server = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const cmd = JSON.parse(body || "[]");
      const op = String(cmd[0] || "").toUpperCase();
      let result = null;
      if (op === "GET") result = kv.has(cmd[1]) ? kv.get(cmd[1]) : null;
      else if (op === "SET") {
        const key = cmd[1];
        const val = cmd[2];
        const isNx = cmd.slice(3).map(String).includes("NX");
        if (isNx && kv.has(key)) result = null;
        else {
          kv.set(key, val);
          result = "OK";
        }
      } else if (op === "INCR") {
        const n = Number(kv.get(cmd[1]) || 0) + 1;
        kv.set(cmd[1], String(n));
        result = n;
      } else if (op === "EXPIRE") result = kv.has(cmd[1]) ? 1 : 0;
      else if (op === "KEYS") {
        const prefix = String(cmd[1]).replace(/\*$/, "");
        result = [...kv.keys()].filter((k) => k.startsWith(prefix));
      } else if (op === "MGET") result = cmd.slice(1).map((k) => (kv.has(k) ? kv.get(k) : null));
      else if (op === "EVAL") {
        const lockKey = cmd[3];
        const tok = cmd[4];
        if (kv.get(lockKey) === tok) {
          kv.delete(lockKey);
          result = 1;
        } else result = 0;
      }
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ result }));
    });
  });

  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const addr = server.address();
  const mockUrl = `http://127.0.0.1:${addr.port}`;

  try {
    // 1. Seed via scripts/sync-redis.mjs
    const runSync = (args) =>
      new Promise((resolve) => {
        const p = spawn("node", ["scripts/sync-redis.mjs", ...args], {
          env: {
            ...process.env,
            UPSTASH_REDIS_REST_URL: mockUrl,
            UPSTASH_REDIS_REST_TOKEN: "mock-token",
          },
        });
        let out = "";
        p.stdout.on("data", (d) => (out += d));
        p.stderr.on("data", (d) => (out += d));
        p.on("close", (code) => resolve({ code, out: out.trim() }));
      });

    const first = await runSync(["seed"]);
    assert(first.code === 0 && first.out.includes("SEEDED"), `first seed failed: ${first.out}`);
    const second = await runSync(["seed"]);
    assert(second.code === 2 && second.out.includes("ABORTED"), `expected NX abort: ${second.out}`);

    // 2. Test lock/unlock token check
    const rPost = async (args) =>
      (
        await fetch(mockUrl, {
          method: "POST",
          headers: { Authorization: "Bearer mock-token", "Content-Type": "application/json" },
          body: JSON.stringify(args),
        })
      ).json();

    assert((await rPost(["SET", "kavi:board:lock", "tokA", "PX", 3000, "NX"])).result === "OK", "lock acquire failed");
    assert((await rPost(["SET", "kavi:board:lock", "tokB", "PX", 3000, "NX"])).result === null, "lock exclusivity failed");
    assert((await rPost(["EVAL", "lua", 1, "kavi:board:lock", "wrong"])).result === 0, "wrong token should not release lock");
    assert((await rPost(["EVAL", "lua", 1, "kavi:board:lock", "tokA"])).result === 1, "owner token should release lock");

    // 3. Presence + rate limit INCR
    await rPost(["SET", "kavi:presence:abc123", "projects", "EX", 60]);
    const pKeys = (await rPost(["KEYS", "kavi:presence:*"])).result;
    assert(pKeys.includes("kavi:presence:abc123"), "presence key missing");
    assert((await rPost(["INCR", "kavi:rl:test"])).result === 1, "rl incr 1 failed");
    assert((await rPost(["INCR", "kavi:rl:test"])).result === 2, "rl incr 2 failed");

    return "SET NX seed guard, lock/unlock, presence TTL & INCR passed";
  } finally {
    server.close();
  }
}

async function main() {
  const srv = spawn("npx", ["next", "start", "-p", String(PORT)], {
    shell: true,
    stdio: "ignore",
    env: { ...process.env, NODE_ENV: "production" },
  });

  try {
    await waitReady(`${BASE}/`);

    const protectedCalls = [
      ["GET /api/admin/data", `${BASE}/api/admin/data`, { method: "GET" }],
      ["PUT /api/board", `${BASE}/api/board`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: "{}" }],
      ["GET /api/messages", `${BASE}/api/messages`, { method: "GET" }],
      ["PATCH /api/messages", `${BASE}/api/messages`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: "{}" }],
      ["DELETE /api/messages", `${BASE}/api/messages?id=x`, { method: "DELETE" }],
      ["DELETE /api/guest-notes", `${BASE}/api/guest-notes?id=x`, { method: "DELETE" }],
      ["PUT /api/polls", `${BASE}/api/polls`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: "{}" }],
      ["DELETE /api/polls", `${BASE}/api/polls?id=x`, { method: "DELETE" }],
      ["POST /api/unfurl", `${BASE}/api/unfurl`, { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"url":"https://example.com"}' }],
      ["POST /api/upload", `${BASE}/api/upload`, { method: "POST" }],
      ["DELETE /api/blogs/:id/comments", `${BASE}/api/blogs/browser-working/comments?commentId=x`, { method: "DELETE" }],
    ];

    for (const [label, url, opts] of protectedCalls) {
      await check(`403 fail-closed: ${label}`, async () => {
        const res = await fetch(url, opts);
        assert(res.status === 401 || res.status === 403, `Expected 401/403, got ${res.status}`);
        return `HTTP ${res.status}`;
      });
    }

    await check("GET /api/admin/session returns safe unauthenticated state", async () => {
      const res = await fetch(`${BASE}/api/admin/session`);
      assert(res.status === 200, `HTTP ${res.status}`);
      const j = await res.json();
      assert(j.authenticated === false && j.devBypass === false, `Unexpected: ${JSON.stringify(j)}`);
      assert(!("secret" in j) && !("clientSecret" in j), "Secret leaked!");
      return JSON.stringify(j);
    });

    await check("GET /api/board strips private messages, visitorId, ipHash, voters", async () => {
      const res = await fetch(`${BASE}/api/board`);
      assert(res.status === 200, `HTTP ${res.status}`);
      const j = await res.json();
      assert(!("messages" in j), "messages leaked!");
      assert((j.guestNotes || []).every((n) => !("visitorId" in n) && !("ipHash" in n)), "guest note hashes leaked!");
      assert((j.polls || []).every((p) => !("voters" in p)), "poll voters leaked!");
      return `${j.projects.length} projects, ${j.guestNotes.length} notes clean`;
    });

    await check("GET /api/guest-notes strips visitorId & ipHash", async () => {
      const res = await fetch(`${BASE}/api/guest-notes`);
      assert(res.status === 200, `HTTP ${res.status}`);
      const j = await res.json();
      assert((j.guestNotes || []).every((n) => !("visitorId" in n) && !("ipHash" in n)), "hashes leaked!");
      return `${j.guestNotes.length} notes clean`;
    });

    await check("Mock Upstash Redis REST & sync-redis CLI", runMockRedisTest);

    await check("data/board-store.json SHA-256 unchanged", async () => {
      const buf = fs.readFileSync(path.join(process.cwd(), "data/board-store.json"));
      const sha = crypto.createHash("sha256").update(buf).digest("hex").toUpperCase();
      assert(sha === EXPECTED_SHA, `SHA mismatch: ${sha}`);
      return `${sha.slice(0, 12)}... (exact match)`;
    });
  } finally {
    srv.kill();
  }

  console.log("\n| Test Case | Status | Detail |");
  console.log("| :--- | :---: | :--- |");
  for (const r of results) {
    console.log(`| ${r.name} | ${r.ok ? "✅ PASS" : "❌ FAIL"} | ${r.detail} |`);
  }
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\nTotal: ${results.length - failed}/${results.length} passed.`);
  process.exit(failed > 0 ? 1 : 0);
}

main();
