import {
  ARCHIVE_STICKIES,
  ENTRIES,
  EXPERIENCE_SCRAPS,
  OBSESSED_LATELY,
  PROFILE,
  PROJECTS,
  READING_LIST,
  ScatteredEntry,
  ScatteredProject,
  ScatteredSocial,
  SnapshotPolaroid,
  SOCIALS,
  StickyArchiveItem,
  TECH_MINDMAP,
  ExperienceScrap,
} from "@/data/canvasData";
import { BookItem, DEFAULT_BOOKSHELF, DEFAULT_TRACKS, TurntableTrack } from "@/data/studioObjects";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import {
  isRedisConfigured,
  redisAcquireLock,
  redisGet,
  redisReleaseLock,
  redisSet,
} from "@/lib/redis";

export const REDIS_BOARD_KEY = "kavi:board:state";
export const REDIS_BOARD_LOCK_KEY = "kavi:board:lock";

export interface StoredMessage {
  id: string;
  name: string;
  contact: string;
  message: string;
  tag?: string;
  vibe?: string;
  createdAt: string;
  read: boolean;
}

export interface GuestStickyNote {
  id: string;
  author: string;
  text: string;
  stamp: string;
  color: string;
  stickerId?: string;
  visitorId?: string;
  ipHash?: string;
  approved?: boolean;
  x: number;
  y: number;
  rotate: number;
  createdAt: string;
}

export interface LifeFolderImage {
  id: string;
  src: string;
  caption: string;
}

export interface LifeFolder {
  id: string;
  name: string;
  tag?: string;
  color?: string;
  images: LifeFolderImage[];
  x: number;
  y: number;
  rotate: number;
}

export interface BoardWidget {
  id: string;
  type: "sticky" | "text" | "image" | "link";
  title?: string;
  content: string;
  imageSrc?: string;
  url?: string;
  color: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
}

export interface FullProfile {
  name: string;
  introNote: string;
  statusTag?: string;
  confessionText?: string;
  seoTitle?: string;
  seoDescription?: string;
  avatarSrc: string;
  email: string;
  resumeUrl: string;
  github: string;
  linkedin: string;
  x: string;
}

export interface ExtendedProject extends ScatteredProject {
  screenshotSrc?: string;
  hoverVideoSrc?: string;
  metricBadge?: string;
  relatedBlogId?: string;
  relatedGraveyardId?: string;
}

export interface ArmoryItemConfig {
  id: string;
  name: string;
  codename: string;
  weaponClass: string;
  icon?: string;
  learnedAt: string;
  usedIn: string[];
  accent: string;
}

export interface SponsorItem {
  id: string;
  name: string;
  url?: string;
  note?: string;
  logoUrl?: string;
  active: boolean;
  createdAt: string;
}

export interface SupportMenuItem {
  id: string;
  title: string;
  priceLabel: string;
  note: string;
  icon: string;
  url?: string;
}

export interface SiteSettings {
  calUrl: string;
  coffeeVenue: string;
  timeSlots: string[];
  githubUsername: string;
  githubPeakLabel: string;
  githubBlankTooltip: string;
  byteGreeting: string;
  byteQuickPrompts: string[];
  byteCustomQa: { q: string; a: string }[];
  pinLimit: number;
  blockedWords: string[];
  breadcrumbs: { text: string; x: number; y: number; rotate: number }[];
  bmcUrl?: string;
  upiLink?: string;
  supportHeadline?: string;
  supportSubcopy?: string;
  receiptFooter?: string;
  emptyTagLabel?: string;
  supportMenu?: SupportMenuItem[];
}

export function createDefaultSupportMenu(): SupportMenuItem[] {
  return [
    {
      id: "sup-coffee",
      title: "a coffee",
      priceLabel: "₹200",
      note: "late-night build & debugging fuel",
      icon: "/media/support/coffee.png",
      url: "",
    },
    {
      id: "sup-bluetick",
      title: "x blue tick",
      priceLabel: "~₹759/mo",
      note: "help keep @goelsahhab verified",
      icon: "/media/support/blue-tick.png",
      url: "",
    },
    {
      id: "sup-back",
      title: "back a build",
      priceLabel: "₹2,500+",
      note: "get your name, link & note pinned right here",
      icon: "/media/support/star-pin.png",
      url: "",
    },
  ];
}

export interface LinkedInJourneyItem {
  id: string;
  shortUrl: string;
  url: string;
  date: string;
  headline: string;
  takeaway: string;
  image?: string;
  rotate: number;
  x?: number;
  y?: number;
  linkedTo?: string;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface BoardPoll {
  id: string;
  question: string;
  accent: string;
  options: PollOption[];
  voters?: Record<string, string>;
}

export type GraveyardStatus =
  | "SUNSET"
  | "PIVOTED"
  | "FAILED"
  | "PAUSED"
  | "EXPERIMENT";

export type GraveyardIcon =
  | "terminal"
  | "news"
  | "community"
  | "chat"
  | "calendar"
  | "link"
  | "flame"
  | "grid"
  | "spark";

export interface GraveyardJourney {
  spark: string;
  peak: string;
  failure: string;
  lesson: string;
}

export interface GraveyardItem {
  id: string;
  name: string;
  lifespan: string;
  status: GraveyardStatus;
  icon: GraveyardIcon;
  journey: GraveyardJourney;
  fullStory: string;
  repoUrl?: string;
  mediaUrl?: string;
  successorProjectId?: string;
  successorLabel?: string;
  respects: number;
  isDraft?: boolean;
  x: number;
  y: number;
  rotate: number;
  seed: number;
}

export interface BoardStore {
  profile: FullProfile;
  projects: ExtendedProject[];
  archiveStickies: StickyArchiveItem[];
  experience: ExperienceScrap[];
  linkedinJourney?: LinkedInJourneyItem[];
  entries: ScatteredEntry[];
  polaroids: SnapshotPolaroid[];
  lifeFolders: LifeFolder[];
  socials: ScatteredSocial[];
  widgets: BoardWidget[];
  readingList: string[];
  bookshelf: BookItem[];
  tracks: TurntableTrack[];
  obsessedLately: string[];
  techMindmap: { group: string; items: string }[];
  messages: StoredMessage[];
  guestNotes: GuestStickyNote[];
  polls: BoardPoll[];
  graveyard: GraveyardItem[];
  armory: ArmoryItemConfig[];
  siteSettings: SiteSettings;
  sponsors: SponsorItem[];
}

export function createDefaultSiteSettings(): SiteSettings {
  return {
    calUrl: "",
    coffeeVenue: "Chandigarh IRL / 15-min GMeet",
    timeSlots: ["Weekday Eve IST", "Weekend Morning", "Flexible — email me"],
    githubUsername: "CoderKavyaG",
    githubPeakLabel: "↑ didn't sleep this week",
    githubBlankTooltip: "0 public commits — working for company, couldn't ship public stuff",
    byteGreeting: "woof! i know kavya's projects, experience, blogs & coffee chats.",
    byteQuickPrompts: ["Wakeup waitlist", "Experience & Double.AI", "InTheBox", "Top projects"],
    byteCustomQa: [],
    pinLimit: 2,
    blockedWords: ["shit", "fuck", "bitch", "asshole"],
    breadcrumbs: [
      { text: "this way for shipped code →", x: 3960, y: 2150, rotate: 1 },
      { text: "← roles, receipts & lessons", x: 2050, y: 2330, rotate: -1 },
      { text: "stories, essays & vlogs ↑", x: 2990, y: 1580, rotate: 1 },
      { text: "lessons buried down here ↘", x: 4580, y: 3060, rotate: 2 },
      { text: "drop a note or vote ↓", x: 3015, y: 3310, rotate: -2 },
      { text: "camera roll & vinyl ↖", x: 1740, y: 1360, rotate: -3 },
    ],
    bmcUrl: "https://buymeacoffee.com/goelsahhab",
    upiLink: "",
    supportHeadline: "keep the lights & servers on",
    supportSubcopy:
      "21, final-year CS student building Wakeup, Dakhbar & this whole whiteboard solo after hours. zero ads, zero paywalls — if something here helped, made you smile, or saved you time, you can chip in below (or just share a build, that honestly helps just as much).",
    receiptFooter: "i pin every supporter manually right below — zero automated spam links.",
    emptyTagLabel: "reserved for supporter #1",
    supportMenu: createDefaultSupportMenu(),
  };
}

export function createDefaultArmory(): ArmoryItemConfig[] {
  return [
    { id: "ts", name: "TypeScript", codename: "Katana", weaponClass: "FULL-STACK / CORE", icon: "ts", learnedAt: "100xDevs Cohort 3.0 & The Double.AI", usedIn: ["Wakeup", "Dakhbar", "SyncSpace"], accent: "#2563eb" },
    { id: "next", name: "Next.js", codename: "Railgun", weaponClass: "FRONTEND", icon: "next", learnedAt: "Building Wakeup, Dakhbar & InTheBox", usedIn: ["Wakeup", "Dakhbar", "InTheBox"], accent: "#141413" },
    { id: "node", name: "Node.js", codename: "Engine Wrench", weaponClass: "BACKEND", icon: "node", learnedAt: "100xDevs & Production @ The Double.AI", usedIn: ["Wakeup", "Drift-Chat", "The Double.AI"], accent: "#15803d" },
    { id: "postgres", name: "PostgreSQL", codename: "Heavy Shield", weaponClass: "BACKEND", icon: "postgres", learnedAt: "Chitkara DBMS + Dakhbar", usedIn: ["Dakhbar", "Wakeup", "SyncSpace"], accent: "#1d4ed8" },
    { id: "mongo", name: "MongoDB", codename: "War Drum", weaponClass: "BACKEND", icon: "mongo", learnedAt: "Production @ The Double.AI (persona & ledger docs)", usedIn: ["The Double.AI"], accent: "#16a34a" },
    { id: "redis", name: "Redis", codename: "Flashbang", weaponClass: "SYSTEMS", icon: "redis", learnedAt: "100xDevs + BullMQ queues", usedIn: ["Dakhbar", "Wakeup"], accent: "#dc2626" },
    { id: "pgvector", name: "pgvector", codename: "Thermal Scope", weaponClass: "AI / DATA", icon: "pgvector", learnedAt: "First-Principles building Dakhbar v2", usedIn: ["Dakhbar"], accent: "#ea580c" },
    { id: "yjs", name: "Yjs CRDT", codename: "Grappling Hook", weaponClass: "SYSTEMS", icon: "yjs", learnedAt: "CRDT papers + SyncSpace", usedIn: ["SyncSpace"], accent: "#16a34a" },
    { id: "webrtc", name: "WebRTC", codename: "Comms Rig", weaponClass: "SYSTEMS", icon: "webrtc", learnedAt: "Building Drift-Chat P2P rooms", usedIn: ["Drift-Chat", "The Double.AI"], accent: "#0d9488" },
    { id: "razorpay", name: "Razorpay & PayPal", codename: "Vault Key", weaponClass: "PAYMENTS", icon: "razorpay", learnedAt: "Production @ The Double.AI (webhooks & payouts)", usedIn: ["The Double.AI"], accent: "#0369a1" },
    { id: "composio", name: "Composio", codename: "Toolbelt", weaponClass: "AI / DATA", icon: "composio", learnedAt: "Production @ The Double.AI (Sheets & agent tools)", usedIn: ["The Double.AI"], accent: "#9333ea" },
    { id: "docker", name: "Docker", codename: "Ammo Crate", weaponClass: "INFRA", icon: "docker", learnedAt: "100xDevs Cohort 3.0 & Self-Hosting Stacks", usedIn: ["Dakhbar"], accent: "#0284c7" },
  ];
}

export function createDefaultPolls(): BoardPoll[] {
  return [
    {
      id: "poll-fav-build",
      question: "Favorite build on this board?",
      accent: "#dc2626",
      options: [
        { id: "wakeup", label: "Wakeup", votes: 0 },
        { id: "dakhbar", label: "Dakhbar", votes: 0 },
        { id: "syncspace", label: "SyncSpace", votes: 0 },
        { id: "thedailydev", label: "TheDailyDev", votes: 0 },
        { id: "drift", label: "Drift-Chat", votes: 0 },
      ],
      voters: {},
    },
    {
      id: "poll-next-build",
      question: "What should I build next?",
      accent: "#2563eb",
      options: [
        { id: "ext", label: "Browser-extension tools", votes: 0 },
        { id: "local", label: "Local-first dev apps", votes: 0 },
        { id: "agents", label: "AI agent workflows", votes: 0 },
        { id: "vlogs", label: "More YouTube build vlogs", votes: 0 },
      ],
      voters: {},
    },
    {
      id: "poll-origin",
      question: "How did you land here?",
      accent: "#16a34a",
      options: [
        { id: "linkedin", label: "LinkedIn", votes: 0 },
        { id: "x", label: "X / Twitter", votes: 0 },
        { id: "ig-yt", label: "IG / YouTube", votes: 0 },
        { id: "direct", label: "Resume / Direct link", votes: 0 },
      ],
      voters: {},
    },
  ];
}

export function createDefaultGraveyard(): GraveyardItem[] {
  return [
    {
      id: "rip-college-community",
      name: "College First-Year Community",
      lifespan: "~2 years",
      status: "SUNSET",
      icon: "community",
      journey: {
        spark: "Started in first year to bring curious student builders together in one honest space.",
        peak: "Ran for ~2 years with real student momentum and even received an acquisition offer.",
        failure: "Turned down the acquisition offer because it didn't align with the community ethos — chose a clean sunset.",
        lesson: "Distribution and trust matter deeply, and saying no to the wrong deal protects what you actually care about.",
      },
      fullStory:
        "Started in first year and ran for ~2 years with real student momentum. When an acquisition offer came in, it didn't align with the vision or community ethos — so I turned it down and eventually chose a clean sunset to go all-in on engineering products.",
      respects: 0,
      isDraft: false,
      x: 4580,
      y: 3740,
      rotate: -2.2,
      seed: 951,
    },
    {
      id: "rip-thedailydev-v1",
      name: "TheDailyDev v1",
      lifespan: "v1 · 2026",
      status: "PIVOTED",
      icon: "news",
      journey: {
        spark: "Wanted a focused daily feed for developers without algorithmic noise.",
        peak: "500+ users and 1K+ posts/day validated real demand fast.",
        failure: "Simple SQL feeds hit a ranking ceiling; needed semantic vector search and proper queues.",
        lesson: "Don't patch a v1 ceiling forever — keep it live as reference and architect v2 cleanly from scratch.",
      },
      fullStory:
        "TheDailyDev v1 proved developers wanted a focused daily feed (500+ users, 1K+ posts/day). Rather than patching v1 indefinitely, I kept v1 live for reference while architecting Dakhbar v2 from scratch using pgvector, BullMQ queues, and reciprocal rank fusion.",
      repoUrl: "https://thedailydev.vercel.app/",
      successorProjectId: "dakhbar",
      successorLabel: "Dakhbar v2",
      respects: 0,
      isDraft: false,
      x: 4990,
      y: 3775,
      rotate: 1.8,
      seed: 952,
    },
  ];
}

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_PATH = path.join(DATA_DIR, "board-store.json");

export function createSeedStore(): BoardStore {
  return {
    profile: {
      name: PROFILE.name,
      introNote:
        "hey, i'm kavya. i build backends, local-first tools & weird stuff on the internet.",
      avatarSrc: "/media/kavya-sketch.jpg",
      email: PROFILE.email,
      resumeUrl: PROFILE.resumeUrl,
      github: PROFILE.github,
      linkedin: PROFILE.linkedin,
      x: PROFILE.x,
    },
    projects: PROJECTS.map((p) => ({ ...p })),
    archiveStickies: ARCHIVE_STICKIES.map((a) => ({ ...a })),
    experience: EXPERIENCE_SCRAPS.map((e) => ({ ...e })),
    entries: ENTRIES.map((e) => ({ ...e })),
    polaroids: [],
    lifeFolders: [],
    socials: SOCIALS.map((s) => ({ ...s })),
    widgets: [],
    readingList: [...READING_LIST],
    bookshelf: DEFAULT_BOOKSHELF.map((b) => ({ ...b })),
    tracks: DEFAULT_TRACKS.map((t) => ({ ...t })),
    obsessedLately: [...OBSESSED_LATELY],
    techMindmap: TECH_MINDMAP.map((t) => ({ ...t })),
    messages: [],
    polls: createDefaultPolls(),
    graveyard: createDefaultGraveyard(),
    armory: createDefaultArmory(),
    siteSettings: createDefaultSiteSettings(),
    sponsors: [],
    guestNotes: [
      {
        id: "gn-seed-1",
        author: "early visitor",
        text: "the spider-man web pull made me grin way too hard",
        stamp: "COLLAB",
        color: "#fef08a",
        x: 3695,
        y: 3960,
        rotate: -3.2,
        createdAt: "2026-12-27T12:00:00.000Z",
      },
    ],
  };
}

function normalizeStore(parsed: Partial<BoardStore>): BoardStore {
  const seed = createSeedStore();
  return {
    profile: { ...seed.profile, ...(parsed.profile || {}) },
    projects:
      Array.isArray(parsed.projects) && parsed.projects.length > 0
        ? parsed.projects
        : seed.projects,
    archiveStickies:
      Array.isArray(parsed.archiveStickies) && parsed.archiveStickies.length > 0
        ? parsed.archiveStickies
        : seed.archiveStickies,
    experience:
      Array.isArray(parsed.experience) && parsed.experience.length > 0
        ? parsed.experience
        : seed.experience,
    linkedinJourney: Array.isArray(parsed.linkedinJourney)
      ? parsed.linkedinJourney
      : [],
    entries:
      Array.isArray(parsed.entries) && parsed.entries.length > 0
        ? parsed.entries
        : seed.entries,
    polaroids: Array.isArray(parsed.polaroids) ? parsed.polaroids : [],
    lifeFolders: Array.isArray(parsed.lifeFolders) ? parsed.lifeFolders : [],
    socials:
      Array.isArray(parsed.socials) && parsed.socials.length > 0
        ? parsed.socials
        : seed.socials,
    widgets: Array.isArray(parsed.widgets) ? parsed.widgets : [],
    readingList:
      Array.isArray(parsed.readingList) && parsed.readingList.length > 0
        ? parsed.readingList
        : seed.readingList,
    bookshelf:
      Array.isArray(parsed.bookshelf) && parsed.bookshelf.length > 0
        ? parsed.bookshelf
        : seed.bookshelf,
    tracks:
      Array.isArray(parsed.tracks) && parsed.tracks.length > 0
        ? parsed.tracks
        : seed.tracks,
    obsessedLately:
      Array.isArray(parsed.obsessedLately) && parsed.obsessedLately.length > 0
        ? parsed.obsessedLately
        : seed.obsessedLately,
    techMindmap:
      Array.isArray(parsed.techMindmap) && parsed.techMindmap.length > 0
        ? parsed.techMindmap
        : seed.techMindmap,
    messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    guestNotes: Array.isArray(parsed.guestNotes) ? parsed.guestNotes : seed.guestNotes,
    polls:
      Array.isArray(parsed.polls) && parsed.polls.length > 0
        ? parsed.polls
        : createDefaultPolls(),
    graveyard:
      Array.isArray(parsed.graveyard) && parsed.graveyard.length > 0
        ? parsed.graveyard
        : createDefaultGraveyard(),
    armory:
      Array.isArray(parsed.armory) && parsed.armory.length > 0
        ? parsed.armory
        : createDefaultArmory(),
    siteSettings: {
      ...createDefaultSiteSettings(),
      ...(parsed.siteSettings || {}),
      supportMenu:
        Array.isArray(parsed.siteSettings?.supportMenu) &&
        parsed.siteSettings!.supportMenu!.length > 0
          ? parsed.siteSettings!.supportMenu
          : createDefaultSupportMenu(),
    },
    sponsors: Array.isArray(parsed.sponsors) ? parsed.sponsors : [],
  };
}

export function readStore(): BoardStore {
  const seed = createSeedStore();
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return seed;
    }
    const raw = fs.readFileSync(STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as Partial<BoardStore>;
    return normalizeStore(parsed);
  } catch {
    return seed;
  }
}

export function isReadOnlyRuntime(): boolean {
  return Boolean(process.env.VERCEL && !isRedisConfigured());
}

export function writeStore(store: BoardStore): void {
  if (isReadOnlyRuntime()) {
    throw new Error("READ_ONLY_RUNTIME");
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const json = JSON.stringify(store, null, 2);
  const tmpPath = path.join(DATA_DIR, `board-store.${process.pid}.${Date.now()}.tmp`);
  const backupPath = path.join(DATA_DIR, "board-store.backup.json");
  // Atomic write: temp file + rename prevents partial/corrupted JSON on crash
  fs.writeFileSync(tmpPath, json, "utf-8");
  if (fs.existsSync(STORE_PATH)) {
    try {
      fs.copyFileSync(STORE_PATH, backupPath);
    } catch {}
  }
  fs.renameSync(tmpPath, STORE_PATH);
}

/**
 * Async board read:
 * 1. If Upstash Redis env vars are configured -> reads `kavi:board:state`,
 *    auto-seeding once via `SET ... NX` from bundled `data/board-store.json`.
 * 2. Otherwise -> reads local `data/board-store.json`.
 */
export async function readStoreAsync(): Promise<BoardStore> {
  if (!isRedisConfigured()) {
    return readStore();
  }
  try {
    const raw = await redisGet(REDIS_BOARD_KEY);
    if (raw) {
      return normalizeStore(JSON.parse(raw) as Partial<BoardStore>);
    }
    // First-boot safe atomic seed via SET ... NX (concurrent cold starts never clobber)
    const fallback = readStore();
    await redisSet(REDIS_BOARD_KEY, JSON.stringify(fallback), { nx: true });
    const reread = await redisGet(REDIS_BOARD_KEY);
    if (reread) {
      return normalizeStore(JSON.parse(reread) as Partial<BoardStore>);
    }
    return fallback;
  } catch {
    return readStore();
  }
}

export async function writeStoreAsync(store: BoardStore): Promise<void> {
  if (isRedisConfigured()) {
    await redisSet(REDIS_BOARD_KEY, JSON.stringify(store));
    return;
  }
  writeStore(store);
}

/**
 * Serialized read-modify-write helper.
 * In Redis mode, acquires a short distributed lock (PX 3000 NX) with token-checked Lua release
 * so simultaneous visitor writes never overwrite each other.
 */
export async function mutateBoardState<T>(
  mutator: (store: BoardStore) => T | Promise<T>
): Promise<{ store: BoardStore; result: T }> {
  if (!isRedisConfigured()) {
    const store = readStore();
    const result = await mutator(store);
    writeStore(store);
    return { store, result };
  }

  const token = crypto.randomBytes(12).toString("hex");
  const locked = await redisAcquireLock(REDIS_BOARD_LOCK_KEY, token, 3000, 2500);
  if (!locked) {
    throw new Error("LOCK_TIMEOUT");
  }
  try {
    const store = await readStoreAsync();
    const result = await mutator(store);
    await writeStoreAsync(store);
    return { store, result };
  } finally {
    await redisReleaseLock(REDIS_BOARD_LOCK_KEY, token);
  }
}
