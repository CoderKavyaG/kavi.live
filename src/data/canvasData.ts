export type BoardZoneKey =
  | "center"
  | "experience"
  | "projects"
  | "graveyard"
  | "blogs"
  | "photos"
  | "socials"
  | "contact"
  | "sponsors";

export interface ScatteredProject {
  id: string;
  title: string;
  scribbleNote: string;
  markerColor: "#dc2626" | "#2563eb" | "#16a34a" | "#ea580c" | "#141413";
  status: "LIVE" | "BUILDING";
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
  seed: number;
  url: string;
  github?: string;
  videoSrc?: string;
  metric: string;
  summary: string;
  notes: string[];
  stack: string[];
  architecture: string;
  hardestBug: string;
  tradeoffs: string;
}

export interface StickyArchiveItem {
  id: string;
  title: string;
  tag: string;
  color: string;
  x: number;
  y: number;
  rotate: number;
  seed: number;
  url: string;
  summary: string;
}

export interface ScatteredEntry {
  id: string;
  kind: "BLOG" | "VLOG";
  aspect?: "16:9" | "9:16" | "paper";
  title: string;
  date: string;
  readTime: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
  seed: number;
  excerpt: string;
  body: string[];
  videoSrc?: string;
  youtubeId?: string;
  thumbnailSrc?: string;
  initialLikes: number;
  initialComments: { id: string; author: string; text: string; date: string }[];
}

export interface ScatteredSocial {
  id: string;
  kind: "IG REEL" | "LINKEDIN" | "LI_BADGE" | "X" | "YOUTUBE" | "LOG";
  title: string;
  meta: string;
  excerpt?: string;
  date?: string;
  image?: string;
  embedUrl?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
  seed: number;
  url: string;
}

export interface SnapshotPolaroid {
  id: string;
  caption: string;
  tag: string;
  imageSrc?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
  seed: number;
  tint: string;
}

export interface ExperienceScrap {
  id: string;
  when: string;
  label: string;
  note: string;
  color: string;
  border: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
  seed: number;
  detail: string;
}

export const BOARD = {
  width: 6400,
  height: 4800,
  centerX: 3200,
  centerY: 2400,
};

export const ZONES: Record<
  BoardZoneKey,
  { label: string; hash: string; x: number; y: number; zoom: number; color: string }
> = {
  center: { label: "home", hash: "home", x: 3180, y: 2380, zoom: 1.0, color: "#141413" },
  experience: { label: "experience", hash: "experience", x: 1190, y: 2435, zoom: 0.57, color: "#16a34a" },
  projects: { label: "projects", hash: "projects", x: 5235, y: 1965, zoom: 0.50, color: "#dc2626" },
  graveyard: { label: "graveyard", hash: "graveyard", x: 5250, y: 4000, zoom: 0.68, color: "#64748b" },
  blogs: { label: "vlogs", hash: "blogs", x: 2940, y: 825, zoom: 0.56, color: "#ea580c" },
  photos: { label: "life", hash: "photos", x: 1230, y: 1180, zoom: 0.72, color: "#9333ea" },
  socials: { label: "socials", hash: "socials", x: 1110, y: 4040, zoom: 0.76, color: "#2563eb" },
  contact: { label: "note", hash: "contact", x: 3180, y: 3980, zoom: 0.85, color: "#dc2626" },
  sponsors: { label: "support", hash: "support", x: 2100, y: 4090, zoom: 0.9, color: "#d97706" },
};

export const PROFILE = {
  name: "Kavya Goel",
  email: "codecraftkavya@gmail.com",
  resumeUrl: "https://kavi.live/resume",
  github: "https://github.com/CoderKavyaG",
  linkedin: "https://www.linkedin.com/in/coderkavyag/",
  x: "https://x.com/goelsahhab",
};

// WEST [1260, 2290] — Asymmetric scattered Experience scrapboard (NOT a rigid flowchart!)
export const EXPERIENCE_SCRAPS: ExperienceScrap[] = [
  {
    id: "double-ledger",
    when: "jul–nov 2026 · the double.ai",
    label: "wallet + credit ledger",
    note: "idempotent razorpay webhooks",
    color: "#dcfce7",
    border: "#16a34a",
    x: 840,
    y: 1920,
    w: 345,
    h: 138,
    rotate: -3.1,
    seed: 101,
    detail: "Founding full-stack intern — built backend monetization from scratch: wallet, atomic credit ledger, and Razorpay verification with idempotent webhooks.",
  },
  {
    id: "double-metering",
    when: "the double.ai",
    label: "per-sec voice metering",
    note: "chat + voice enforcement",
    color: "#ffffff",
    border: "#16a34a",
    x: 1270,
    y: 2045,
    w: 295,
    h: 122,
    rotate: 2.6,
    seed: 102,
    detail: "Usage-based credit metering for AI chat and per-second voice calls with wallet sync and real-time enforcement.",
  },
  {
    id: "double-auth",
    when: "the double.ai",
    label: "guest identity + otp",
    note: "HttpOnly · owner/visitor split",
    color: "#fef9c3",
    border: "#141413",
    x: 910,
    y: 2180,
    w: 265,
    h: 112,
    rotate: 1.8,
    seed: 103,
    detail: "Guest identity using HttpOnly sessions, OTP verification, and clean owner vs visitor permission isolation.",
  },
  {
    id: "double-payouts",
    when: "the double.ai",
    label: "razorpay route payouts",
    note: "automated creator splits",
    color: "#ffffff",
    border: "#16a34a",
    x: 1215,
    y: 2300,
    w: 320,
    h: 125,
    rotate: -2.4,
    seed: 104,
    detail: "Automated creator payouts through Razorpay Route tied directly to verified platform usage and ledger entries.",
  },
  {
    id: "double-composio",
    when: "the double.ai",
    label: "composio + sheets tools",
    note: "action logs · sanitizing",
    color: "#dcfce7",
    border: "#16a34a",
    x: 865,
    y: 2435,
    w: 300,
    h: 118,
    rotate: 3.3,
    seed: 105,
    detail: "Google Sheets integration via Composio, toolkit discovery, action logging, request routing, calendar extraction & email sanitization.",
  },
  {
    id: "cohort",
    when: "2024–2025",
    label: "100xdevs cohort 3.0",
    note: "full-stack systems grind",
    color: "#ffedd5",
    border: "#ea580c",
    x: 1280,
    y: 2560,
    w: 245,
    h: 100,
    rotate: -1.9,
    seed: 106,
    detail: "Completed 100xDevs Cohort 3.0 (Harkirat Singh) — deep focus on backend architecture, Docker, queues, and WebSockets.",
  },
  {
    id: "college",
    when: "2023–now",
    label: "chitkara univ · cse",
    note: "8.58 cgpa · chandigarh",
    color: "#dbeafe",
    border: "#2563eb",
    x: 945,
    y: 2635,
    w: 240,
    h: 98,
    rotate: 2.1,
    seed: 107,
    detail: "B.E. in Computer Science and Engineering at Chitkara University, Chandigarh.",
  },
  {
    id: "next-slot",
    when: "next?",
    label: "space left for what's next",
    note: "pin future roles here",
    color: "#fcfcfa",
    border: "#141413",
    x: 1585,
    y: 2165,
    w: 205,
    h: 92,
    rotate: -3.2,
    seed: 108,
    detail: "Open slot on the scrapboard for future roles, founding teams, and milestones.",
  },
];

// EAST [5010, 2140] — Dramatic Scale Contrast (Huge flagships → medium → compact!)
export const PROJECTS: ScatteredProject[] = [
  {
    id: "wakeup",
    title: "Wakeup",
    scribbleNote: "kills stuck ports from browser",
    markerColor: "#dc2626",
    status: "BUILDING",
    x: 4410,
    y: 1520,
    w: 485,
    h: 295,
    rotate: -2.8,
    seed: 201,
    url: "https://wakeup-pi.vercel.app",
    github: "https://github.com/CoderKavyaG/wakeup",
    videoSrc: "/media/wakeup.mp4",
    metric: "6 Host Controls",
    summary: "Local Node.js host daemon + Next.js proxy for port/PID control, Git state & live CPU/RAM telemetry.",
    notes: [
      "6 local machine controls via Node host daemon + Next.js proxy",
      "AES-256-GCM + PBKDF2-SHA256 (100k iterations) credential encryption",
      "Parallelized bootstrap + live WebSocket CPU/RAM telemetry",
    ],
    stack: ["TypeScript", "Next.js 16", "Electron", "WebSockets", "PostgreSQL", "Prisma", "Redis"],
    architecture:
      "Wakeup pairs a browser-based drag-and-drop Next.js dashboard with a local Node.js host daemon over WebSockets. A parallelized bootstrap endpoint hydrates workspace state while the daemon streams real-time CPU and RAM telemetry and executes six scoped machine controls like port inspection, PID termination, Git checks, and launching VS Code.",
    hardestBug:
      "Handling credential storage safely alongside instant local-daemon reconnection. Encrypting secrets with AES-256-GCM derived via 100k-iteration PBKDF2-SHA256 without stalling the cold-start bootstrap path took careful separation between key derivation and session hydration.",
    tradeoffs:
      "Running a companion Node daemon adds a one-time local setup step compared to a pure SaaS app, but unlocks real OS-level controls that browsers intentionally sandbox away.",
  },
  {
    id: "dakhbar",
    title: "Dakhbar",
    scribbleNote: "12.4K → 8.1K clustered",
    markerColor: "#ea580c",
    status: "LIVE",
    x: 5050,
    y: 1690,
    w: 440,
    h: 270,
    rotate: 2.3,
    seed: 202,
    url: "https://dakhbar.vercel.app",
    github: "https://github.com/CoderKavyaG/Dakhbar",
    videoSrc: "/media/dakhbar.mp4",
    metric: "pgvector + RRF",
    summary: "Developer intelligence engine clustering HN, GitHub Releases, Dev.to & RSS with hybrid vector search.",
    notes: [
      "12.4K+ docs clustered into 8.1K+ stories across 4 live sources",
      "384-dim pgvector + FTS + trigram Reciprocal Rank Fusion",
      "Developer Pulse tracking 48 tech entities (53 days)",
    ],
    stack: ["TypeScript", "Next.js 15", "pgvector", "BullMQ", "Redis", "PostgreSQL", "Stripe"],
    architecture:
      "Dakhbar runs BullMQ and Redis ingestion queues across four developer sources: Hacker News, GitHub Releases, Dev.to, and RSS. Raw documents get normalized into 384-dimensional embeddings stored in PostgreSQL with pgvector, then queried through Reciprocal Rank Fusion combining full-text search, trigram matching, and vector similarity.",
    hardestBug:
      "Preventing duplicate story explosions across overlapping news sources while keeping Q&A citations grounded. Combining semantic clustering thresholds with citation validation ensured answers only referenced stories actually stored in the cluster.",
    tradeoffs:
      "Keeping vectors, full-text indexes, and relational snapshots inside PostgreSQL trades peak specialized vector throughput for dramatically simpler operations and transactional consistency.",
  },
  {
    id: "syncspace",
    title: "SyncSpace",
    scribbleNote: "0.358ms CRDT merge ⚡",
    markerColor: "#16a34a",
    status: "BUILDING",
    x: 4540,
    y: 2045,
    w: 365,
    h: 222,
    rotate: 3.6,
    seed: 203,
    url: "https://sync-space-mu.vercel.app",
    github: "https://github.com/CoderKavyaG/SyncSpace",
    videoSrc: "/media/syncspace.mp4",
    metric: "<5ms IDB Writes",
    summary: "Local-first collaborative workspace built on Yjs CRDTs, binary WebSockets, and 4 persistence layers.",
    notes: [
      "IndexedDB writes <5ms, CRDT merge 0.358ms",
      "Binary WebSocket sync protocol with reconnect & RBAC",
      "4 layers: Yjs memory, IndexedDB, WS rooms, Postgres snapshots",
    ],
    stack: ["TypeScript", "Yjs", "Tiptap", "IndexedDB", "WebSockets", "PostgreSQL", "Prisma"],
    architecture:
      "SyncSpace layers four persistence tiers: in-memory Yjs CRDT state for zero-latency typing, IndexedDB for offline durability under 5 milliseconds, binary WebSocket rooms for real-time presence and delta sync, and PostgreSQL snapshots for long-term recovery and role-based access.",
    hardestBug:
      "Reconciling offline edits cleanly after long reconnects without flashing stale cursor presence or duplicating snapshot writes. Switching to a compact binary WebSocket frame protocol kept merges down to 0.358 milliseconds.",
    tradeoffs:
      "CRDTs guarantee conflict-free offline collaboration at the cost of extra metadata overhead in memory and snapshot compaction jobs on the backend.",
  },
  {
    id: "drift",
    title: "Drift-Chat",
    scribbleNote: "P2P WebRTC",
    markerColor: "#2563eb",
    status: "LIVE",
    x: 5130,
    y: 2190,
    w: 305,
    h: 190,
    rotate: -3.5,
    seed: 204,
    url: "https://drift-chat.vercel.app/",
    github: "https://github.com/CoderKavyaG/Drift-Chat",
    videoSrc: "/media/drift.mp4",
    metric: "STUN / TURN",
    summary: "Anonymous real-time WebRTC video chat with private rooms and NAT traversal.",
    notes: [
      "Direct P2P audio/video via WebRTC",
      "Custom WebSocket signaling & private room generation",
      "STUN/TURN NAT traversal support",
    ],
    stack: ["JavaScript", "WebRTC", "WebSockets", "Node.js", "React"],
    architecture:
      "Drift-Chat pairs a lightweight WebSocket signaling server for anonymous matchmaking and private room generation with direct peer-to-peer WebRTC media streams using STUN and TURN servers for NAT traversal.",
    hardestBug:
      "ICE candidate race conditions when two peers joined simultaneously on mobile networks. Queuing early candidates until remote description setup completed eliminated dropped first connections.",
    tradeoffs:
      "Pure peer-to-peer keeps media latency ultra-low and server costs near zero, though group rooms beyond a few participants would eventually require an SFU.",
  },
  {
    id: "devlens",
    title: "DevLens",
    scribbleNote: "tokenizer → layout",
    markerColor: "#141413",
    status: "LIVE",
    x: 4820,
    y: 2500,
    w: 270,
    h: 170,
    rotate: -1.6,
    seed: 205,
    url: "https://dev-lens-rho.vercel.app",
    github: "https://github.com/CoderKavyaG/DevLens",
    videoSrc: "/media/lensdev.mp4",
    metric: "From Scratch",
    summary: "Visual browser rendering engine demonstrating HTML → pixels.",
    notes: [
      "Tokenizer, DOM builder & layout engine from scratch",
      "Interactive step-by-step HTML → pixels visualizer",
    ],
    stack: ["TypeScript", "React", "Vite", "Browser Internals"],
    architecture:
      "DevLens implements a miniature browser engine in TypeScript: a tokenizer breaks raw HTML into tokens, builds a DOM tree, resolves styles, computes box geometry in a custom layout engine, and renders each stage interactively.",
    hardestBug:
      "Keeping nested block and inline box measurements accurate when inspecting intermediate stages without mutating the rendered DOM tree state.",
    tradeoffs:
      "Focusing on core HTML/CSS primitives keeps the engine readable and educational instead of attempting full spec compliance.",
  },
];

// Scattered loose sticky archive tags below Projects
export const ARCHIVE_STICKIES: StickyArchiveItem[] = [
  { id: "ordermind", title: "OrderMind", tag: "AI", color: "#fef08a", x: 4460, y: 3120, rotate: -5, seed: 301, url: "https://github.com/CoderKavyaG/OrderMind", summary: "Turns messy WhatsApp & IG chats into structured production orders." },
  { id: "cli-brief", title: "cli-brief", tag: "PY", color: "#dcfce7", x: 4685, y: 3205, rotate: 4, seed: 302, url: "https://github.com/CoderKavyaG/cli-brief", summary: "Open-source meeting prep agent via Brave Search + Gemini." },
  { id: "cac-url", title: "cac-url", tag: "LIVE", color: "#ffedd5", x: 4915, y: 3130, rotate: -2.5, seed: 303, url: "https://cac-url.vercel.app", summary: "Full-stack URL shortener w/ Google OAuth & click analytics." },
  { id: "thedailydev", title: "TheDailyDev", tag: "500+u", color: "#fee2e2", x: 5175, y: 3210, rotate: 5, seed: 304, url: "https://thedailydev.vercel.app/", summary: "1,000+ posts/day aggregated from Reddit, HN & Dev.to." },
  { id: "gridlock", title: "GRIDLOCK", tag: "LIVE", color: "#dbeafe", x: 5405, y: 3125, rotate: -3.2, seed: 305, url: "https://gridlock-cyan.vercel.app/", summary: "Find games that matter via real community feedback." },
  { id: "chron", title: "CHRON", tag: "LIVE", color: "#f3e8ff", x: 4545, y: 3350, rotate: 3.1, seed: 306, url: "https://chron-diary.vercel.app/", summary: "The days you don't count are the days that count the most." },
  { id: "reporoast", title: "repoRoast", tag: "LIVE", color: "#ffedd5", x: 4800, y: 3415, rotate: -3.8, seed: 307, url: "https://repo-roast-ashen.vercel.app", summary: "Your repo deserves the truth — AI roast engine." },
  { id: "ops-brain", title: "ops-brain", tag: "TS", color: "#dcfce7", x: 5055, y: 3355, rotate: 2.2, seed: 308, url: "https://github.com/CoderKavyaG/ops-brain", summary: "TypeScript ops engineering repository." },
  { id: "publishing-hub", title: "publishing-hub", tag: "TS", color: "#dbeafe", x: 5295, y: 3410, rotate: -3.4, seed: 309, url: "https://github.com/CoderKavyaG/publishing-hub", summary: "Content publishing system in TypeScript." },
  { id: "astrodesk", title: "Astrodesk", tag: "LIVE", color: "#fef08a", x: 4700, y: 3570, rotate: 3.6, seed: 310, url: "https://astrodesk.vercel.app", summary: "Deployed TypeScript web application." },
  { id: "signalshq", title: "SignalsHQ", tag: "LIVE", color: "#fee2e2", x: 4990, y: 3590, rotate: -4.1, seed: 311, url: "https://signals-hq-cyan.vercel.app", summary: "Deployed TypeScript web application." },
];

// NORTH [3240, 830] — Torn essays, 16:9 vlogs & 9:16 clips (no formal header!)
export const ENTRIES: ScatteredEntry[] = [
  {
    id: "my-relation-ai",
    kind: "BLOG",
    aspect: "paper",
    title: "My relation with A.I",
    date: "OCT 2026",
    readTime: "3 min",
    x: 2230,
    y: 660,
    w: 270,
    h: 185,
    rotate: -3.6,
    seed: 401,
    excerpt: "When AI becomes a metered backend primitive, hype fades fast.",
    body: [
      "Most developers treat AI either as magic autocomplete or a threat. Building payment and usage-metering rails at The Double.AI forced a sharper perspective: AI is non-deterministic compute with real unit economics.",
      "Once you meter voice per second and guard webhooks with idempotency keys, systems engineering takes center stage again.",
    ],
    initialLikes: 24,
    initialComments: [
      { id: "c1", author: "Rohan M.", text: "Unit-economics take is super crisp.", date: "Oct 22" },
    ],
  },
  {
    id: "browser-working",
    kind: "BLOG",
    aspect: "paper",
    title: "Understanding Working of Browser",
    date: "MAY 2026",
    readTime: "8 min",
    x: 2610,
    y: 550,
    w: 315,
    h: 210,
    rotate: 2.1,
    seed: 402,
    excerpt: "HTML bytes → DOM → CSSOM → Layout → Paint.",
    body: [
      "Every smooth animation hides a strict pipeline: parsing bytes into DOM & CSSOM, resolving styles, computing layout, rasterizing layers, and compositing on the GPU.",
      "Understanding why transform and opacity skip layout completely makes building 60fps boards like this effortless.",
    ],
    initialLikes: 41,
    initialComments: [
      { id: "c2", author: "Ananya S.", text: "DevLens + this essay made it click.", date: "May 14" },
    ],
  },
  {
    id: "vlog-wakeup",
    kind: "VLOG",
    aspect: "16:9",
    title: "building Wakeup's daemon",
    date: "DEC 2026",
    readTime: "01:48",
    x: 3090,
    y: 620,
    w: 390,
    h: 230,
    rotate: 2.8,
    seed: 404,
    videoSrc: "/media/wakeup.mp4",
    excerpt: "16:9 walkthrough slot — /public/media/wakeup.mp4",
    body: [
      "Drop your video walkthrough at /public/media/wakeup.mp4 and it plays right here with likes and margin comments.",
    ],
    initialLikes: 12,
    initialComments: [],
  },
  {
    id: "vlog-reel-crdt",
    kind: "VLOG",
    aspect: "9:16",
    title: "0.358ms CRDT merge",
    date: "NOV 2026",
    readTime: "00:45",
    x: 3610,
    y: 555,
    w: 195,
    h: 325,
    rotate: -3.2,
    seed: 405,
    videoSrc: "/media/syncspace.mp4",
    excerpt: "Vertical vlog slot.",
    body: ["Vertical 9:16 vlog frame ready for quick build demos."],
    initialLikes: 19,
    initialComments: [],
  },
  {
    id: "scaling-servers",
    kind: "BLOG",
    aspect: "paper",
    title: "scaling servers: facebook hack",
    date: "MAR 2026",
    readTime: "5 min",
    x: 3915,
    y: 675,
    w: 265,
    h: 180,
    rotate: 3.1,
    seed: 403,
    excerpt: "Retries, queues & backpressure > raw query speed.",
    body: [
      "Systems rarely break because one query is slow. They break when retries and unbounded queues turn a hiccup into a cascade.",
      "Idempotency keys and clear ownership keep production boring.",
    ],
    initialLikes: 18,
    initialComments: [],
  },
  {
    id: "vlog-future-slot",
    kind: "VLOG",
    aspect: "16:9",
    title: "next vlog goes here",
    date: "2027",
    readTime: "TBD",
    x: 2790,
    y: 920,
    w: 295,
    h: 175,
    rotate: -2.2,
    seed: 406,
    excerpt: "Publish anytime from /admin.",
    body: ["Add new entries anytime from /admin → CMS."],
    initialLikes: 0,
    initialComments: [],
  },
];

// NORTH-WEST [1410, 950] — Overlapping taped polaroids (no formal box title!)
export const SNAPSHOT_POLAROIDS: SnapshotPolaroid[] = [
  { id: "snap-desk", caption: "desk · 2am build mode", tag: "DESK", x: 945, y: 705, w: 255, h: 285, rotate: -3.6, seed: 801, tint: "#fef9c3" },
  { id: "snap-sketch", caption: "early whiteboard sketch", tag: "SKETCH", imageSrc: "/media/kavya-sketch.jpg", x: 1240, y: 650, w: 235, h: 265, rotate: 3.1, seed: 802, tint: "#fcfcfa" },
  { id: "snap-life-1", caption: "chandigarh evenings", tag: "LIFE", x: 1535, y: 735, w: 225, h: 250, rotate: -2.5, seed: 803, tint: "#dbeafe" },
  { id: "snap-ship", caption: "first prod deploy @ double.ai", tag: "MOMENT", x: 1085, y: 1020, w: 270, h: 230, rotate: 2.3, seed: 804, tint: "#dcfce7" },
  { id: "snap-coffee", caption: "iced coffee fuel", tag: "FUEL", x: 1420, y: 1045, w: 215, h: 235, rotate: -4.2, seed: 805, tint: "#ffedd5" },
];

// SOUTH-WEST [1580, 3740] — Socials & Stack
export const SOCIALS: ScatteredSocial[] = [
  { id: "reel-wakeup", kind: "IG REEL", title: "Killing a stuck port in 1 click", meta: "0:58 · 4.8K views", x: 1070, y: 3550, w: 200, h: 280, rotate: -3.8, seed: 501, url: "https://x.com/goelsahhab" },
  { id: "li-double", kind: "LINKEDIN", title: "Idempotent Razorpay Route payouts at Double.AI", meta: "82 reactions", x: 1320, y: 3500, w: 265, h: 158, rotate: 2.6, seed: 502, url: "https://www.linkedin.com/in/coderkavyag/" },
  { id: "log-crdt", kind: "LOG", title: "Benchmarking Yjs merge to 0.358ms", meta: "SyncSpace notes", x: 1365, y: 3730, w: 250, h: 135, rotate: -2.1, seed: 503, url: "https://sync-space-mu.vercel.app" },
  { id: "li-dakhbar", kind: "LINKEDIN", title: "12.4K docs → 8.1K clusters w/ pgvector", meta: "51 reactions", x: 1665, y: 3570, w: 255, h: 155, rotate: 3.4, seed: 504, url: "https://www.linkedin.com/in/coderkavyag/" },
];

export const READING_LIST = [
  "Designing Data-Intensive Applications",
  "System Design Interview (Alex Xu)",
  "CS:APP (Bryant & O'Hallaron)",
];

export const OBSESSED_LATELY = [
  "local-first CRDTs",
  "hybrid pgvector search",
  "idempotent payment rails",
  "60fps browser rendering",
];

export const TECH_MINDMAP = [
  { group: "Backend", items: "Node · TS · Postgres · Redis · BullMQ" },
  { group: "Frontend", items: "Next.js · React · Tailwind · Canvas" },
  { group: "Systems", items: "WebRTC · WebSockets · Yjs · Docker" },
  { group: "AI/Infra", items: "pgvector · Composio · AWS · Vercel" },
];
