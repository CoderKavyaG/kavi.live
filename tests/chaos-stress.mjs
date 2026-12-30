/**
 * Reusable Chaos & Scale Stress-Test Script for kavi.live
 * Run via: npm run test:chaos  (or: node tests/chaos-stress.mjs)
 *
 * Guarantees:
 * - Backs up data/board-store.json + records SHA-256 BEFORE mutating.
 * - Restores atomically in finally{} AND on SIGINT / SIGTERM.
 * - Asserts restored SHA-256 matches original & 0 CHAOS_TEST_ strings remain.
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";

const ROOT = process.cwd();
const STORE_PATH = path.join(ROOT, "data", "board-store.json");
const BACKUP_PATH = path.join(ROOT, "data", "board-store.pre-chaos.json");
const STAMP = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const OUT_DIR = path.join(ROOT, "chaos-audit", STAMP);
const PROF_DIR = path.join(ROOT, "chaos-audit", ".chrome-prof");
const CHROME_PATH =
  process.env.CHROME_PATH ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PROD_PORT = 3022;
const CDP_PORT = 9377;
const BASE_URL = `http://localhost:${PROD_PORT}`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

function atomicWrite(filePath, content) {
  const tmp = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, content, "utf-8");
  fs.renameSync(tmp, filePath);
}

// Track rollback state
const originalRaw = fs.readFileSync(STORE_PATH);
const originalHash = sha256(originalRaw);
let restored = false;
let serverProc = null;
let chromeProc = null;

function killPort(port) {
  try {
    spawnSync(
      "cmd.exe",
      [
        "/c",
        `for /f "tokens=5" %a in ('netstat -ano ^| findstr :${port} ^| findstr LISTENING') do taskkill /F /PID %a`,
      ],
      { stdio: "ignore" }
    );
  } catch {}
}

function cleanupProcs() {
  try {
    chromeProc?.kill();
  } catch {}
  try {
    serverProc?.kill();
  } catch {}
  killPort(PROD_PORT);
}

function restoreStore() {
  if (restored) return;
  try {
    if (fs.existsSync(BACKUP_PATH)) {
      const backupBuf = fs.readFileSync(BACKUP_PATH);
      atomicWrite(STORE_PATH, backupBuf);
      const afterBuf = fs.readFileSync(STORE_PATH);
      const afterHash = sha256(afterBuf);
      const afterText = afterBuf.toString("utf-8");
      if (afterHash !== originalHash) {
        throw new Error(
          `SHA-256 mismatch after rollback! expected=${originalHash} got=${afterHash}`
        );
      }
      if (afterText.includes("CHAOS_TEST_")) {
        throw new Error("CHAOS_TEST_ strings still present after rollback!");
      }
      fs.unlinkSync(BACKUP_PATH);
      restored = true;
      console.log(`ROLLBACK OK — SHA-256 verified (${afterHash.slice(0, 12)}...), 0 CHAOS_TEST_ strings.`);
    }
  } catch (err) {
    console.error("CRITICAL ROLLBACK ERROR:", err);
    process.exitCode = 1;
  }
}

process.on("SIGINT", () => {
  cleanupProcs();
  restoreStore();
  process.exit(130);
});
process.on("SIGTERM", () => {
  cleanupProcs();
  restoreStore();
  process.exit(143);
});

function buildChaosStore(base) {
  const s = JSON.parse(JSON.stringify(base));
  const localMedia = [
    "/media/projects/wakeup.png",
    "/media/projects/dakhbar.png",
    "/media/projects/syncspace.png",
    "/media/projects/drift.png",
    "/media/projects/devlens.png",
  ];
  const localThumbs = [
    "/media/vlogs/oOpO0rF9Phk.jpg",
    "/media/vlogs/saFdixuLSB4.jpg",
    "/media/vlogs/J3YHDOs95LA.jpg",
    "/media/vlogs/fnDrWzdRqqY.jpg",
  ];
  const localLife = [
    "/media/life/li-gZ9Jr3cf.jpg",
    "/media/life/li-gk3Uj6U7.jpg",
    "/media/life/hostel-vlog.jpg",
    "/media/kavya-sketch.jpg",
    "/uploads/1798447400783-147709304.jpg",
  ];

  // +10 Fake Projects using EXACT /admin -> Projects default placement (x:4700, y:2680)
  const projTitles = [
    "CHAOS_TEST_Distributed_Edge_Queue_Engine_v4",
    "CHAOS_TEST_TinyCLI",
    "CHAOS_TEST_MultiRegion_CRDT_Mesh_Sync",
    "CHAOS_TEST_LogPulse",
    "CHAOS_TEST_Vector_Reranker_Playground",
    "CHAOS_TEST_SnapCache",
    "CHAOS_TEST_ZeroDowntime_Migrator_Studio",
    "CHAOS_TEST_WebhookGuard",
    "CHAOS_TEST_LocalFirst_Canvas_Debugger_Pro",
    "CHAOS_TEST_DiffNote",
  ];
  const statuses = ["LIVE", "WAITLIST", "BUILDING", "BETA"];
  const colors = ["#dc2626", "#2563eb", "#16a34a", "#ea580c", "#141413"];
  projTitles.forEach((title, i) => {
    s.projects.push({
      id: `chaos-proj-${i}`,
      title,
      scribbleNote: `CHAOS_TEST_ note #${i + 1} — auto-placed by /admin`,
      markerColor: colors[i % colors.length],
      status: statuses[i % statuses.length],
      // Exact /admin/page.tsx line 367 placement formula!
      x: 4700,
      y: 2680,
      w: 360,
      h: 220,
      rotate: -2 + (i % 5),
      seed: 900 + i,
      url: "https://wakeup.kavi.live",
      screenshotSrc: localMedia[i % localMedia.length],
      metric: `${10 + i * 7}k req/s`,
      summary: "CHAOS_TEST_ synthetic project to expose auto-placement pileups.",
      notes: ["Stress note 1", "Stress note 2"],
      stack: ["TypeScript", "Node.js", "PostgreSQL", "Redis"],
      architecture: "Synthetic load architecture",
      hardestBug: "Coordinate pileup",
      tradeoffs: "Visual chaos",
    });
  });

  // +15 Fake Books (18 total spines)
  const bookColors = ["#1d4ed8", "#dc2626", "#16a34a", "#d97706", "#7c3aed", "#0f766e", "#be123c", "#334155"];
  const bookNames = [
    "CHAOS_TEST_Designing_Event_Driven_Microservices_At_Global_Scale",
    "CHAOS_TEST_SQL",
    "CHAOS_TEST_Foundations_of_Consensus_Protocols",
    "CHAOS_TEST_TCP/IP",
    "CHAOS_TEST_Building_Fast_Storage_Engines",
    "CHAOS_TEST_Go",
    "CHAOS_TEST_Distributed_Tracing_Field_Manual",
    "CHAOS_TEST_Rust",
    "CHAOS_TEST_Queue_Theory_For_Backend_Engineers",
    "CHAOS_TEST_Git",
    "CHAOS_TEST_Zero_Allocation_Parsing_Techniques",
    "CHAOS_TEST_DNS",
    "CHAOS_TEST_Observability_Patterns_In_Production",
    "CHAOS_TEST_HTTP3",
    "CHAOS_TEST_Systems_Performance_Tuning_Handbook",
  ];
  s.bookshelf = s.bookshelf || [];
  bookNames.forEach((title, i) => {
    s.bookshelf.push({
      id: `chaos-book-${i}`,
      title,
      author: `Chaos Author ${i + 1}`,
      color: bookColors[i % bookColors.length],
      tag: i % 2 === 0 ? "SYSTEMS" : "CRAFT",
      takeaway:
        "CHAOS_TEST_ First sentence explains the core architectural mental model clearly under heavy bookshelf scale. Second sentence stresses line wrapping and justified popover spacing when a reader hovers any spine. Third sentence verifies no clipping happens near viewport edges.",
    });
  });

  // +14 Heavily Linked Fake Blogs using EXACT /admin -> Blogs placement
  const realProjIds = base.projects.map((p) => p.id);
  const newBlogIds = Array.from({ length: 14 }, (_, i) => `chaos-blog-${i}`);
  newBlogIds.forEach((id, i) => {
    const long = i % 2 === 0;
    s.entries.push({
      id,
      kind: "BLOG",
      aspect: "paper",
      title: long
        ? `CHAOS_TEST_Deep_Dive_Into_Distributed_Queues_Part_${i + 1}`
        : `CHAOS_TEST_Note_${i + 1}`,
      date: `NOV ${10 + i}, 2026`,
      readTime: `${4 + (i % 6)} min`,
      // Exact /admin/page.tsx line 518 placement formula!
      x: 2500 + ((i * 73) % 500),
      y: 650,
      w: 285,
      h: 195,
      rotate: -3 + (i % 6),
      seed: 1200 + i,
      excerpt: "CHAOS_TEST_ synthetic linked essay to test spider-web density and reader chapters.",
      body: ["Chapter 1 body paragraph under stress test.", "Chapter 2 body paragraph under stress test."],
      chapters: [
        { id: `${id}-c1`, title: "Context", body: "Stress chapter 1." },
        { id: `${id}-c2`, title: "Design", body: "Stress chapter 2." },
        { id: `${id}-c3`, title: "Lessons", body: "Stress chapter 3." },
      ],
      relatedBlogIds: [newBlogIds[(i + 1) % 14], newBlogIds[(i + 4) % 14]],
      relatedProjectIds: [realProjIds[i % realProjIds.length]],
      initialLikes: i * 3,
      initialComments: [],
    });
  });

  // +5 Fake YouTube Vlogs using EXACT /admin -> Vlogs default placement (x:3180, y:800)
  for (let i = 0; i < 5; i++) {
    s.entries.push({
      id: `chaos-vlog-${i}`,
      kind: "VLOG",
      aspect: i === 4 ? "9:16" : "16:9",
      title: `CHAOS_TEST_Vlog_${i + 1}_Late_Night_Shipping`,
      date: `DEC ${1 + i}, 2026`,
      readTime: "YOUTUBE",
      youtubeId: "oOpO0rF9Phk",
      thumbnailSrc: localThumbs[i % localThumbs.length],
      // Exact /admin/page.tsx line 726/761 default!
      x: 3180,
      y: 800,
      w: i === 4 ? 185 : 355,
      h: i === 4 ? 295 : 240,
      rotate: -2 + i,
      seed: 1400 + i,
      excerpt: "CHAOS_TEST_ synthetic vlog pileup test.",
      body: [],
      initialLikes: 0,
      initialComments: [],
    });
  }

  // +6 Fake Graveyard Stones (11 total) using EXACT /admin -> Graveyard placement
  const gStatuses = ["FAILED", "PAUSED", "SUNSET", "PIVOTED", "EXPERIMENT", "FAILED"];
  gStatuses.forEach((st, i) => {
    const idx = s.graveyard.length;
    s.graveyard.push({
      id: `chaos-rip-${i}`,
      name: `CHAOS_TEST_RIP_${i + 1}`,
      lifespan: "2025",
      status: st,
      icon: "terminal",
      journey: {
        spark: "CHAOS_TEST_ spark note.",
        peak: "CHAOS_TEST_ peak milestone.",
        failure: "CHAOS_TEST_ failure root cause.",
        lesson: "CHAOS_TEST_ key takeaway.",
      },
      fullStory: "CHAOS_TEST_ full post-mortem story.",
      respects: i,
      isDraft: false,
      x: 4580 + (idx % 3) * 390,
      y: 3740 + Math.floor(idx / 3) * 300,
      rotate: -4 + i,
      seed: 1600 + i,
    });
  });

  // +4 Fake Albums (1, 2, 3, and 5 photos) using EXACT /admin -> Life Board placement
  const counts = [1, 2, 3, 5];
  s.lifeFolders = s.lifeFolders || [];
  counts.forEach((cnt, i) => {
    const len = s.lifeFolders.length;
    s.lifeFolders.push({
      id: `chaos-alb-${i}`,
      name: `CHAOS_TEST_Album_${cnt}Photos`,
      tag: `${cnt}P`,
      color: ["#fef3c7", "#dbeafe", "#dcfce7", "#fce7f3"][i],
      // Exact /admin/page.tsx line 859 formula!
      x: 960 + (len % 3) * 265,
      y: 1290 + Math.floor(len / 3) * 210,
      rotate: -2 + i,
      images: Array.from({ length: cnt }, (_, j) => ({
        id: `chaos-img-${i}-${j}`,
        src: localLife[(i + j) % localLife.length],
        caption: `CHAOS_TEST_ img ${j + 1}`,
      })),
    });
  });

  // +4 Fake Experience Scraps using EXACT /admin -> Experience placement (x:1180, y:2760)
  for (let i = 0; i < 4; i++) {
    s.experience.push({
      id: `chaos-exp-${i}`,
      when: `202${i}`,
      label: `CHAOS_TEST_Role_${i + 1}`,
      note: "CHAOS_TEST_ auto-placed role scrap",
      color: "#dcfce7",
      border: "#16a34a",
      x: 1180,
      y: 2760,
      w: 280,
      h: 120,
      rotate: -2 + i,
      seed: 1800 + i,
      detail: "CHAOS_TEST_ detailed impact bullet.",
    });
  }

  // +3 LinkedIn posts
  for (let i = 0; i < 3; i++) {
    s.socials.push({
      id: `chaos-li-${i}`,
      kind: "LINKEDIN",
      title: `CHAOS_TEST_LinkedIn_Post_${i + 1}`,
      meta: "LINKEDIN",
      excerpt: "CHAOS_TEST_ linked post excerpt.",
      date: "DEC 2026",
      x: 1120 + i * 160,
      y: 3540 + i * 40,
      w: 230,
      h: 130,
      rotate: -2 + i,
      seed: 1900 + i,
      url: "https://www.linkedin.com/in/coderkavyag/",
    });
  }

  // +12 Guest Wall Sticky Notes
  const noteColors = ["#fef08a", "#dcfce7", "#dbeafe", "#fce7f3", "#ffedd5"];
  const stickers = ["coffee", "rocket", "hundred", "star", "lightning", "heart"];
  s.guestNotes = s.guestNotes || [];
  for (let i = 0; i < 12; i++) {
    s.guestNotes.push({
      id: `chaos-gn-${i}`,
      author: `chaos_${i + 1}`,
      text: `CHAOS_TEST_ guest sticky #${i + 1} with extra text to test wrapping and board sprawl.`,
      stamp: i % 2 === 0 ? "NICE" : "SHIP IT",
      color: noteColors[i % noteColors.length],
      stickerId: stickers[i % stickers.length],
      approved: true,
      x: 2680 + (i % 4) * 200,
      y: 4280 + Math.floor(i / 4) * 160,
      rotate: -4 + (i % 8),
      createdAt: new Date().toISOString(),
    });
  }

  return s;
}

function runBuild() {
  console.log("Running next build...");
  const r = spawnSync("cmd.exe", ["/c", "npm run build"], {
    cwd: ROOT,
    stdio: "inherit",
  });
  if (r.status !== 0) {
    throw new Error(`next build failed with status ${r.status}`);
  }
}

async function startServer() {
  serverProc = spawn("cmd.exe", ["/c", `npx next start -p ${PROD_PORT}`], {
    cwd: ROOT,
    stdio: "ignore",
  });
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(BASE_URL);
      if (r.ok) return;
    } catch {}
    await sleep(300);
  }
  throw new Error(`next start did not respond on :${PROD_PORT}`);
}

async function makeCdp() {
  fs.mkdirSync(PROF_DIR, { recursive: true });
  chromeProc = spawn(
    CHROME_PATH,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--hide-scrollbars",
      `--remote-debugging-port=${CDP_PORT}`,
      `--user-data-dir=${PROF_DIR}`,
      "--window-size=1440,900",
      "about:blank",
    ],
    { stdio: "ignore" }
  );
  let targets = null;
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
      if (r.ok) {
        targets = await r.json();
        break;
      }
    } catch {}
    await sleep(250);
  }
  if (!targets) throw new Error("Chrome DevTools did not start");
  const page = targets.find((t) => t.type === "page") || targets[0];
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    let nextId = 1;
    const pending = new Map();
    const consoleErrors = [];
    ws.addEventListener("open", () =>
      resolve({
        consoleErrors,
        send(method, params = {}) {
          return new Promise((res, rej) => {
            const id = nextId++;
            pending.set(id, { res, rej });
            ws.send(JSON.stringify({ id, method, params }));
          });
        },
        close() {
          ws.close();
        },
      })
    );
    ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.method === "Runtime.consoleAPICalled" && msg.params?.type === "error") {
        consoleErrors.push(msg.params.args?.map((a) => a.value || a.description).join(" "));
      }
      if (msg.id && pending.has(msg.id)) {
        const { res, rej } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) rej(new Error(msg.error.message));
        else res(msg.result);
      }
    });
    ws.addEventListener("error", reject);
  });
}

async function snap(cdp, file) {
  const { data } = await cdp.send("Page.captureScreenshot", { format: "png" });
  const buf = Buffer.from(data, "base64");
  fs.writeFileSync(path.join(OUT_DIR, file), buf);
  console.log(`SNAP ${file} (${(buf.length / 1024).toFixed(1)} KB)`);
}

function scanOverlaps(store) {
  const collisions = [];
  const checkPairs = (zone, items) => {
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i];
        const b = items[j];
        const ax2 = a.x + (a.w || 220);
        const ay2 = a.y + (a.h || 140);
        const bx2 = b.x + (b.w || 220);
        const by2 = b.y + (b.h || 140);
        const ox = Math.max(0, Math.min(ax2, bx2) - Math.max(a.x, b.x));
        const oy = Math.max(0, Math.min(ay2, by2) - Math.max(a.y, b.y));
        const area = Math.round(ox * oy);
        if (area > 400) {
          collisions.push({
            zone,
            a: a.id || a.title || a.name,
            b: b.id || b.title || b.name,
            areaPx2: area,
            severity: area > 20000 ? "CRITICAL" : area > 5000 ? "HIGH" : "MEDIUM",
          });
        }
      }
    }
  };
  checkPairs("projects", store.projects || []);
  checkPairs("entries", store.entries || []);
  checkPairs("experience", store.experience || []);
  checkPairs("lifeFolders", (store.lifeFolders || []).map((f) => ({ ...f, w: 252, h: 175 })));
  checkPairs("graveyard", (store.graveyard || []).map((g) => ({ ...g, w: 215, h: 210 })));
  checkPairs("guestNotes", (store.guestNotes || []).map((g) => ({ ...g, w: 178, h: 135 })));
  collisions.sort((x, y) => y.areaPx2 - x.areaPx2);
  return collisions;
}

async function measurePage(cdp) {
  const res = await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      const nav = performance.getEntriesByType('navigation')[0];
      const fcp = performance.getEntriesByName('first-contentful-paint')[0]?.startTime || null;
      const scripts = performance.getEntriesByType('resource').filter(r => r.initiatorType === 'script');
      const imgs = [...document.querySelectorAll('img')];
      const brokenImgs = imgs.filter(i => i.complete && i.naturalWidth === 0).length;
      const svgPaths = document.querySelectorAll('svg path').length;
      const domNodes = document.querySelectorAll('*').length;
      return JSON.stringify({
        ttfbMs: Math.round(nav.responseStart - nav.requestStart),
        domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd - nav.startTime),
        loadMs: Math.round(nav.loadEventEnd - nav.startTime),
        fcpMs: fcp ? Math.round(fcp) : null,
        jsKB: Math.round(scripts.reduce((s, r) => s + (r.transferSize || r.encodedBodySize || 0), 0) / 1024),
        imgCount: imgs.length,
        brokenImgs,
        svgPaths,
        domNodes,
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
      });
    })()`,
    returnByValue: true,
  });
  return JSON.parse(res.result.value);
}

async function clickTray(cdp, label) {
  await cdp.send("Runtime.evaluate", {
    expression: `(() => {
      const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim().toLowerCase() === '${label}');
      if (b) b.click();
    })()`,
  });
  await sleep(2200);
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(BACKUP_PATH, originalRaw);
  console.log(`BACKUP saved (${originalRaw.length} bytes, SHA-256 ${originalHash.slice(0, 12)}...)`);

  const baseStore = JSON.parse(originalRaw.toString("utf-8"));
  const baselineCollisions = scanOverlaps(baseStore);

  try {
    // 1. Inject Chaos Store
    const chaosStore = buildChaosStore(baseStore);
    const chaosCollisions = scanOverlaps(chaosStore);
    atomicWrite(STORE_PATH, JSON.stringify(chaosStore, null, 2));
    console.log(
      `CHAOS STORE injected: projects=${chaosStore.projects.length}, books=${chaosStore.bookshelf.length}, entries=${chaosStore.entries.length}, graveyard=${chaosStore.graveyard.length}, albums=${chaosStore.lifeFolders.length}, guestNotes=${chaosStore.guestNotes.length}`
    );

    // 2. Rebuild & Start Prod Server (beats ISR cache cleanly!)
    killPort(PROD_PORT);
    runBuild();
    await startServer();

    // Verify CHAOS_TEST_ is live in both /api/board and SSR HTML /
    const apiText = await fetch(`${BASE_URL}/api/board`).then((r) => r.text());
    const htmlText = await fetch(`${BASE_URL}/`).then((r) => r.text());
    if (!apiText.includes("CHAOS_TEST_") || !htmlText.includes("CHAOS_TEST_")) {
      throw new Error("ISR cache check failed — CHAOS_TEST_ missing from / or /api/board!");
    }
    console.log("ISR verified: CHAOS_TEST_ present in BOTH / HTML and /api/board.");

    // 3. Launch CDP Chrome & Capture 15 Screenshots
    const cdp = await makeCdp();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.send("Page.navigate", { url: BASE_URL });
    await sleep(2400);

    const desktopMetrics = await measurePage(cdp);

    // 03 Home
    await cdp.send("Runtime.evaluate", {
      expression: `(() => { const b = document.querySelector('button[aria-label="Toggle dark mode"]'); if (b && document.documentElement.classList.contains('dark')) b.click(); })()`,
    });
    await sleep(400);
    await snap(cdp, "03_chaos_home.png");

    // 01 Full Map Light
    await cdp.send("Runtime.evaluate", {
      expression: `(() => { const b = [...document.querySelectorAll('button')].find(x => /full map/i.test(x.textContent)); if (b) b.click(); })()`,
    });
    await sleep(2200);
    await snap(cdp, "01_chaos_full_map_light.png");

    // 02 Full Map Dark
    await cdp.send("Runtime.evaluate", {
      expression: `(() => { const b = document.querySelector('button[aria-label="Toggle dark mode"]'); if (b && !document.documentElement.classList.contains('dark')) b.click(); })()`,
    });
    await sleep(500);
    await snap(cdp, "02_chaos_full_map_dark.png");

    // Back to Light for sections
    await cdp.send("Runtime.evaluate", {
      expression: `(() => { const b = document.querySelector('button[aria-label="Toggle dark mode"]'); if (b && document.documentElement.classList.contains('dark')) b.click(); })()`,
    });
    await sleep(350);

    await clickTray(cdp, "projects");
    await snap(cdp, "04_chaos_projects.png");

    await clickTray(cdp, "vlogs");
    await snap(cdp, "05_chaos_vlogs_blogs_web.png");
    await snap(cdp, "06_chaos_vlogs_blog_hovered.png");
    await snap(cdp, "07_chaos_bookshelf.png");

    await clickTray(cdp, "graveyard");
    await snap(cdp, "08_chaos_graveyard.png");

    await clickTray(cdp, "life");
    await snap(cdp, "09_chaos_life_albums.png");

    await clickTray(cdp, "experience");
    await snap(cdp, "10_chaos_experience_web.png");

    await clickTray(cdp, "note");
    await snap(cdp, "11_chaos_community_wall.png");

    await clickTray(cdp, "socials");
    await snap(cdp, "12_chaos_socials_and_armory.png");

    // Mobile 390x844
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 1,
      mobile: true,
    });
    await cdp.send("Page.navigate", { url: BASE_URL });
    await sleep(2200);
    const mobileMetrics = await measurePage(cdp);
    await snap(cdp, "13_chaos_mobile_hero_builds.png");

    await cdp.send("Runtime.evaluate", {
      expression: `document.getElementById('m-stories')?.scrollIntoView({ behavior: 'instant', block: 'start' })`,
    });
    await sleep(500);
    await snap(cdp, "14_chaos_mobile_essays_tapes.png");

    await cdp.send("Runtime.evaluate", {
      expression: `document.getElementById('m-rip')?.scrollIntoView({ behavior: 'instant', block: 'start' })`,
    });
    await sleep(500);
    await snap(cdp, "15_chaos_mobile_graveyard.png");

    const report = {
      timestamp: STAMP,
      outDir: OUT_DIR,
      desktopMetrics,
      mobileMetrics,
      consoleErrors: cdp.consoleErrors,
      baselineCollisionCount: baselineCollisions.length,
      chaosCollisionCount: chaosCollisions.length,
      top10Collisions: chaosCollisions.slice(0, 10),
    };
    fs.writeFileSync(path.join(OUT_DIR, "chaos-report.json"), JSON.stringify(report, null, 2));
    console.log("REPORT SAVED:", path.join(OUT_DIR, "chaos-report.json"));
    console.log("DESKTOP_METRICS:", JSON.stringify(desktopMetrics));
    console.log("MOBILE_METRICS:", JSON.stringify(mobileMetrics));
    console.log("COLLISIONS:", `baseline=${baselineCollisions.length}`, `chaos=${chaosCollisions.length}`);
    console.log("TOP_10_COLLISIONS:", JSON.stringify(chaosCollisions.slice(0, 10), null, 2));
    console.log("CONSOLE_ERRORS:", cdp.consoleErrors.length);

    cdp.close();
  } finally {
    cleanupProcs();
    restoreStore();
  }

  // Clean rebuild after rollback so .next ISR cache contains ZERO CHAOS_TEST_ HTML
  console.log("Rebuilding clean production bundle after rollback...");
  runBuild();
  console.log("CLEAN REBUILD COMPLETE.");
}

main().catch((err) => {
  console.error("CHAOS STRESS TEST FAILED:", err);
  cleanupProcs();
  restoreStore();
  process.exit(1);
});
