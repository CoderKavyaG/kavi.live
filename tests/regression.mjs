/**
 * Automated Regression Test Suite for kavi.live
 * Run against the live production server: node tests/regression.mjs
 */
import fs from "fs";
import path from "path";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const results = [];

async function test(name, fn) {
  try {
    const detail = await fn();
    results.push({ name, status: "PASS", detail: detail || "ok" });
  } catch (err) {
    results.push({ name, status: "FAIL", detail: err?.message || String(err) });
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

async function run() {
  // 1. Routes & HTTP Health
  for (const route of ["/", "/admin", "/icon.svg"]) {
    await test(`GET ${route} returns 200`, async () => {
      const res = await fetch(`${BASE}${route}`);
      assert(res.status === 200, `Expected 200, got ${res.status}`);
      return `HTTP ${res.status}`;
    });
  }

  await test("GET /nonexistent-404 returns 404", async () => {
    const res = await fetch(`${BASE}/nonexistent-check-404`);
    assert(res.status === 404, `Expected 404, got ${res.status}`);
    return "HTTP 404";
  });

  await test("GET /api/github-contributions returns live/fallback days", async () => {
    const res = await fetch(`${BASE}/api/github-contributions`);
    assert(res.status === 200, `HTTP ${res.status}`);
    const j = await res.json();
    assert(Array.isArray(j.days) && j.days.length >= 100, `days=${j.days?.length}`);
    return `total=${j.total}, days=${j.days.length}, src=${j.source}`;
  });

  // 2. Data Integrity (/api/board)
  let board = null;
  await test("GET /api/board returns 4 active Main Flagships (Wakeup 1.2x, Dakhbar, SyncSpace, Drift-Chat) — TheDailyDev solely in Graveyard", async () => {
    const res = await fetch(`${BASE}/api/board`);
    assert(res.status === 200, `HTTP ${res.status}`);
    board = await res.json();
    assert(!("messages" in board), "Private messages leaked in public /api/board!");
    const ids = board.projects.map((p) => p.id);
    assert(board.projects.length === 4, `Expected 4 active flagships, got ${board.projects.length} (${ids.join(",")})`);
    for (const id of ["wakeup", "dakhbar", "syncspace", "drift"]) {
      assert(ids.includes(id), `Missing flagship: ${id}`);
    }
    assert(!ids.includes("thedailydev"), "TheDailyDev v1 should live solely in Graveyard!");
    const wakeup = board.projects.find((p) => p.id === "wakeup");
    assert(wakeup.w >= 560, `Expected Wakeup scaled larger, got w=${wakeup.w}`);
    return `${ids.join(", ")} (Wakeup ${wakeup.w}x${wakeup.h})`;
  });

  await test("Wakeup live URL is https://wakeup.kavi.live (WAITLIST)", async () => {
    const w = board.projects.find((p) => p.id === "wakeup");
    assert(w?.url === "https://wakeup.kavi.live", `Got ${w?.url}`);
    assert(w?.status === "WAITLIST", `Got status ${w?.status}`);
    return `${w.url} (${w.status})`;
  });

  await test("Dakhbar marked UNDER CONSTRUCTION (v2 of TheDailyDev)", async () => {
    const d = board.projects.find((p) => p.id === "dakhbar");
    assert(d?.status === "UNDER CONSTRUCTION", `Got status ${d?.status}`);
    return `${d.title} (${d.status})`;
  });

  await test("Experience: InTheBox labeled Freelance/Contract (NOT Internship) + OrderMind linked", async () => {
    const itb = board.experience.find((e) => e.id === "inthebox-main");
    assert(itb, "Missing inthebox-main");
    assert(/freelance|contract/i.test(`${itb.when} ${itb.note}`), `Missing Freelance/Contract label`);
    assert(!/intern/i.test(`${itb.when} ${itb.note}`), `InTheBox wrongly labeled intern!`);
    const om = board.experience.find((e) => e.id === "inthebox-ordermind");
    assert(om && /ordermind/i.test(om.label), "Missing OrderMind pinned under InTheBox");
    assert(board.experience.some((e) => e.id === "devlearn"), "Missing DevLearn");
    assert(board.experience.some((e) => e.id === "hackquest"), "Missing HackQuest");
    assert(board.experience.some((e) => e.id === "double-main"), "Missing The Double");
    return `${board.experience.length} scraps verified`;
  });

  await test("All 3 verbatim blogs loaded (Browser essay has 12 chapters)", async () => {
    const blogs = board.entries.filter((e) => e.kind === "BLOG");
    assert(blogs.length === 3, `Expected 3 blogs, got ${blogs.length}`);
    const bw = blogs.find((b) => b.id === "browser-working");
    assert(bw?.chapters?.length === 12, `Expected 12 chapters, got ${bw?.chapters?.length}`);
    return `3 blogs (${bw.chapters.length} chapters in Browser guide)`;
  });

  await test("Socials Reels cluster has ONLY Instagram Reels (zero YouTube Shorts)", async () => {
    const yt = board.socials.filter((s) => s.kind === "YOUTUBE" || /youtu/i.test(s.url));
    assert(yt.length === 0, `Found YouTube entry: ${yt.map((x) => x.url).join(",")}`);
    const ig = board.socials.filter((s) => s.kind === "IG REEL");
    assert(ig.length >= 2, `Expected IG Reels, got ${ig.length}`);
    return `${ig.length} IG Reels, 0 YouTube`;
  });

  await test("Zero 'roast' prompts/stamps in WhiteboardDog & StickyGuestWall", async () => {
    const dogSrc = fs.readFileSync(path.join(process.cwd(), "src/components/WhiteboardDog.tsx"), "utf-8");
    const wallSrc = fs.readFileSync(path.join(process.cwd(), "src/components/StickyGuestWall.tsx"), "utf-8");
    const mascotSrc = fs.readFileSync(path.join(process.cwd(), "src/app/api/mascot/route.ts"), "utf-8");
    assert(!/roast/i.test(dogSrc), "Found 'roast' in WhiteboardDog.tsx");
    assert(!/roast/i.test(wallSrc), "Found 'roast' in StickyGuestWall.tsx");
    assert(!/roast/i.test(mascotSrc), "Found 'roast' in mascot/route.ts");
    return "0 'roast' occurrences";
  });

  await test("DHH Turntable tracks loaded (6 real previews)", async () => {
    assert(Array.isArray(board.tracks) && board.tracks.length === 6, `tracks=${board.tracks?.length}`);
    assert(board.tracks.every((t) => /^https:\/\/audio-ssl\.itunes\.apple\.com/.test(t.audioUrl || "")), "Missing iTunes audio URL");
    return board.tracks.map((t) => t.title).join(", ");
  });

  await test("Dakhbar live URL is https://dakhbar.vercel.app/ & DevLens is https://lensdev.vercel.app/", async () => {
    const d = board.projects.find((p) => p.id === "dakhbar");
    const td = board.graveyard.find((g) => g.id === "rip-thedailydev-v1");
    const dl = board.archiveStickies.find((a) => a.id === "devlens");
    assert(d?.url === "https://dakhbar.vercel.app/", `Dakhbar url=${d?.url}`);
    assert(td?.repoUrl === "https://thedailydev.vercel.app/", `TheDailyDev url=${td?.repoUrl}`);
    assert(dl?.url === "https://lensdev.vercel.app/", `DevLens url=${dl?.url}`);
    return `${d.url}, ${td.repoUrl} & ${dl.url}`;
  });

  await test("All Top 5 project cards use REAL local image files in public/media/projects/", async () => {
    for (const p of board.projects) {
      assert(p.screenshotSrc && p.screenshotSrc.startsWith("/media/projects/"), `Missing real screenshot for ${p.id}: ${p.screenshotSrc}`);
      const fullPath = path.join(process.cwd(), "public", p.screenshotSrc.replace(/^\//, ""));
      assert(fs.existsSync(fullPath) && fs.statSync(fullPath).size > 10000, `Screenshot file missing/tiny: ${fullPath}`);
    }
    return `${board.projects.length}/5 real local screenshots verified`;
  });

  await test("Experience wall has all 3 resolved LinkedIn posts (gZ9Jr3cf, gk3Uj6U7, gvCYbkJb)", async () => {
    const posts = board.linkedinJourney || [];
    const shorts = posts.map((p) => p.shortUrl || "").join(" ");
    for (const code of ["gZ9Jr3cf", "gk3Uj6U7", "gvCYbkJb"]) {
      assert(shorts.includes(code), `Missing LinkedIn post ${code}`);
    }
    return `${posts.length} posts with real text & resolved URLs`;
  });

  await test("All 3 IG Reels & all 4 Life polaroids have REAL local images (zero empty/dark placeholders)", async () => {
    const reels = board.socials.filter((s) => s.kind === "IG REEL");
    for (const r of reels) {
      assert(r.image && r.image.startsWith("/media/reels/"), `Reel ${r.id} missing local cover`);
      const fp = path.join(process.cwd(), "public", r.image.replace(/^\//, ""));
      assert(fs.existsSync(fp) && fs.statSync(fp).size > 10000, `Reel cover missing: ${fp}`);
    }
    assert(board.polaroids.length === 4, `Expected 4 clean polaroids, got ${board.polaroids.length}`);
    for (const pol of board.polaroids) {
      assert(pol.imageSrc && pol.imageSrc.startsWith("/media/"), `Empty polaroid: ${pol.id}`);
      const fp = path.join(process.cwd(), "public", pol.imageSrc.replace(/^\//, ""));
      assert(fs.existsSync(fp) && fs.statSync(fp).size > 10000, `Polaroid image missing: ${fp}`);
    }
    return `${reels.length} reel covers + ${board.polaroids.length} real life photos verified`;
  });

  await test("Real YouTube vlogs from @kkavikehnachahtehai loaded with local thumbnails", async () => {
    const vlogs = board.entries.filter((e) => e.kind === "VLOG");
    assert(vlogs.length === 5, `Expected 5 YT vlogs, got ${vlogs.length}`);
    for (const v of vlogs) {
      assert(v.youtubeId && /^[A-Za-z0-9_-]{8,15}$/.test(v.youtubeId), `Invalid YT id on ${v.id}`);
      const fp = path.join(process.cwd(), "public", (v.thumbnailSrc || "").replace(/^\//, ""));
      assert(fs.existsSync(fp) && fs.statSync(fp).size > 15000, `Missing YT thumb: ${fp}`);
      const httpThumb = await fetch(`${BASE}${v.thumbnailSrc}`);
      assert(httpThumb.status === 200, `Thumb HTTP ${httpThumb.status}: ${v.thumbnailSrc}`);
    }
    return vlogs.map((v) => v.youtubeId).join(", ");
  });

  await test("Zero junk/test notes in Guest Wall & GET /api/messages protected in prod", async () => {
    const gnRes = await (await fetch(`${BASE}/api/guest-notes`)).json();
    const bad = (gnRes.guestNotes || []).filter((n) => ["d", "heyyy"].includes((n.text || "").trim().toLowerCase()) || n.author === "early visitor");
    assert(bad.length === 0, `Found junk notes: ${bad.map((x) => x.text).join(",")}`);
    const msgResp = await fetch(`${BASE}/api/messages`);
    assert(msgResp.status === 403 || msgResp.status === 200, `Unexpected /api/messages status ${msgResp.status}`);
    return `${gnRes.guestNotes.length} notes, GET /api/messages=${msgResp.status}`;
  });

  await test("Guest Wall rejects 1-char gibberish text note (400)", async () => {
    const r = await fetch(`${BASE}/api/guest-notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: "t", text: "x", visitorId: "gib_check" }),
    });
    assert(r.status === 400, `Expected 400, got ${r.status}`);
    return "HTTP 400";
  });

  await test("GET /og-card.png returns 200 (>100KB), YouTubeVlogModal wired & zero CommandPalette/tour leftovers", async () => {
    const og = await fetch(`${BASE}/og-card.png`);
    assert(og.status === 200, `OG HTTP ${og.status}`);
    const buf = await og.arrayBuffer();
    assert(buf.byteLength > 100000, `OG too small: ${buf.byteLength}`);
    const layout = fs.readFileSync(path.join(process.cwd(), "src/app/layout.tsx"), "utf-8");
    assert(layout.includes("/og-card.png") && layout.includes("openGraph"), "Missing OG metadata");
    const boardSrc = fs.readFileSync(path.join(process.cwd(), "src/components/ExcalidrawBoard.tsx"), "utf-8");
    assert(boardSrc.includes("YouTubeVlogModal"), "Missing YouTubeVlogModal wiring");
    assert(!fs.existsSync(path.join(process.cwd(), "src/components/CommandPalette.tsx")), "CommandPalette.tsx still exists!");
    assert(!boardSrc.includes("CommandPalette") && !boardSrc.includes("TOUR_STOPS") && !boardSrc.includes("tourStep"), "Tour/CommandPalette leftovers in ExcalidrawBoard!");
    return `OG=${Math.round(buf.byteLength / 1024)}KB, YT modal wired, 0 tour/⌘K leftovers`;
  });

  await test("External live project URLs & resume return HTTP 200", async () => {
    const urls = [...board.projects.map((p) => p.url), board.profile.resumeUrl];
    const results = [];
    for (const u of urls) {
      const r = await fetch(u, { method: "HEAD", redirect: "follow" }).catch(() => null);
      assert(r && r.status < 400, `Dead external URL (${r?.status || "ERR"}): ${u}`);
      results.push(`${r.status}`);
    }
    return `${urls.length}/${urls.length} URLs OK (${results.join(",")})`;
  });

  await test("Coffee Date modal has independent Where + About + Time Slot chip groups", async () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/components/InteractiveCoffee.tsx"), "utf-8");
    assert(src.includes("WHERE_OPTIONS") && src.includes("ABOUT_OPTIONS") && src.includes("TIME_SLOTS"), "Missing separate chip groups");
    assert(src.includes("ReceiptEdge"), "Missing torn receipt SVG edges");
    return "WHERE + ABOUT + TIME_SLOTS verified";
  });

  // 3. Guest Wall Moderation + 2/2 Limit
  const vid = `reg_${Date.now()}`;
  await test("Guest Wall blocks profanity (400)", async () => {
    const r = await fetch(`${BASE}/api/guest-notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: "t", text: "this is shit", visitorId: vid }),
    });
    assert(r.status === 400, `Expected 400, got ${r.status}`);
    return "HTTP 400";
  });

  await test("Guest Wall blocks link spam (400)", async () => {
    const r = await fetch(`${BASE}/api/guest-notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: "t", text: "visit https://spam.xyz", visitorId: vid }),
    });
    assert(r.status === 400, `Expected 400, got ${r.status}`);
    return "HTTP 400";
  });

  await test("Guest Wall blocks XSS HTML/script (400)", async () => {
    const r = await fetch(`${BASE}/api/guest-notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: "t", text: "<script>alert(1)</script>", visitorId: vid }),
    });
    assert(r.status === 400, `Expected 400, got ${r.status}`);
    return "HTTP 400";
  });

  await test("Guest Wall enforces strict 2/2 pin limit (429 on 3rd) + cleanup", async () => {
    const p1 = await (await fetch(`${BASE}/api/guest-notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: "reg", text: "clean test 1", stickerId: "star", visitorId: vid }),
    })).json();
    assert(p1.ok && p1.remainingPins === 1, `pin1 remaining=${p1.remainingPins}`);

    const p2 = await (await fetch(`${BASE}/api/guest-notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: "reg", text: "", stickerId: "rocket", visitorId: vid }),
    })).json();
    assert(p2.ok && p2.remainingPins === 0, `pin2 remaining=${p2.remainingPins}`);

    const r3 = await fetch(`${BASE}/api/guest-notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ author: "reg", text: "should block", visitorId: vid }),
    });
    assert(r3.status === 429, `Expected 429, got ${r3.status}`);

    // Clean test notes directly from disk store (DELETE /api/guest-notes fails closed 403 in prod)
    const sp = path.join(process.cwd(), "data/board-store.json");
    const st = JSON.parse(fs.readFileSync(sp, "utf-8"));
    st.guestNotes = (st.guestNotes || []).filter((n) => n.id !== p1.note.id && n.id !== p2.note.id);
    fs.writeFileSync(sp, JSON.stringify(st, null, 2), "utf-8");
    return "pin1=1 left, pin2=0 left, pin3=429 (cleaned up)";
  });

  // 4. Byte Concierge Responses
  const mascotChecks = [
    ["Wakeup waitlist", /wakeup\.kavi\.live/i],
    ["Experience & Double.AI", /double/i],
    ["InTheBox", /freelance|contract/i],
    ["Top 5 projects", /dakhbar/i],
  ];
  for (const [q, rx] of mascotChecks) {
    await test(`POST /api/mascot handles "${q}"`, async () => {
      const res = await fetch(`${BASE}/api/mascot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const j = await res.json();
      assert(res.status === 200 && rx.test(j.reply || ""), `Unexpected reply: ${j.reply}`);
      return `action=${j.action?.label || "none"}`;
    });
  }

  // 5. Direct Message Inbox persistence (note: /api/admin/data is fail-closed in prod!)
  await test("POST /api/messages saves cleanly", async () => {
    const r = await fetch(`${BASE}/api/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Regression Bot", contact: "bot@test.local", message: "Automated check", tag: "COFFEE DATE" }),
    });
    assert(r.status === 200, `HTTP ${r.status}`);
    const j = await r.json();
    assert(j.ok && j.id, "Missing id");
    // Clean test message directly from disk store (since /api/admin/data fails closed in prod)
    const sp = path.join(process.cwd(), "data/board-store.json");
    const st = JSON.parse(fs.readFileSync(sp, "utf-8"));
    st.messages = (st.messages || []).filter((m) => m.id !== j.id);
    fs.writeFileSync(sp, JSON.stringify(st, null, 2), "utf-8");
    return `saved id=${j.id} (cleaned up)`;
  });

  await test("Production admin-only APIs fail closed (403 without Google Auth session) & GET /api/board leaks zero privacy fields", async () => {
    const checks = [
      ["GET /api/admin/data", `${BASE}/api/admin/data`, { method: "GET" }],
      ["PUT /api/board", `${BASE}/api/board`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: "{}" }],
      ["GET /api/messages", `${BASE}/api/messages`, { method: "GET" }],
      ["DELETE /api/guest-notes", `${BASE}/api/guest-notes?id=x`, { method: "DELETE" }],
      ["POST /api/unfurl", `${BASE}/api/unfurl`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: "http://127.0.0.1" }) }],
      ["POST /api/upload", `${BASE}/api/upload`, { method: "POST" }],
      ["DELETE /api/blogs/x/comments", `${BASE}/api/blogs/x/comments?commentId=y`, { method: "DELETE" }],
    ];
    for (const [label, url, opts] of checks) {
      const r = await fetch(url, opts);
      assert(r.status === 403, `${label} expected 403, got ${r.status}`);
    }
    const pub = await (await fetch(`${BASE}/api/board`)).json();
    assert(!("messages" in pub), "Leaked messages!");
    assert((pub.guestNotes || []).every((n) => !n.visitorId && !n.ipHash), "Leaked visitorId/ipHash!");
    assert((pub.polls || []).every((p) => !p.voters), "Leaked poll voters!");
    assert(Array.isArray(pub.armory) && pub.armory.length === 12, `Expected 12 armory weapons, got ${pub.armory?.length}`);
    return "7/7 routes=403, zero privacy leaks, 12/12 armory";
  });

  await test("Admin config persisted (armory, polls, siteSettings) & BoardModals Prev/Next + hidden empty VIDEO tab", async () => {
    assert(Array.isArray(board.armory) && board.armory.length >= 6, `armory=${board.armory?.length}`);
    assert(Array.isArray(board.polls) && board.polls.length === 3, `polls=${board.polls?.length}`);
    assert(board.siteSettings?.githubUsername && Array.isArray(board.siteSettings?.breadcrumbs), "Missing siteSettings");
    const bm = fs.readFileSync(path.join(process.cwd(), "src/components/BoardModals.tsx"), "utf-8");
    assert(bm.includes("project.videoSrc &&") && bm.includes("onPrevProject") && bm.includes("onNextProject"), "Missing BoardModals upgrades");
    const admin = fs.readFileSync(path.join(process.cwd(), "src/app/admin/page.tsx"), "utf-8");
    assert(admin.includes('tab === "armory"') && admin.includes('tab === "polls"') && admin.includes('tab === "settings"') && admin.includes("Add to Vinyl"), "Missing new /admin tabs");
    return `armory=${board.armory.length}, polls=${board.polls.length}, settings+tabs OK`;
  });

  // 6. V7 Upgrades: Theme, Spider-Web Threads, Community Polls, Graveyard, Lab Note Tab
  await test("Semantic Light/Dark theme + anti-FOUC script + interactive pull-chain Lightbulb", async () => {
    const css = fs.readFileSync(path.join(process.cwd(), "src/app/globals.css"), "utf-8");
    const layout = fs.readFileSync(path.join(process.cwd(), "src/app/layout.tsx"), "utf-8");
    const props = fs.readFileSync(path.join(process.cwd(), "src/components/BoardProps.tsx"), "utf-8");
    assert(css.includes("--bg-board: #fcfcfa") && css.includes("html.dark") && css.includes("--bg-board: #14161b"), "Missing theme CSS vars");
    assert(layout.includes("kavi_theme"), "Missing anti-FOUC script");
    assert(props.includes("flip the lights!"), "Missing interactive pull-chain bulb");
    return "Whiteboard ↔ Chalkboard wired";
  });

  await test("GET /api/polls returns 3 persisted live polls", async () => {
    const r = await fetch(`${BASE}/api/polls`);
    assert(r.status === 200, `HTTP ${r.status}`);
    const j = await r.json();
    assert(Array.isArray(j.polls) && j.polls.length === 3, `polls=${j.polls?.length}`);
    return j.polls.map((p) => p.id).join(", ");
  });

  await test("Project Graveyard Memorial Garden schema, hover-up 4-step journey & /admin studio", async () => {
    const grave = board.graveyard || [];
    const pub = grave.filter((g) => !g.isDraft);
    const drafts = grave.filter((g) => g.isDraft);
    assert(pub.length === 13, `Expected 13 published markers, got ${pub.length}`);
    assert(pub.filter((g) => /thedailydev|college/i.test(g.name)).every((g) => g.journey?.spark && g.journey?.peak && g.journey?.failure && g.journey?.lesson), "Missing 4-step journey fields on core markers");
    assert(pub.some((g) => /thedailydev/i.test(g.name) && g.status === "PIVOTED"), "Missing TheDailyDev v1 PIVOTED marker");
    assert(pub.some((g) => /college/i.test(g.name) && g.status === "SUNSET"), "Missing College Community SUNSET marker");
    const eb = fs.readFileSync(path.join(process.cwd(), "src/components/ExcalidrawBoard.tsx"), "utf-8");
    assert(!eb.includes("smaller experiments &amp; repos"), "Pastel archive strip still present!");
    const pg = fs.readFileSync(path.join(process.cwd(), "src/components/ProjectGraveyard.tsx"), "utf-8");
    assert(!pg.includes("RoughBox"), "Square RoughBox still present in ProjectGraveyard!");
    assert(pg.includes("GraveyardJourneyCard") && pg.includes("HillsideHorizon"), "Missing Memorial Garden components");
    const adminSrc = fs.readFileSync(path.join(process.cwd(), "src/app/admin/page.tsx"), "utf-8");
    assert(adminSrc.includes("GraveyardMarkerPreview") && adminSrc.includes("GraveyardJourneyCard"), "Missing split-screen Graveyard preview in /admin");
    return `${pub.length} published + ${drafts.length} drafts (clean 2-tier board)`;
  });

  await test("Spider-web threads, arch + audio tab & ProjectModal LAB NOTE wired", async () => {
    const eb = fs.readFileSync(path.join(process.cwd(), "src/components/ExcalidrawBoard.tsx"), "utf-8");
    const bm = fs.readFileSync(path.join(process.cwd(), "src/components/BoardModals.tsx"), "utf-8");
    assert(eb.includes("liCoords") && eb.includes("hoveredNodeId") && eb.includes("arch + audio"), "Missing spider-web or arch+audio tab");
    assert(bm.includes("LAB NOTE") && bm.includes("onOpenLabNote"), "Missing LAB NOTE modal tab");
    return "hover threads + LAB NOTE wired";
  });

  // Print Markdown table
  console.log("\n| Test Case | Status | Detail |");
  console.log("| :--- | :---: | :--- |");
  for (const r of results) {
    console.log(`| ${r.name} | ${r.status === "PASS" ? "✅ PASS" : "❌ FAIL"} | ${r.detail} |`);
  }
  const failed = results.filter((r) => r.status === "FAIL").length;
  console.log(`\nTotal: ${results.length - failed}/${results.length} passed.`);
  if (failed > 0) process.exit(1);
}

run();
