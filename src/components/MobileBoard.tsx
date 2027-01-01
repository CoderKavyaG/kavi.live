"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Headphones,
  X,
} from "lucide-react";
import { GraveyardJourneyCard, hasJourneyNotes } from "./ProjectGraveyard";
import { MobileWebCanvas, MobileWebHandle } from "./MobileWebCanvas";
import { StickyGuestWall, GuestNoteItem } from "./StickyGuestWall";
import { RichProjectPreview } from "./ProjectPreviews";
import { KaviEmblem } from "./KaviEmblem";
import { InlineVlogPlayer } from "./InlineVlogPlayer";
import { SupportStickerIcon } from "./SponsorDistrict";
import type { GraveyardItem, SponsorItem, SupportMenuItem } from "@/lib/store";
import type { ScatteredEntry } from "@/data/canvasData";
import type { YouTubeVlogEntry } from "./YouTubeVlogModal";

const ProjectFullscreenModal = dynamic(
  () => import("./BoardModals").then((m) => m.ProjectFullscreenModal),
  { ssr: false }
);
const EngineeringNoteModal = dynamic(
  () => import("./EngineeringNoteModal").then((m) => m.EngineeringNoteModal),
  { ssr: false }
);
const FieldNotebookReader = dynamic(
  () => import("./FieldNotebookReader").then((m) => m.FieldNotebookReader),
  { ssr: false }
);
const YouTubeVlogModal = dynamic(
  () => import("./YouTubeVlogModal").then((m) => m.YouTubeVlogModal),
  { ssr: false }
);

/* eslint-disable @typescript-eslint/no-explicit-any */

/** Compact interactive pull-chain lightbulb toggle */
function MiniLightbulbToggle({ darkMode, onToggle }: { darkMode: boolean; onToggle: () => void }) {
  const [pulling, setPulling] = useState(false);
  return (
    <button
      type="button"
      aria-label="Toggle dark mode"
      title={darkMode ? "Flip lights ON" : "Flip lights OFF"}
      onClick={() => {
        setPulling(true);
        onToggle();
        window.setTimeout(() => setPulling(false), 260);
      }}
      className="relative flex flex-col items-center justify-start w-9 h-10 -mt-1 focus:outline-none"
    >
      <svg width="24" height="24" viewBox="0 0 28 28" aria-hidden="true">
        <path
          d="M14 4 C9 4, 6 7.8, 6 12 C6 15.2, 8.2 17, 10 19 H18 C19.8 17, 22 15.2, 22 12 C22 7.8, 19 4, 14 4 Z"
          fill={darkMode ? "#1f2229" : "#fef08a"}
          stroke={darkMode ? "#f2efe9" : "#141413"}
          strokeWidth="1.8"
        />
        <path d="M10.5 22 H17.5 M11.5 24.5 H16.5" stroke={darkMode ? "#f2efe9" : "#141413"} strokeWidth="1.8" strokeLinecap="round" />
        {!darkMode && (
          <path d="M14 0 V2 M2 12 H4 M24 12 H26 M5 4 L6.5 5.5 M23 4 L21.5 5.5" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
        )}
      </svg>
      <span
        className={`block w-[1.5px] transition-all duration-150 ${pulling ? "h-4" : "h-2.5"}`}
        style={{ backgroundColor: darkMode ? "#f2efe9" : "#141413" }}
      />
      <span className="block w-2 h-2 rounded-full bg-[#dc2626] -mt-0.5" />
    </button>
  );
}

/** Compact iced-coffee cup doodle */
function MiniCoffeeCup({ darkMode, onClick }: { darkMode: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Coffee chat"
      className="flex flex-col items-center gap-1 p-2 transition-transform active:scale-95"
    >
      <svg width="46" height="58" viewBox="0 0 48 62" aria-hidden="true">
        <path d="M27 4 L23 20" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" />
        <path d="M10 18 H38 L34 54 H14 Z" fill={darkMode ? "#2c231b" : "#f5ebe0"} stroke={darkMode ? "#f2efe9" : "#141413"} strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M8 18 H40 L38 13 H10 Z" fill={darkMode ? "#1f2229" : "#ffffff"} stroke={darkMode ? "#f2efe9" : "#141413"} strokeWidth="2" />
        <path d="M12 30 Q24 35 36 29 L34 54 H14 Z" fill="#92400e" opacity="0.58" />
        <rect x="16" y="24" width="7" height="7" rx="1" fill="#ffffff" opacity="0.72" transform="rotate(-12 19 27)" />
        <rect x="26" y="27" width="6" height="6" rx="1" fill="#ffffff" opacity="0.65" transform="rotate(14 29 30)" />
      </svg>
      <span
        className="font-marker text-[15px] leading-none"
        style={{ color: darkMode ? "#fbbf24" : "#92400e" }}
      >
        coffee chat?
      </span>
    </button>
  );
}

/** Parse bulleted role description strings into crisp separate <li> items */
function parseBullets(raw: string): { heading?: string; bullets: string[] } {
  if (!raw) return { bullets: [] };
  const normalized = raw.replace(/\r/g, "").trim();
  if (normalized.includes("•")) {
    const parts = normalized.split("•").map((x) => x.trim()).filter(Boolean);
    if (parts.length > 1 && parts[0].endsWith(":")) {
      return { heading: parts[0].slice(0, -1).trim(), bullets: parts.slice(1) };
    }
    return { bullets: parts };
  }
  const lines = normalized.split(/\n+/).map((x) => x.replace(/^[-*]\s*/, "").trim()).filter(Boolean);
  return { bullets: lines };
}

/** Mini carved headstone sitting planted inside the mobile graveyard hill strip */
function MiniStone({ item, index, dark }: { item: GraveyardItem; index: number; dark: boolean }) {
  const clips = [
    "polygon(8% 24%, 22% 8%, 50% 2%, 78% 8%, 92% 24%, 94% 100%, 6% 100%)",
    "polygon(8% 100%, 6% 28%, 50% 2%, 94% 28%, 92% 100%)",
    "polygon(36% 2%, 64% 2%, 64% 16%, 88% 16%, 88% 30%, 66% 30%, 92% 38%, 94% 100%, 6% 100%, 8% 38%, 34% 30%, 12% 30%, 12% 16%, 36% 16%)",
  ];
  const tilts = ["-2.6deg", "2deg", "-1.8deg"];
  const clip = clips[index % clips.length];
  const statusColor =
    item.status === "FAILED"
      ? "#ef4444"
      : item.status === "EXPERIMENT"
        ? "#22c55e"
        : item.status === "PIVOTED"
          ? "#f59e0b"
          : "#94a3b8";

  return (
    <div
      className="relative shrink-0 snap-start w-[104px] h-[112px]"
      style={{ transform: `rotate(${tilts[index % tilts.length]})` }}
    >
      <div
        className="w-full h-full p-[1.6px]"
        style={{
          clipPath: clip,
          backgroundColor: dark ? "rgba(226,232,240,0.48)" : "#2b2f38",
        }}
      >
        <div
          className="w-full h-full px-1.5 pt-6 pb-3 flex flex-col items-center justify-center text-center gap-1"
          style={{
            clipPath: clip,
            background: dark
              ? "linear-gradient(175deg, #202532 0%, #151822 100%)"
              : "linear-gradient(175deg, #eeece6 0%, #ddd9cf 100%)",
            color: dark ? "#f2efe9" : "#22252c",
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: statusColor }} />
          <span className="font-marker text-[17px] leading-[1.05] px-1.5 max-w-full break-words">
            {item.name}
          </span>
          <span className="font-mono text-[6.5px] uppercase tracking-wider opacity-65">
            {item.status}
          </span>
        </div>
      </div>
      <svg width="116" height="16" viewBox="0 0 116 16" className="pointer-events-none absolute -bottom-1 -left-1.5" aria-hidden="true">
        <path d="M10 14 L6 6 M18 14 L20 5 M30 14 L34 7 M86 14 L82 6 M98 14 L100 5 M108 14 L112 7" stroke={dark ? "#94a3b8" : "#22252c"} strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
      </svg>
    </div>
  );
}

function SpineHeader({
  title,
  color,
  pulsed,
}: {
  title: string;
  color: string;
  pulsed?: boolean;
}) {
  return (
    <div className="relative flex items-center gap-2">
      <span
        className={`absolute -left-[22px] w-2.5 h-2.5 rounded-full border transition-transform ${
          pulsed ? "scale-150" : "scale-100"
        }`}
        style={{ backgroundColor: color, borderColor: "var(--bg-board)" }}
        aria-hidden="true"
      />
      <h2 className="font-marker text-[28px] leading-none" style={{ color }}>
        {title}
      </h2>
    </div>
  );
}

/**
 * Decluttered, Focused 5-Section Mobile Experience (< 768px).
 * Rich studio widgets (turntable, armory, books, albums, reels, polls) live on the Desktop 2D Canvas (`map`).
 */
export function MobileBoard({
  data,
  darkMode,
  onToggleTheme,
  onOpenCanvasMap,
  onRespectGraveyard,
  guestNotes,
  onPinnedPublic,
}: {
  data: any;
  darkMode: boolean;
  onToggleTheme: () => void;
  onOpenCanvasMap: () => void;
  onRespectGraveyard: (id: string) => void;
  guestNotes: GuestNoteItem[];
  onPinnedPublic: (notes: GuestNoteItem[]) => void;
}) {
  const webRef = useRef<MobileWebHandle | null>(null);
  const [storyFilter, setStoryFilter] = useState<"all" | "read" | "watch">("all");
  const [showAllStories, setShowAllStories] = useState(false);
  const [expandedExp, setExpandedExp] = useState<string>("double-main");
  const [pulseId, setPulseId] = useState<string>("");
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [noteProject, setNoteProject] = useState<any>(null);
  const [selectedEntry, setSelectedEntry] = useState<ScatteredEntry | null>(null);
  const [selectedVlog, setSelectedVlog] = useState<YouTubeVlogEntry | null>(null);
  const [playingVlogId, setPlayingVlogId] = useState<string | null>(null);
  const [activeAutopsy, setActiveAutopsy] = useState<GraveyardItem | null>(null);
  const [floatId, setFloatId] = useState<string | null>(null);
  const [sheet, setSheet] = useState<"none" | "board" | "byte">("none");

  const profile = data.profile || {};
  const projects: any[] = data.projects || [];
  const experience: any[] = data.experience || [];
  const graveyard: GraveyardItem[] = (data.graveyard || []).filter((g: GraveyardItem) => !g.isDraft);
  const entries: any[] = data.entries || [];
  const linkedinPosts: any[] = (data.socials || []).filter((s: any) => s.kind === "LINKEDIN");
  const orderMind = experience.find((x) => x.id === "inthebox-ordermind");

  const bg = darkMode ? "#121418" : "#fcfcfa";
  const ink = darkMode ? "#f2efe9" : "#141413";
  const muted = darkMode ? "rgba(242,239,233,0.65)" : "rgba(20,20,19,0.6)";
  const paper = darkMode ? "#1b1e25" : "#fffef9";
  const borderInk = darkMode ? "rgba(242,239,233,0.34)" : "#141413";

  const shootTo = (
    el: HTMLElement | null,
    targetIdOrPoint: string | { x: number; y: number },
    accent: string,
    onYank: () => void
  ) => {
    const r = el?.getBoundingClientRect();
    const fromX = r ? r.left + r.width / 2 : window.innerWidth / 2;
    const fromY = r ? r.top + r.height / 2 : window.innerHeight * 0.35;
    let toX = window.innerWidth / 2;
    let toY = window.innerHeight * 0.5;
    if (typeof targetIdOrPoint === "string") {
      const target = document.getElementById(targetIdOrPoint);
      if (target) {
        const tr = target.getBoundingClientRect();
        toX = 16;
        toY = Math.max(60, Math.min(window.innerHeight - 60, tr.top + 18));
      }
    } else {
      toX = targetIdOrPoint.x;
      toY = targetIdOrPoint.y;
    }
    webRef.current?.shoot({ fromX, fromY, toX, toY, dark: darkMode, accent, onYank });
  };

  const webScroll = (e: React.MouseEvent<HTMLElement>, sectionId: string, accent: string) => {
    shootTo(e.currentTarget, sectionId, accent, () => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth", block: "start" });
      setPulseId(sectionId);
      window.setTimeout(() => setPulseId((cur) => (cur === sectionId ? "" : cur)), 700);
    });
  };

  const filteredEntries = entries.filter((en) => {
    if (storyFilter === "all") return true;
    if (storyFilter === "read") return en.kind === "BLOG";
    return en.kind === "VLOG";
  });

  // Clean 5-row closed list — OrderMind is nested INSIDE InTheBox!
  const mainRoles = [
    { matchId: "double-main", label: "The Double", meta: "intern · jul–nov '26", tint: "#16a34a" },
    { matchId: "inthebox-main", label: "InTheBox", meta: "freelance · may–jul '26", tint: "#ea580c" },
    { matchId: "devlearn", label: "DevLearn", meta: "co-founder", tint: "#2563eb" },
    { matchId: "hackquest", label: "HackQuest", meta: "cm intern", tint: "#9333ea" },
    { matchId: "cohort", label: "100xDevs", meta: "cohort 3.0", tint: "#ca8a04" },
  ]
    .map((r) => ({ ...r, item: experience.find((x) => x.id === r.matchId) }))
    .filter((r) => r.item);

  const handleRespect = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFloatId(id);
    onRespectGraveyard(id);
    window.setTimeout(() => setFloatId((cur) => (cur === id ? null : cur)), 950);
  };

  // Core 4 action links only (x, yt, ig moved cleanly to footer!)
  const coreLinks: { label: string; color: string; href?: string; onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void }[] = [
    { label: "github", color: ink, href: profile.github },
    { label: "cv ↗", color: "#141413", href: profile.resumeUrl },
    { label: "linkedin", color: "#2563eb", href: profile.linkedin },
    {
      label: "drop a note",
      color: "#dc2626",
      onClick: (e) =>
        shootTo(e.currentTarget, { x: window.innerWidth * 0.5, y: window.innerHeight * 0.55 }, "#dc2626", () =>
          setSheet("board")
        ),
    },
  ];

  // Show ALL published graves — prioritize real notes like cli-brief first
  const allStones = [
    ...graveyard.filter((g) => g.id.includes("cli-brief")),
    ...graveyard.filter((g) => !g.id.includes("cli-brief")),
  ];

  return (
    <div
      className="fixed inset-0 w-full max-w-[100vw] overflow-y-auto overflow-x-clip transition-colors duration-200"
      style={{
        backgroundColor: bg,
        color: ink,
        backgroundImage: darkMode
          ? "radial-gradient(rgba(242,239,233,0.075) 1.05px, transparent 1.05px)"
          : "radial-gradient(rgba(20,20,19,0.085) 1.05px, transparent 1.05px)",
        backgroundSize: "26px 26px",
        WebkitOverflowScrolling: "touch",
      }}
    >
      {/* Top bar with original KaviEmblem maker seal */}
      <header className="px-4 pt-3 pb-1 flex items-center justify-between max-w-lg mx-auto">
        <div className="flex items-center gap-2">
          <KaviEmblem size={26} darkMode={darkMode} />
          <span className="font-marker text-[28px] leading-none" style={{ color: ink }}>
            kavi
          </span>
        </div>
        <div className="flex items-center gap-2.5">
          <MiniLightbulbToggle darkMode={darkMode} onToggle={onToggleTheme} />
        </div>
      </header>

      <main className="relative max-w-lg mx-auto pl-9 pr-4 pt-3 pb-10 space-y-11">
        {/* Continuous vertical dashed margin spine */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-6 bottom-12 border-l border-dashed"
          style={{ borderColor: darkMode ? "rgba(242,239,233,0.22)" : "rgba(20,20,19,0.24)" }}
        />

        {/* ── 1. COMPACT HERO ── */}
        <section id="m-hero" className="relative space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div
              className="relative p-1.5 bg-[#fffef9] border-2 border-[#141413] shadow-[4px_5px_0_rgba(0,0,0,0.2)] -rotate-2 shrink-0"
              style={{ width: 112, height: 112 }}
            >
              <span className="pointer-events-none absolute -top-2.5 left-4 w-12 h-3.5 bg-[#fde68a]/85 -rotate-6 z-10" />
              <img
                src={profile.avatarSrc || "/uploads/1798447400783-147709304.jpg"}
                alt="Kavya Goel"
                fetchPriority="high"
                loading="eager"
                decoding="sync"
                className="w-full h-full object-cover object-top"
              />
            </div>

            <MiniCoffeeCup
              darkMode={darkMode}
              onClick={() => {
                const url = data.siteSettings?.calUrl || `mailto:${profile.email}`;
                window.open(url, "_blank", "noopener,noreferrer");
              }}
            />
          </div>

          {profile.statusTag && (
            <div
              className="inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-[9.5px] font-bold"
              style={{
                backgroundColor: darkMode ? "#14532d" : "#dcfce7",
                color: darkMode ? "#bbf7d0" : "#14532d",
                borderColor: darkMode ? "#4ade80" : "#16a34a",
              }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse shrink-0" />
              {profile.statusTag}
            </div>
          )}

          <div
            className="relative p-4 border-2 shadow-[4px_4px_0_rgba(0,0,0,0.16)] rotate-[0.6deg]"
            style={{ backgroundColor: paper, borderColor: borderInk }}
          >
            <span className="pointer-events-none absolute -top-2.5 left-8 w-14 h-3 bg-[#fde68a]/80 -rotate-3" />
            <p className="font-marker text-[24px] leading-[1.2]" style={{ color: ink }}>
              {profile.introNote}
            </p>
          </div>

          {/* Core 4 action links only */}
          <div className="flex flex-wrap gap-2 pt-0.5">
            {coreLinks.map((lk) => {
              const isCv = lk.label.startsWith("cv");
              const style = {
                backgroundColor: isCv ? "#fef9c3" : paper,
                color: isCv ? "#141413" : lk.color,
                borderColor: isCv ? "#141413" : borderInk,
              };
              const cls =
                "px-3 py-1.5 border-[1.6px] shadow-[2px_2px_0_rgba(0,0,0,0.14)] font-marker text-[19px] leading-none active:scale-95 transition-transform";
              return lk.href ? (
                <a key={lk.label} href={lk.href} target="_blank" rel="noreferrer" className={cls} style={style}>
                  {lk.label}
                </a>
              ) : (
                <button key={lk.label} type="button" onClick={lk.onClick} className={cls} style={style}>
                  {lk.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* ── 2. SHIPPED FRAMES (4 Flagships) ── */}
        <section id="m-builds" className="relative space-y-3">
          <SpineHeader title="shipped frames ⤵" color="#dc2626" pulsed={pulseId === "m-builds"} />
          <div className="-ml-9 -mr-4 pl-9 pr-4 flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar py-3">
            {projects.map((p: any, pIdx: number) => {
              const rot = pIdx % 2 === 0 ? "-1.1deg" : "0.9deg";
              return (
                <div
                  key={p.id}
                  className="relative shrink-0 snap-start w-[78vw] max-w-[300px] pb-1"
                  style={{ transform: `rotate(${rot})` }}
                >
                  <span className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-12 h-3 bg-[#fde68a]/85 -rotate-2 z-20" />
                  <span
                    className="pointer-events-none absolute -top-3 left-2 z-30 px-2 py-0.5 bg-[#fffef9] border-[1.6px] border-[#141413] font-marker text-[16px] leading-none shadow-[2px_2px_0_#141413]"
                    style={{ color: p.markerColor }}
                  >
                    {p.title.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    onClick={(e) =>
                      shootTo(
                        e.currentTarget,
                        { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 },
                        p.markerColor || "#dc2626",
                        () => setSelectedProject(p)
                      )
                    }
                    className="relative block w-full aspect-[16/10] border-2 overflow-hidden bg-[#f4f4f0] shadow-[4px_5px_0_rgba(0,0,0,0.22)]"
                    style={{ borderColor: p.markerColor || borderInk }}
                  >
                    {p.screenshotSrc ? (
                      <img
                        src={p.screenshotSrc}
                        alt={p.title}
                        loading={pIdx < 3 ? "eager" : "lazy"}
                        decoding="sync"
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <RichProjectPreview id={p.id} accent={p.markerColor} />
                    )}
                    {p.id === "wakeup" && (
                      <span className="absolute top-2.5 right-2 px-2 py-0.5 bg-[#fef08a] text-[#141413] border border-[#141413] font-mono text-[8px] font-bold">
                        WAITLIST
                      </span>
                    )}
                  </button>
                  <div className="flex items-center justify-between gap-2 pt-2.5 pr-1">
                    <span className="font-marker text-[17px] leading-tight truncate" style={{ color: p.markerColor }}>
                      {p.scribbleNote}
                    </span>
                    <button
                      type="button"
                      onClick={() => setNoteProject(p)}
                      className="shrink-0 px-2 py-1 bg-[#fef08a] text-[#141413] border border-[#141413] font-mono text-[8.5px] font-bold inline-flex items-center gap-1 shadow-[2px_2px_0_#141413]"
                    >
                      <Headphones className="w-2.5 h-2.5" /> arch + audio
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 3. ROLES & RECEIPTS (OrderMind nested INSIDE InTheBox!) ── */}
        <section id="m-exp" className="relative space-y-3">
          <SpineHeader title="roles & receipts ⤵" color="#16a34a" pulsed={pulseId === "m-exp"} />
          <div className="relative pl-3 space-y-2">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[3px] top-3 bottom-3 border-l border-dashed"
              style={{ borderColor: "#16a34a", opacity: 0.45 }}
            />
            {mainRoles.map((r) => {
              const open = expandedExp === r.matchId;
              const parsed = parseBullets(r.item?.detail || r.item?.note || "");
              const attached = r.matchId === "double-main" ? linkedinPosts.slice(0, 2) : [];
              const showNestedOrderMind = r.matchId === "inthebox-main" && orderMind;
              return (
                <div
                  key={r.matchId}
                  className="relative border-b border-dashed pb-2"
                  style={{ borderColor: darkMode ? "rgba(242,239,233,0.16)" : "rgba(20,20,19,0.18)" }}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedExp(open ? "" : r.matchId)}
                    className="w-full py-2 text-left flex items-center justify-between gap-2"
                  >
                    <div className="flex items-baseline gap-2 min-w-0">
                      <span
                        className="absolute -left-[13px] top-3.5 w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: r.tint }}
                      />
                      <span className="font-marker text-[22px] leading-none truncate">{r.label}</span>
                      <span className="font-mono text-[9.5px] truncate" style={{ color: muted }}>
                        {r.meta}
                      </span>
                    </div>
                    {open ? <ChevronUp className="w-4 h-4 opacity-50 shrink-0" /> : <ChevronDown className="w-4 h-4 opacity-50 shrink-0" />}
                  </button>
                  {open && (
                    <div className="pt-1 pb-2 space-y-2 text-[13.5px] leading-relaxed" style={{ color: darkMode ? "#e4e2dc" : "#262624" }}>
                      {parsed.heading && (
                        <div className="font-mono text-[10px] font-bold opacity-75">{parsed.heading}</div>
                      )}
                      {parsed.bullets.length > 0 && (
                        <ul className="list-disc pl-4 space-y-1.5">
                          {parsed.bullets.map((b, bi) => (
                            <li key={bi}>{b}</li>
                          ))}
                        </ul>
                      )}
                      {showNestedOrderMind && (
                        <div className="mt-2 ml-2 pl-3 border-l-2 border-dashed border-[#dc2626]/55 space-y-1">
                          <div className="font-marker text-xl leading-none text-[#dc2626]">
                            ↳ {orderMind.label}
                          </div>
                          <p className="text-[12.5px] opacity-80">{orderMind.detail || orderMind.note}</p>
                        </div>
                      )}
                      {r.item?.url && (
                        <a href={r.item.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-mono text-[10.5px] underline underline-offset-4" style={{ color: ink }}>
                          visit site <ArrowUpRight className="w-3 h-3" />
                        </a>
                      )}
                      {attached.length > 0 && (
                        <div className="pt-1.5 space-y-1.5">
                          {attached.map((lp: any) => (
                            <a
                              key={lp.id}
                              href={lp.url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center justify-between gap-2 px-2.5 py-1.5 border border-[#0a66c2]/45 bg-[#0a66c2]/10 font-mono text-[10px]"
                              style={{ color: darkMode ? "#93c5fd" : "#1d4ed8" }}
                            >
                              <span className="truncate">LI · {lp.title}</span>
                              <ArrowUpRight className="w-3 h-3 shrink-0" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ── 4. ESSAYS & TAPES ── */}
        <section id="m-stories" className="relative space-y-3">
          <SpineHeader title="essays & tapes ⤵" color="#ea580c" pulsed={pulseId === "m-stories"} />
          <div className="flex items-center gap-3 font-mono text-[11px] pb-0.5">
            {(["all", "read", "watch"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStoryFilter(tab)}
                className={`px-2 py-0.5 border ${
                  storyFilter === tab ? "font-bold underline underline-offset-4" : "opacity-55 border-transparent"
                }`}
                style={{ color: ink, borderColor: storyFilter === tab ? borderInk : "transparent" }}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {(showAllStories ? filteredEntries : filteredEntries.slice(0, 6)).map((en: any) => {
              if (en.kind === "VLOG") {
                const ytMatch =
                  en.youtubeId ||
                  String(en.videoSrc || "").match(
                    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/i
                  )?.[1];
                const isShort = en.aspect === "9:16";
                const isPlaying = Boolean(ytMatch) && playingVlogId === en.id;

                return (
                  <div
                    key={en.id}
                    className="w-full bg-[#18181b] text-white border-2 border-[#dc2626] shadow-[3px_3px_0_rgba(220,38,38,0.2)] overflow-hidden"
                  >
                    {isPlaying ? (
                      <div
                        className={
                          isShort
                            ? "relative w-full max-w-[260px] mx-auto aspect-[9/16] bg-black"
                            : "relative w-full aspect-video bg-black"
                        }
                      >
                        <InlineVlogPlayer
                          youtubeId={ytMatch}
                          title={en.title}
                          posterSrc={en.thumbnailSrc}
                          onStop={() => setPlayingVlogId(null)}
                        />
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          if (ytMatch) setPlayingVlogId(en.id);
                        }}
                        className="w-full text-left flex items-center gap-3 p-2 overflow-hidden"
                      >
                        <div className="relative w-24 aspect-video shrink-0 overflow-hidden bg-zinc-900">
                          {en.thumbnailSrc && (
                            <img src={en.thumbnailSrc} alt={en.title} loading="lazy" decoding="async" className="w-full h-full object-cover" />
                          )}
                          <span className="absolute bottom-1 left-1 px-1 bg-[#dc2626] font-mono text-[6.5px] font-bold">
                            ● REC
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 overflow-hidden">
                          <div className="font-marker text-[19px] leading-tight line-clamp-2 break-words [overflow-wrap:anywhere]">{en.title}</div>
                          <div className="font-mono text-[9px] text-rose-400">
                            {en.date} {isShort ? "· 9:16" : "· 16:9"}
                          </div>
                        </div>
                      </button>
                    )}
                  </div>
                );
              }
              return (
                <button
                  key={en.id}
                  type="button"
                  onClick={(e) =>
                    shootTo(e.currentTarget, { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 }, "#ea580c", () =>
                      setSelectedEntry(en)
                    )
                  }
                  className="w-full text-left p-3 pl-5 border-2 border-[#ea580c] text-[#141413] bg-[#fffef9] shadow-[3px_3px_0_rgba(234,88,12,0.18)] overflow-hidden"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(transparent, transparent 21px, rgba(37,99,235,0.13) 22px)",
                  }}
                >
                  <div className="font-mono text-[8.5px] font-bold text-[#ea580c]">ESSAY · {en.date}</div>
                  <div className="font-marker text-[22px] leading-tight line-clamp-2 break-words [overflow-wrap:anywhere]">{en.title}</div>
                </button>
              );
            })}
            {filteredEntries.length > 6 && (
              <button
                type="button"
                onClick={() => setShowAllStories((s) => !s)}
                className="w-full py-2 border border-dashed font-mono text-[10.5px] font-bold transition"
                style={{ borderColor: borderInk, color: ink, backgroundColor: paper }}
              >
                {showAllStories
                  ? "show less ↑"
                  : `show all (${filteredEntries.length}) ↓`}
              </button>
            )}
          </div>
        </section>

        {/* ── 5. SPOOKY MOBILE GRAVEYARD (ALL PUBLISHED STONES) ── */}
        <section id="m-rip" className="relative space-y-2">
          <div className="flex items-baseline justify-between gap-2">
            <SpineHeader title="graveyard ⤵" color="#64748b" pulsed={pulseId === "m-rip"} />
            <span className="font-mono text-[9.5px] opacity-60" style={{ color: muted }}>
              {allStones.length} stones
            </span>
          </div>
          <div
            className="relative -ml-9 -mr-4 pl-9 pr-4 pt-12 pb-6 overflow-hidden"
            style={{
              background: darkMode
                ? "radial-gradient(ellipse 96% 90% at 50% 60%, #0f1523 0%, rgba(16,19,27,0.72) 60%, transparent 100%)"
                : "radial-gradient(ellipse 96% 90% at 50% 60%, rgba(100,116,139,0.28) 0%, rgba(148,163,184,0.14) 64%, transparent 100%)",
              maskImage:
                "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%), linear-gradient(to top, transparent 0%, black 14%, black 100%)",
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%), linear-gradient(to top, transparent 0%, black 14%, black 100%)",
              maskComposite: "intersect",
              WebkitMaskComposite: "source-in",
            }}
          >
            {/* Glowing crescent moon */}
            <svg width="38" height="38" viewBox="0 0 36 36" className="pointer-events-none absolute top-2 right-6 opacity-90" aria-hidden="true">
              {darkMode && <circle cx="18" cy="18" r="16" fill="rgba(254,240,138,0.14)" />}
              <path d="M24 5 A13 13 0 1 0 29 26 A10 10 0 1 1 24 5 Z" fill={darkMode ? "#fef08a" : "rgba(34,37,44,0.32)"} />
            </svg>
            {/* Drifting bats */}
            <svg width="24" height="12" viewBox="0 0 24 12" className="pointer-events-none absolute top-4 left-24 opacity-70 animate-pulse" aria-hidden="true">
              <path d="M1 7 Q6 1 12 6 Q18 1 23 7 Q18 5 12 8 Q6 5 1 7 Z" fill={darkMode ? "#e8e6e1" : "#22252c"} />
            </svg>
            <svg width="16" height="9" viewBox="0 0 24 12" className="pointer-events-none absolute top-8 right-24 opacity-50" aria-hidden="true">
              <path d="M1 7 Q6 1 12 6 Q18 1 23 7 Q18 5 12 8 Q6 5 1 7 Z" fill={darkMode ? "#e8e6e1" : "#22252c"} />
            </svg>
            {/* Gnarled bare tree + swaying amber lantern */}
            <svg width="86" height="120" viewBox="0 0 86 120" className="pointer-events-none absolute -left-1 top-3 opacity-85" aria-hidden="true">
              <path d="M18 118 Q22 82 26 56 Q28 40 16 24 M26 56 Q44 46 62 34 M23 72 Q40 66 52 54 M25 46 Q30 30 42 18" stroke={darkMode ? "#090b10" : "#1f2229"} strokeWidth="5" fill="none" strokeLinecap="round" />
              <line x1="56" y1="38" x2="56" y2="54" stroke={darkMode ? "#cbd5e1" : "#334155"} strokeWidth="1.2" />
              {darkMode && <circle cx="56" cy="59" r="14" fill="rgba(251,191,36,0.22)" />}
              <rect x="51" y="54" width="10" height="12" rx="2" fill={darkMode ? "#fbbf24" : "#f59e0b"} stroke="#141413" strokeWidth="1.2" />
            </svg>
            {/* Faint drifting ground mist */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
              style={{
                background: darkMode
                  ? "linear-gradient(to top, rgba(148,163,184,0.16), transparent)"
                  : "linear-gradient(to top, rgba(100,116,139,0.20), transparent)",
              }}
            />
            <div className="relative z-10 text-center font-marker text-sm opacity-65 mb-2" style={{ color: darkMode ? "#cbd5e1" : "#334155" }}>
              here lie ideas i killed, paused &amp; learned from
            </div>
            {/* Staggered 2-column eerie cemetery holding EVERY published stone */}
            <div className="relative z-10 grid grid-cols-2 gap-x-3 gap-y-5 justify-items-center items-end pb-2">
              {allStones.map((g, idx) => (
                <button
                  key={g.id}
                  type="button"
                  style={{ transform: `rotate(${idx % 2 === 0 ? -3 : 2.5}deg) translateY(${idx % 3 === 1 ? -6 : 0}px)` }}
                  className="transition-transform active:scale-95"
                  onClick={(e) =>
                    shootTo(e.currentTarget, { x: window.innerWidth * 0.5, y: window.innerHeight * 0.45 }, "#64748b", () => {
                      if (hasJourneyNotes(g)) setActiveAutopsy(g);
                      else if (g.repoUrl) window.open(g.repoUrl, "_blank", "noopener,noreferrer");
                    })
                  }
                >
                  <MiniStone item={g} index={idx} dark={darkMode} />
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* ── CLEAN NON-OVERLAPPING MOBILE FOOTER ── */}
        <footer
          className="pt-6 border-t border-dashed space-y-4"
          style={{
            borderColor: darkMode ? "rgba(242,239,233,0.18)" : "rgba(20,20,19,0.18)",
            paddingBottom: "max(1.5rem, env(safe-area-inset-bottom))",
          }}
        >
          {/* Quiet secondary social links row */}
          <div className="flex flex-wrap items-center gap-4 font-mono text-[11px]" style={{ color: muted }}>
            <a href={profile.x} target="_blank" rel="noreferrer" className="hover:underline">x ↗</a>
            <a href="https://www.youtube.com/@kkavikehnachahtehai" target="_blank" rel="noreferrer" className="hover:underline">youtube ↗</a>
            <a href="https://www.instagram.com/kkavikehnachahtehai/" target="_blank" rel="noreferrer" className="hover:underline">instagram ↗</a>
            <button
              type="button"
              onClick={() => setSheet("byte")}
              className="underline underline-offset-4 font-semibold"
              style={{ color: ink }}
            >
              ask byte →
            </button>
          </div>

          {/* Compact Mini Thermal-Slip Support Card */}
          {(() => {
            const bmcUrl = (data.siteSettings?.bmcUrl || "").trim() || "https://buymeacoffee.com/goelsahhab";
            const menu: SupportMenuItem[] =
              Array.isArray(data.siteSettings?.supportMenu) && data.siteSettings.supportMenu.length > 0
                ? data.siteSettings.supportMenu
                : [
                    { id: "sup-coffee", title: "a coffee", priceLabel: "₹200", note: "", icon: "/media/support/coffee.png" },
                    { id: "sup-bluetick", title: "x blue tick", priceLabel: "~₹759/mo", note: "", icon: "/media/support/blue-tick.png" },
                    { id: "sup-back", title: "back a build", priceLabel: "₹2,500+", note: "", icon: "/media/support/star-pin.png" },
                  ];
            const activeSponsors = (Array.isArray(data.sponsors) ? data.sponsors : []).filter(
              (s: SponsorItem) => s && s.active !== false && Boolean(s.name?.trim())
            );
            const slipBg = darkMode ? "#1c1f27" : "#fbf8ef";
            const slipBorder = darkMode ? "rgba(242,239,233,0.28)" : "rgba(26,24,22,0.75)";
            return (
              <div className="relative pt-1">
                <div
                  className="px-3.5 pt-3 pb-3 border border-b-0 space-y-2.5"
                  style={{
                    backgroundColor: slipBg,
                    borderColor: slipBorder,
                    backgroundImage: darkMode
                      ? "radial-gradient(circle at 12% 8%, rgba(255,230,170,0.09) 0%, transparent 58%)"
                      : "radial-gradient(circle at 10% 6%, rgba(255,255,255,0.8) 0%, transparent 58%)",
                  }}
                >
                  <div className="flex items-center justify-between font-mono text-[8.5px] uppercase tracking-wider opacity-60" style={{ color: muted }}>
                    <span>tip jar · zero ads</span>
                    <span>manual pin</span>
                  </div>
                  <p className="font-sans text-[11.5px] leading-snug" style={{ color: ink }}>
                    building solo after hours — chip in if something here helped, or just share a build.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {menu.map((item) => (
                      <a
                        key={item.id}
                        href={(item.url || "").trim() || bmcUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 border font-mono text-[10px] font-bold transition-transform active:scale-95"
                        style={{
                          backgroundColor: darkMode ? "#252933" : "#ffffff",
                          color: ink,
                          borderColor: slipBorder,
                        }}
                      >
                        <SupportStickerIcon src={item.icon} alt={item.title} kind={item.id} size={16} />
                        <span>{item.priceLabel}</span>
                      </a>
                    ))}
                  </div>
                  {activeSponsors.length > 0 && (
                    <p className="font-mono text-[9.5px] opacity-75 pt-1 border-t border-dashed" style={{ color: muted, borderColor: slipBorder }}>
                      backed by:{" "}
                      {activeSponsors.map((s: SponsorItem, i: number) => (
                        <span key={s.id}>
                          {i > 0 && ", "}
                          {s.url?.trim() ? (
                            <a
                              href={s.url.trim()}
                              target="_blank"
                              rel="sponsored noopener noreferrer"
                              className="underline hover:opacity-100"
                            >
                              {s.name}
                            </a>
                          ) : (
                            <span>{s.name}</span>
                          )}
                        </span>
                      ))}
                    </p>
                  )}
                </div>
                <svg viewBox="0 0 320 10" preserveAspectRatio="none" className="block w-full h-[10px]" aria-hidden="true">
                  <path
                    d="M0,0 L320,0 L320,3 L310,9 L300,3 L290,9 L280,3 L270,9 L260,3 L250,9 L240,3 L230,9 L220,3 L210,9 L200,3 L190,9 L180,3 L170,9 L160,3 L150,9 L140,3 L130,9 L120,3 L110,9 L100,3 L90,9 L80,3 L70,9 L60,3 L50,9 L40,3 L30,9 L20,3 L10,9 L0,3 Z"
                    fill={slipBg}
                  />
                  <path
                    d="M0,3 L10,9 L20,3 L30,9 L40,3 L50,9 L60,3 L70,9 L80,3 L90,9 L100,3 L110,9 L120,3 L130,9 L140,3 L150,9 L160,3 L170,9 L180,3 L190,9 L200,3 L210,9 L220,3 L230,9 L240,3 L250,9 L260,3 L270,9 L280,3 L290,9 L300,3 L310,9 L320,3"
                    fill="none"
                    stroke={slipBorder}
                    strokeWidth="1"
                  />
                </svg>
              </div>
            );
          })()}

          {/* Subtle non-interactive hint for full 2D whiteboard */}
          <p
            className="font-mono text-[10.5px] leading-relaxed opacity-70 px-1"
            style={{ color: muted }}
          >
            rotate phone sideways or open on desktop for the full 2D whiteboard
          </p>

          <div className="flex items-center gap-2 opacity-60">
            <KaviEmblem size={20} darkMode={darkMode} />
            <span className="font-mono text-[9.5px]" style={{ color: muted }}>
              drawn &amp; shipped by kavi
            </span>
          </div>
        </footer>
      </main>

      {/* Spider-Man Web-Pull Canvas */}
      <MobileWebCanvas ref={webRef} />

      {/* Modals & Drawers */}
      <ProjectFullscreenModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onOpenLabNote={(p) => {
          setSelectedProject(null);
          setNoteProject(p);
        }}
      />
      <EngineeringNoteModal project={noteProject} onClose={() => setNoteProject(null)} />
      <FieldNotebookReader entry={selectedEntry} onClose={() => setSelectedEntry(null)} />
      <YouTubeVlogModal vlog={selectedVlog} onClose={() => setSelectedVlog(null)} />

      {activeAutopsy && (
        <div
          className="fixed inset-0 z-[96] w-full max-w-[100vw] overflow-x-clip bg-black/65 backdrop-blur-sm p-4 flex items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveAutopsy(null);
          }}
        >
          <div className="w-full max-w-[420px] max-h-[88vh] overflow-y-auto sleek-scroll rounded-[12px]">
            <GraveyardJourneyCard
              item={graveyard.find((x) => x.id === activeAutopsy.id) || activeAutopsy}
              floatActive={floatId === activeAutopsy.id}
              onClose={() => setActiveAutopsy(null)}
              onRespect={(e) => handleRespect(e, activeAutopsy.id)}
            />
          </div>
        </div>
      )}

      {sheet !== "none" && (
        <div
          className="fixed inset-0 z-[94] bg-black/65 backdrop-blur-sm p-4 flex items-end sm:items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSheet("none");
          }}
        >
          <div
            className="w-full max-w-[440px] max-h-[86vh] overflow-y-auto rounded-xl border-2 p-4 space-y-3"
            style={{ backgroundColor: paper, color: ink, borderColor: borderInk }}
          >
            <div className="flex items-center justify-between pb-2 border-b border-dashed" style={{ borderColor: borderInk }}>
              <span className="font-marker text-2xl leading-none">
                {sheet === "board" ? "drop a note" : "byte"}
              </span>
              <button type="button" onClick={() => setSheet("none")} className="w-8 h-8 border flex items-center justify-center" style={{ borderColor: borderInk }}>
                <X className="w-4 h-4" />
              </button>
            </div>

            {sheet === "board" ? (
              <StickyGuestWall
                onLaunchPlane={() => {}}
                onPinnedPublic={onPinnedPublic}
                onOpenCoffee={() => {
                  const url = data.siteSettings?.calUrl || `mailto:${profile.email}`;
                  window.open(url, "_blank", "noopener,noreferrer");
                }}
                publicPinCount={guestNotes.length}
              />
            ) : (
              <div className="space-y-3">
                <p className="text-[14px] leading-relaxed" style={{ color: muted }}>
                  {data.siteSettings?.byteGreeting || "woof! jump anywhere on kavi's notebook with one tap."}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={(e) => { setSheet("none"); webScroll(e, "m-builds", "#dc2626"); }} className="px-2.5 py-1 border font-marker text-lg" style={{ borderColor: "#dc2626", color: "#dc2626" }}>shipped frames</button>
                  <button type="button" onClick={(e) => { setSheet("none"); webScroll(e, "m-exp", "#16a34a"); }} className="px-2.5 py-1 border font-marker text-lg" style={{ borderColor: "#16a34a", color: "#16a34a" }}>roles &amp; receipts</button>
                  <button type="button" onClick={(e) => { setSheet("none"); webScroll(e, "m-stories", "#ea580c"); }} className="px-2.5 py-1 border font-marker text-lg" style={{ borderColor: "#ea580c", color: "#ea580c" }}>essays &amp; tapes</button>
                  <button type="button" onClick={(e) => { setSheet("none"); webScroll(e, "m-rip", "#64748b"); }} className="px-2.5 py-1 border font-marker text-lg" style={{ borderColor: "#64748b", color: muted }}>graveyard</button>
                  <button type="button" onClick={() => { setSheet("none"); onOpenCanvasMap(); }} className="px-2.5 py-1 border font-marker text-lg" style={{ borderColor: borderInk, color: ink }}>open desktop canvas ↗</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
