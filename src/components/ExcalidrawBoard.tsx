"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ARCHIVE_STICKIES,
  BOARD,
  BoardZoneKey,
  ENTRIES,
  EXPERIENCE_SCRAPS,
  OBSESSED_LATELY,
  PROFILE,
  PROJECTS,
  READING_LIST,
  ScatteredEntry,
  ScatteredProject,
  SNAPSHOT_POLAROIDS,
  SOCIALS,
  TECH_MINDMAP,
  ZONES,
} from "@/data/canvasData";
import {
  DEFAULT_BOOKSHELF,
  DEFAULT_TRACKS,
} from "@/data/studioObjects";
import { ProjectGraveyard } from "./ProjectGraveyard";
import { SponsorDistrict } from "./SponsorDistrict";
import type { GraveyardItem } from "@/lib/store";
import { RoughBoardScribbles, RoughBox } from "./RoughPrimitives";
import type { ArrowSpec } from "./RoughPrimitives";
import {
  BinderClip,
  CoffeeRingStain,
  ConfessionSticky,
  CornerSpiderWeb,
  LightbulbDoodle,
  PaperClip,
  PushPin,
  ScurryingBug,
  ServerRackDoodle,
  StickyCurl,
  TapeStrip,
} from "./BoardProps";
import { SpiderWebCanvas, SpiderWebHandle } from "./SpiderWebCanvas";
import { RichProjectPreview } from "./ProjectPreviews";
import { MarkerTallyGraph } from "./MarkerTallyGraph";
import { InteractiveCoffee } from "./InteractiveCoffee";
import { GuestNoteItem, StickyGuestWall } from "./StickyGuestWall";
import { StickerSvg } from "./WhiteboardStickers";
import { PaperAirplaneLaunch } from "./PaperAirplaneLaunch";
import { WhiteboardDog } from "./WhiteboardDog";
import { InteractiveBookshelf } from "./InteractiveBookshelf";
import { VintageTurntable } from "./VintageTurntable";
import { TechArmory } from "./TechArmory";
import { deriveArmoryFromStore } from "@/lib/deriveArmory";
import { RichSocialCard } from "./RichSocialCard";
import { MobileBoard } from "./MobileBoard";
import { StudioAtmosphere } from "./StudioAtmosphere";
import { InlineVlogPlayer } from "./InlineVlogPlayer";
import { computeBoardLayout } from "@/lib/zoneLayout";
import { resetRestingVars, triggerStudioSwitch } from "@/lib/studioLighting";

// Lazy-load heavy interactive modals so First Contentful Paint stays under 1s on Slow 3G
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
import type { YouTubeVlogEntry } from "./YouTubeVlogModal";
import {
  ArrowUpRight,
  Camera,
  FileText,
  Github,
  Headphones,
  Heart,
  Linkedin,
  Mail,
  Play,
} from "lucide-react";

/* eslint-disable @typescript-eslint/no-explicit-any */
function ProjectVideoSlot({ project }: { project: ScatteredProject & { screenshotSrc?: string } }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#141413]">
      {!failed && project.videoSrc ? (
        <video
          data-board-video="true"
          data-x={project.x + project.w / 2}
          data-y={project.y + project.h / 2}
          src={project.videoSrc}
          preload="none"
          muted
          loop
          playsInline
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : null}

      {project.screenshotSrc ? (
        <img
          src={project.screenshotSrc}
          alt={project.title}
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-top studio-dim"
        />
      ) : (
        <RichProjectPreview id={project.id} accent={project.markerColor} />
      )}

      {/* Subtle bottom-left resting pill; full centered pill on hover */}
      <div className="absolute bottom-2 left-2 z-20 px-2 py-0.5 rounded-full bg-black/75 text-white font-mono text-[8.5px] inline-flex items-center gap-1 border border-white/20 opacity-90 group-hover:opacity-0 transition-opacity pointer-events-none">
        <Play className="w-2.5 h-2.5 fill-current" style={{ color: project.markerColor }} />
        LIVE
      </div>
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/28 transition-colors flex items-center justify-center z-10 pointer-events-none">
        <div className="px-3.5 py-1.5 rounded-full bg-black/85 text-white font-mono text-[10px] inline-flex items-center gap-1.5 border border-white/30 opacity-0 group-hover:opacity-100 transition-opacity">
          <Play className="w-3 h-3 fill-current" style={{ color: project.markerColor }} />
          OPEN LIVE
        </div>
      </div>
    </div>
  );
}

export function ExcalidrawBoard({ initialData }: { initialData?: any } = {}) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const webRef = useRef<SpiderWebHandle | null>(null);
  const shakeRef = useRef<HTMLDivElement | null>(null);

  const cam = useRef({
    x: BOARD.centerX - 20,
    y: BOARD.centerY - 20,
    zoom: 1.0,
    tx: BOARD.centerX - 20,
    ty: BOARD.centerY - 20,
    tz: 1.0,
    vx: 0,
    vy: 0,
    vz: 0,
    springActive: false,
    dragging: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    spaceDown: false,
    pinchDist: 0,
    rafId: 0,
    lastVideoCull: 0,
  });

  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [noteProject, setNoteProject] = useState<any>(null);
  const [selectedEntry, setSelectedEntry] = useState<ScatteredEntry | null>(null);
  const [selectedVlog, setSelectedVlog] = useState<YouTubeVlogEntry | null>(null);
  const [playingVlogId, setPlayingVlogId] = useState<string | null>(null);
  const [activeFolder, setActiveFolder] = useState<any>(null);
  const [activeExpId, setActiveExpId] = useState<string>("double-main");
  const [activeTray, setActiveTray] = useState<BoardZoneKey>("center");

  // New Constructed Chaos states
  const [storyFilter, setStoryFilter] = useState<"all" | "read" | "watch">("all");
  const [planeActive, setPlaneActive] = useState(false);
  const [coffeeOpen, setCoffeeOpen] = useState(false);
  const [webPulse, setWebPulse] = useState(0);
  const [zoomedOut, setZoomedOut] = useState(false);
  const [guestNotes, setGuestNotes] = useState<GuestNoteItem[]>(
    Array.isArray(initialData?.guestNotes) ? initialData.guestNotes : []
  );
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [isNarrowPortrait, setIsNarrowPortrait] = useState(false);
  const [isLandscapePhone, setIsLandscapePhone] = useState(false);
  const [forceList, setForceList] = useState(false);
  const [forceCanvas, setForceCanvas] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const hasMountedCameraRef = useRef(false);
  const warmedUrlsRef = useRef<Set<string>>(new Set());

  const warmProjectUrl = useCallback((url?: string) => {
    if (!url || !/^https?:\/\//i.test(url)) return;
    if (warmedUrlsRef.current.has(url)) return;
    warmedUrlsRef.current.add(url);
    fetch(url, { mode: "no-cors" }).catch(() => {});
  }, []);

  const fitHeroCamera = useCallback(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const landscapePhone = w >= 560 && h <= 540 && w > h;
    if (landscapePhone) {
      // Hero spans roughly x: 2680..3660 (w=980), y: 2110..2640 (h=530)
      // Reserve extra bottom clearance so the marker-tray never overlaps `cv ↗`
      const zoom = Math.max(0.44, Math.min(0.84, Math.min((w - 64) / 980, (h - 118) / 530)));
      cam.current.x = 3175;
      cam.current.tx = 3175;
      cam.current.y = 2435;
      cam.current.ty = 2435;
      cam.current.zoom = zoom;
      cam.current.tz = zoom;
    } else if (w < 768) {
      cam.current.x = BOARD.centerX - 10;
      cam.current.tx = BOARD.centerX - 10;
      cam.current.y = BOARD.centerY - 10;
      cam.current.ty = BOARD.centerY - 10;
      cam.current.zoom = 0.42;
      cam.current.tz = 0.42;
    } else {
      cam.current.x = BOARD.centerX - 20;
      cam.current.tx = BOARD.centerX - 20;
      cam.current.y = BOARD.centerY - 20;
      cam.current.ty = BOARD.centerY - 20;
      cam.current.zoom = 1.0;
      cam.current.tz = 1.0;
    }
  }, []);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setDarkMode(isDark);
    resetRestingVars(isDark);
    const check = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const narrow = w < 768 && h >= w;
      const landscapePhone = w >= 560 && h <= 540 && w > h;
      setIsNarrowPortrait(narrow);
      setIsLandscapePhone(landscapePhone);
      if (narrow) setForceList(false);
    };
    check();
    window.addEventListener("resize", check);
    window.addEventListener("orientationchange", check);
    return () => {
      window.removeEventListener("resize", check);
      window.removeEventListener("orientationchange", check);
    };
  }, []);

  const toggleTheme = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      triggerStudioSwitch(next);
      return next;
    });
  }, []);

  // Live SSR-seeded CMS state (zero default flash on reload!)
  const [liveData, setLiveData] = useState<any>(
    initialData || {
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
      projects: PROJECTS,
      archiveStickies: ARCHIVE_STICKIES,
      experience: EXPERIENCE_SCRAPS,
      entries: ENTRIES,
      polaroids: SNAPSHOT_POLAROIDS,
      lifeFolders: [],
      socials: SOCIALS,
      widgets: [],
      readingList: READING_LIST,
      bookshelf: DEFAULT_BOOKSHELF,
      tracks: DEFAULT_TRACKS,
      obsessedLately: OBSESSED_LATELY,
      techMindmap: TECH_MINDMAP,
      graveyard: [],
    }
  );

  useEffect(() => {
    // Always fetch fresh live Redis data in the background so /admin edits reflect immediately!
    fetch("/api/board", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setLiveData((prev: any) => ({
          ...prev,
          ...data,
          polaroids: Array.isArray(data.polaroids) ? data.polaroids : prev.polaroids,
        }));
        if (Array.isArray(data.guestNotes)) setGuestNotes(data.guestNotes);
      })
      .catch(() => {});
    // Load visitor-specific pending notes so the author sees their own note on reload
    try {
      const vid = localStorage.getItem("kavi_visitor_id") || "";
      if (vid) {
        fetch(`/api/guest-notes?visitorId=${encodeURIComponent(vid)}`, { cache: "no-store" })
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => {
            if (Array.isArray(d?.guestNotes)) setGuestNotes(d.guestNotes);
          })
          .catch(() => {});
      }
    } catch {}
  }, [initialData]);

  // Organic LinkedIn post coordinates pinned right beside their matching roles (extra air so yarn arcs visibly)
  const liCoords: Record<string, { x: number; y: number; linkedTo: string; color: string }> = {
    "li-gZ9Jr3cf": { x: 1195, y: 2795, linkedTo: "double-pay", color: "#0a66c2" },
    "li-gk3Uj6U7": { x: 415, y: 2075, linkedTo: "double-ai", color: "#0a66c2" },
    "li-gvCYbkJb": { x: 405, y: 2450, linkedTo: "double-ai", color: "#0a66c2" },
  };

  // Dynamic detective-board spider-web threads across the ENTIRE canvas
  // Pure, deterministic Auto-Expanding Organic Zone Layout Engine (zero overlaps at 1x OR 10x!)
  const layout = useMemo(
    () =>
      computeBoardLayout({
        projects: liveData.projects || [],
        entries: liveData.entries || [],
        lifeFolders: liveData.lifeFolders || [],
        experience: liveData.experience || [],
        socials: liveData.socials || [],
        guestNotes: guestNotes as any[],
        graveyardCount: (liveData.graveyard || []).filter((g: GraveyardItem) => !g.isDraft).length,
      }),
    [liveData.projects, liveData.entries, liveData.lifeFolders, liveData.experience, liveData.socials, liveData.graveyard, guestNotes]
  );

  const arrows = useMemo<ArrowSpec[]>(() => {
    const list: ArrowSpec[] = [
      {
        id: "home-intro",
        from: "home-portrait",
        to: "home-intro",
        d: "M 3075 2350 C 3115 2335, 3155 2355, 3185 2380",
        color: "#141413",
        seed: 701,
        width: 1.9,
        head: { x: 3185, y: 2380, angle: 0.7 },
      },
    ];

    const projs = layout.projects as any[];
    for (let i = 0; i < projs.length - 1; i++) {
      const a = projs[i];
      const b = projs[i + 1];
      const sx = a.x + a.w * 0.82;
      const sy = a.y + a.h * 0.55;
      const ex = b.x + b.w * 0.14;
      const ey = b.y + b.h * 0.35;
      list.push({
        id: `proj-${a.id}-${b.id}`,
        from: a.id,
        to: b.id,
        d: `M ${sx} ${sy} C ${(sx + ex) / 2} ${sy - 20}, ${(sx + ex) / 2} ${ey + 20}, ${ex} ${ey}`,
        color: a.markerColor || "#dc2626",
        seed: 720 + i,
        width: 2.0,
        dash: [7, 6],
        head: { x: ex, y: ey, angle: Math.atan2(ey - sy, ex - sx) },
        pins: [{ x: sx, y: sy }, { x: ex, y: ey }],
      });
    }

    const exps = liveData.experience || [];
    const expById = (id: string) => exps.find((x: any) => x.id === id);
    const expLinks: [string, string, string][] = [
      ["double-main", "double-ai", "#16a34a"],
      ["double-main", "double-pay", "#16a34a"],
      ["inthebox-main", "inthebox-3d", "#ea580c"],
      ["inthebox-main", "inthebox-ordermind", "#dc2626"],
      ["devlearn", "hackquest", "#2563eb"],
    ];
    expLinks.forEach(([fromId, toId, color], i) => {
      const a = expById(fromId);
      const b = expById(toId);
      if (!a || !b) return;
      const sx = a.x + a.w * 0.6;
      const sy = a.y + a.h * 0.82;
      const ex = b.x + b.w * 0.35;
      const ey = b.y + b.h * 0.18;
      list.push({
        id: `exp-${fromId}-${toId}`,
        from: fromId,
        to: toId,
        d: `M ${sx} ${sy} C ${sx + 20} ${(sy + ey) / 2}, ${ex - 20} ${(sy + ey) / 2}, ${ex} ${ey}`,
        color,
        seed: 740 + i,
        width: 2.1,
        dash: [6, 5],
        head: { x: ex, y: ey, angle: Math.atan2(ey - sy, ex - sx) },
        pins: [{ x: sx, y: sy }, { x: ex, y: ey }],
      });
    });

    // Live yarn tether from active selected Experience card → SELECTED ROLE · DETAILS sticky
    const activeExp = expById(activeExpId);
    if (activeExp) {
      const sx = activeExp.x + activeExp.w;
      const sy = activeExp.y + activeExp.h * 0.5;
      const ex = 1855;
      const ey = 2005;
      list.push({
        id: "exp-active-detail",
        from: activeExp.id,
        to: "exp-detail",
        d: `M ${sx} ${sy} C ${(sx + ex) / 2} ${sy - 40}, ${ex - 55} ${ey + 20}, ${ex} ${ey}`,
        color: "#ca8a04",
        seed: 765,
        width: 2.5,
        dash: [5, 4],
        pins: [{ x: sx, y: sy }, { x: ex, y: ey }],
      });
    }

    // Wire all 3 LinkedIn Journey posts straight to their exact Experience scraps!
    (liveData.linkedinJourney || []).forEach((post: any, i: number) => {
      const pos = liCoords[post.id];
      if (!pos) return;
      const target = expById(pos.linkedTo);
      if (!target) return;
      const sx = post.x ?? pos.x;
      const sy = post.y ?? pos.y;
      const fromX = sx < target.x ? sx + 280 : sx + 135;
      const fromY = sx < target.x ? sy + 95 : sy + 10;
      const toX = post.id === "li-gZ9Jr3cf" ? target.x + target.w : sx < target.x ? target.x + 8 : target.x + target.w * 0.5;
      const toY = post.id === "li-gZ9Jr3cf" ? target.y + target.h * 0.65 : sx < target.x ? target.y + target.h * 0.5 : target.y + target.h;
      const d =
        post.id === "li-gZ9Jr3cf"
          ? `M ${fromX + 80} ${fromY} C 1495 2700, 1480 2360, ${toX} ${toY}`
          : `M ${fromX} ${fromY} C ${(fromX + toX) / 2} ${fromY - 25}, ${(fromX + toX) / 2} ${toY + 25}, ${toX} ${toY}`;
      list.push({
        id: `li-${post.id}`,
        from: post.id,
        to: target.id,
        d,
        color: "#0a66c2",
        seed: 755 + i,
        width: 2.2,
        dash: [5, 4],
        pins: [{ x: post.id === "li-gZ9Jr3cf" ? fromX + 80 : fromX, y: fromY }, { x: toX, y: toY }],
      });
    });

    // Special dashed connector: TheDailyDev (v1 launched) → Dakhbar (v2 under construction)
    const v1 = projs.find((p: any) => p.id === "thedailydev");
    const v2 = projs.find((p: any) => p.id === "dakhbar");
    if (v1 && v2) {
      const sx = v1.x + v1.w * 0.88;
      const sy = v1.y + v1.h * 0.35;
      const ex = v2.x + v2.w * 0.12;
      const ey = v2.y + v2.h * 0.62;
      list.push({
        id: "v1-to-v2",
        from: "thedailydev",
        to: "dakhbar",
        d: `M ${sx} ${sy} C ${(sx + ex) / 2} ${sy - 30}, ${(sx + ex) / 2} ${ey + 30}, ${ex} ${ey}`,
        color: "#ea580c",
        seed: 789,
        width: 2.8,
        dash: [8, 5],
        head: { x: ex, y: ey, angle: Math.atan2(ey - sy, ex - sx) },
        pins: [{ x: sx, y: sy }, { x: ex, y: ey }],
      });
    }

    // (Removed diagonal North→East SyncSpace thread so Bookshelf & Wakeup stay completely clean)

    // Ghost-dashed thread from published Graveyard markers → live successors (routed cleanly around far-right outer margin)
    (liveData.graveyard || []).filter((g: GraveyardItem) => !g.isDraft).forEach((g: GraveyardItem, i: number) => {
      if (!g.successorProjectId) return;
      const target = projs.find((p: any) => p.id === g.successorProjectId);
      if (!target) return;
      const sx = g.id === "rip-thedailydev-v1" ? 4935 : g.x + 285;
      const sy = g.id === "rip-thedailydev-v1" ? 3600 : g.y + 120;
      const ex = target.x + target.w;
      const ey = target.y + target.h * 0.45;
      list.push({
        id: `rip-${g.id}-${target.id}`,
        from: g.id,
        to: target.id,
        d: `M ${sx} ${sy} C 6130 3400, 6110 1980, ${ex} ${ey}`,
        color: "#64748b",
        seed: 815 + i,
        width: 1.8,
        dash: [7, 8],
        pins: [{ x: sx, y: sy }, { x: ex, y: ey }],
      });
    });

    // (Removed dangling static LinkedIn blue threads so empty space stays completely clean)

    // (Removed auto-drawn cross-board blog-to-project lines so Bookshelf, Vlogs & Wakeup stay completely clean)

    return list;
  }, [layout, liveData.experience, liveData.linkedinJourney, liveData.archiveStickies, liveData.graveyard, liveData.socials, activeExpId]);

  const getCamera = useCallback(() => {
    const c = cam.current;
    return { x: c.x, y: c.y, zoom: c.zoom };
  }, []);

  const cullVideos = useCallback(() => {
    const c = cam.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const vids = document.querySelectorAll<HTMLVideoElement>('video[data-board-video="true"]');
    vids.forEach((v) => {
      const wx = Number(v.dataset.x || 0);
      const wy = Number(v.dataset.y || 0);
      const sx = (wx - c.x) * c.zoom + vw / 2;
      const sy = (wy - c.y) * c.zoom + vh / 2;
      const inView = sx > -280 && sx < vw + 280 && sy > -240 && sy < vh + 240;
      if (inView) {
        if (v.paused) v.play().catch(() => {});
      } else if (!v.paused) {
        v.pause();
      }
    });
  }, []);

  const applyTransform = useCallback(() => {
    const el = boardRef.current;
    if (!el) return;
    const c = cam.current;
    if (!Number.isFinite(c.x)) c.x = BOARD.centerX - 20;
    if (!Number.isFinite(c.y)) c.y = BOARD.centerY - 20;
    if (!Number.isFinite(c.zoom) || c.zoom <= 0) c.zoom = 1.0;
    if (!Number.isFinite(c.tx)) c.tx = c.x;
    if (!Number.isFinite(c.ty)) c.ty = c.y;
    if (!Number.isFinite(c.tz) || c.tz <= 0) c.tz = c.zoom;
    const tx = window.innerWidth / 2 - c.x * c.zoom;
    const ty = window.innerHeight / 2 - c.y * c.zoom;
    el.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${c.zoom})`;
    // Sync infinite dot-grid on outer fixed viewport via ref (0 React re-renders!)
    const vp = viewportRef.current;
    if (vp) {
      const gap = Math.max(12, 32 * c.zoom);
      vp.style.backgroundSize = `${gap}px ${gap}px`;
      vp.style.backgroundPosition = `${tx}px ${ty}px`;
    }
    const isFar = c.zoom < 0.48;
    setZoomedOut((prev) => (prev === isFar ? prev : isFar));
  }, []);

  const ensureLoop = useCallback(() => {
    if (cam.current.rafId) return;
    let last = performance.now();

    const step = (now: number) => {
      const c = cam.current;
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      let keepRunning = false;

      if (c.springActive) {
        const k = 165;
        const d = 17;
        const ax = k * (c.tx - c.x) - d * c.vx;
        const ay = k * (c.ty - c.y) - d * c.vy;
        const az = k * (c.tz - c.zoom) - d * c.vz;
        c.vx += ax * dt;
        c.vy += ay * dt;
        c.vz += az * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.zoom += c.vz * dt;

        const dist =
          Math.abs(c.tx - c.x) + Math.abs(c.ty - c.y) + Math.abs(c.tz - c.zoom) * 100;
        const vel = Math.abs(c.vx) + Math.abs(c.vy) + Math.abs(c.vz) * 100;
        if (dist > 0.7 || vel > 1.4) {
          keepRunning = true;
        } else {
          c.x = c.tx;
          c.y = c.ty;
          c.zoom = c.tz;
          c.vx = c.vy = c.vz = 0;
          c.springActive = false;
        }
      } else if (!c.dragging) {
        if (Math.abs(c.vx) > 0.1 || Math.abs(c.vy) > 0.1) {
          c.tx += c.vx * dt * 60;
          c.ty += c.vy * dt * 60;
          c.vx *= 0.9;
          c.vy *= 0.9;
          keepRunning = true;
        }
        c.tx = Math.max(120, Math.min(BOARD.width - 120, c.tx));
        c.ty = Math.max(120, Math.min(BOARD.height - 120, c.ty));
        c.x += (c.tx - c.x) * 0.2;
        c.y += (c.ty - c.y) * 0.2;
        c.zoom += (c.tz - c.zoom) * 0.2;
        if (
          Math.abs(c.tx - c.x) > 0.4 ||
          Math.abs(c.ty - c.y) > 0.4 ||
          Math.abs(c.tz - c.zoom) > 0.002
        ) {
          keepRunning = true;
        }
      } else {
        c.x += (c.tx - c.x) * 0.55;
        c.y += (c.ty - c.y) * 0.55;
        keepRunning = true;
      }

      applyTransform();
      if (now - c.lastVideoCull > 180) {
        c.lastVideoCull = now;
        cullVideos();
      }

      if (keepRunning) {
        c.rafId = requestAnimationFrame(step);
      } else {
        c.rafId = 0;
        cullVideos();
      }
    };

    cam.current.rafId = requestAnimationFrame(step);
  }, [applyTransform, cullVideos]);

  const webPullTo = useCallback(
    (
      worldX: number,
      worldY: number,
      targetZoom: number,
      accent: string,
      fromEl?: HTMLElement | null,
      hash?: string
    ) => {
      const rect = fromEl?.getBoundingClientRect();
      const fromX = rect ? rect.left + rect.width / 2 : 120;
      const fromY = rect ? rect.top + rect.height / 2 : window.innerHeight - 40;
      if (hash) window.history.replaceState(null, "", `#${hash}`);
      setWebPulse((p) => p + 1); // Make Byte perk up & woof!

      webRef.current?.shoot({
        fromX,
        fromY,
        targetWorldX: worldX,
        targetWorldY: worldY,
        accent,
        onLatch: () => {
          const s = shakeRef.current;
          if (!s) return;
          s.classList.remove("micro-shake");
          void s.offsetWidth;
          s.classList.add("micro-shake");
        },
        onYank: () => {
          const c = cam.current;
          c.tx = worldX;
          c.ty = worldY;
          c.tz = Math.max(0.11, Math.min(1.5, targetZoom));
          c.springActive = true;
          ensureLoop();
        },
      });
    },
    [ensureLoop]
  );

  const webPullZone = useCallback(
    (zoneKey: BoardZoneKey, fromEl?: HTMLElement | null) => {
      const z = ZONES[zoneKey];
      setActiveTray(zoneKey);
      const responsiveZoom =
        window.innerWidth < 768 ? Math.max(0.46, z.zoom - 0.24) : z.zoom;
      webPullTo(z.x, z.y, responsiveZoom, z.color, fromEl, z.hash);
    },
    [webPullTo]
  );

  // Dynamic bounding-box overview zoom — fits 100% of every cluster cleanly inside any screen!
  const fitToBoard = useCallback(() => {
    const b = layout.bounds;
    const minX = b.minX - 60;
    const maxX = b.maxX + 60;
    const minY = b.minY - 60;
    const maxY = b.maxY + 60;
    const padTop = 76;
    const padBottom = 86;
    const padSide = 48;
    const availW = Math.max(240, window.innerWidth - padSide * 2);
    const availH = Math.max(240, window.innerHeight - padTop - padBottom);
    const bw = Math.max(1000, maxX - minX);
    const bh = Math.max(800, maxY - minY);
    const fitZoom = Math.max(0.09, Math.min(0.65, Math.min(availW / bw, availH / bh)));
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2 + ((padTop - padBottom) / (2 * fitZoom)) * -0.25;

    const c = cam.current;
    c.tx = cx;
    c.ty = cy;
    c.tz = fitZoom;
    c.springActive = true;
    ensureLoop();
  }, [layout.bounds, ensureLoop]);

  const projectsRef = useRef<any[]>(PROJECTS);
  useEffect(() => {
    projectsRef.current = liveData.projects || PROJECTS;
  }, [liveData.projects]);

  useEffect(() => {
    if (!hasMountedCameraRef.current) {
      hasMountedCameraRef.current = true;
      fitHeroCamera();
    }
    applyTransform();
    cullVideos();

    const navigateToHash = (rawHash: string) => {
      const hash = rawHash.replace("#", "").toLowerCase();
      if (!hash) return;
      const zoneEntry = (Object.entries(ZONES) as [BoardZoneKey, (typeof ZONES)[BoardZoneKey]][]).find(
        ([k, v]) => k === hash || v.hash === hash
      );
      if (zoneEntry) {
        webPullZone(zoneEntry[0]);
      } else {
        const proj = projectsRef.current.find((p: any) => p.id === hash);
        if (proj) {
          webPullTo(proj.x + proj.w / 2, proj.y + proj.h / 2, window.innerWidth < 768 ? 0.64 : 1.0, proj.markerColor);
        }
      }
    };

    if (window.location.hash) {
      setTimeout(() => navigateToHash(window.location.hash), 220);
    }

    const onHashChange = () => navigateToHash(window.location.hash);
    const onResize = () => {
      if (window.innerWidth >= 560 && window.innerHeight <= 540 && window.innerWidth > window.innerHeight) {
        fitHeroCamera();
      }
      applyTransform();
    };
    const resetDrag = () => {
      cam.current.dragging = false;
      cam.current.spaceDown = false;
      cam.current.pinchDist = 0;
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") cam.current.spaceDown = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") cam.current.spaceDown = false;
    };

    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", resetDrag);
    window.addEventListener("pointerup", resetDrag);
    window.addEventListener("pointercancel", resetDrag);

    return () => {
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", resetDrag);
      window.removeEventListener("pointerup", resetDrag);
      window.removeEventListener("pointercancel", resetDrag);
      if (cam.current.rafId) {
        cancelAnimationFrame(cam.current.rafId);
        cam.current.rafId = 0;
      }
    };
  }, [applyTransform, cullVideos, fitHeroCamera, webPullTo, webPullZone]);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (selectedProject || selectedEntry || noteProject || coffeeOpen) return;
      e.preventDefault();
      const c = cam.current;
      c.springActive = false;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const wx = (e.clientX - vw / 2) / c.tz + c.tx;
      const wy = (e.clientY - vh / 2) / c.tz + c.ty;
      const factor = e.deltaY > 0 ? 0.9 : 1.11;
      const nz = Math.max(0.11, Math.min(1.55, c.tz * factor));
      c.tz = nz;
      c.tx = wx - (e.clientX - vw / 2) / nz;
      c.ty = wy - (e.clientY - vh / 2) / nz;
      ensureLoop();
    };
    el.addEventListener("wheel", onWheel, { passive: false });

  return () => el.removeEventListener("wheel", onWheel);
  }, [selectedProject, selectedEntry, noteProject, coffeeOpen, ensureLoop]);

  const onPointerDown = (e: React.PointerEvent) => {
    const t = e.target as HTMLElement;
    if (!cam.current.spaceDown && t.closest("[data-clickable='true'], a, button, input, textarea")) {
      return;
    }
    const c = cam.current;
    c.springActive = false;
    c.dragging = true;
    c.moved = false;
    c.vx = 0;
    c.vy = 0;
    c.lastX = e.clientX;
    c.lastY = e.clientY;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    ensureLoop();
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const c = cam.current;
    if (!c.dragging) return;
    const dx = e.clientX - c.lastX;
    const dy = e.clientY - c.lastY;
    // Higher drag threshold (10px) so trackpad/touch micro-jitter never swallows blog or project clicks!
    if (Math.hypot(dx, dy) > 10) c.moved = true;
    c.lastX = e.clientX;
    c.lastY = e.clientY;
    c.tx -= dx / c.zoom;
    c.ty -= dy / c.zoom;
    c.vx = (-dx / c.zoom) * 0.55;
    c.vy = (-dy / c.zoom) * 0.55;
    ensureLoop();
  };

  const onPointerUp = () => {
    cam.current.dragging = false;
    window.setTimeout(() => {
      cam.current.moved = false;
    }, 60);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length !== 2) return;
    const [a, b] = [e.touches[0], e.touches[1]];
    const dist = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const c = cam.current;
    if (c.pinchDist > 0) {
      c.springActive = false;
      const ratio = dist / c.pinchDist;
      c.tz = Math.max(0.11, Math.min(1.5, c.tz * ratio));
      ensureLoop();
    }
    c.pinchDist = dist;
  };
  const onTouchEnd = () => {
    cam.current.pinchDist = 0;
  };

  if (isNarrowPortrait && forceCanvas) {
    return (
      <div className="fixed inset-0 infinite-viewport-grid flex items-center justify-center p-6 text-center text-[var(--ink)]">
        <div className="max-w-xs bg-[var(--paper)] border-2 border-[var(--ink)] p-6 shadow-[6px_6px_0_var(--shadow)] space-y-4">
          <div className="font-marker text-3xl leading-tight">turn your phone sideways for the full whiteboard</div>
          <p className="font-mono text-[10.5px] opacity-65">or switch back to the clean portrait notebook view.</p>
          <button
            type="button"
            onClick={() => setForceCanvas(false)}
            className="px-4 py-2 bg-[var(--ink)] text-[var(--bg-board)] font-mono text-xs font-bold"
          >
            ← back to mobile view
          </button>
        </div>
      </div>
    );
  }

  if (isNarrowPortrait || (isLandscapePhone && forceList)) {
    return (
      <MobileBoard
        data={liveData}
        darkMode={darkMode}
        onToggleTheme={toggleTheme}
        onOpenCanvasMap={() => {
          setForceList(false);
          setForceCanvas(true);
        }}
        guestNotes={guestNotes}
        onPinnedPublic={(notes) => setGuestNotes(notes)}
        onRespectGraveyard={async (id) => {
          try {
            const res = await fetch("/api/graveyard/respects", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ id }),
            });
            const json = await res.json();
            if (res.ok && Array.isArray(json.graveyard)) {
              setLiveData((prev: any) => ({ ...prev, graveyard: json.graveyard }));
            }
          } catch {}
        }}
      />
    );
  }

  return (
    <>
      {/* Frame-0 CSS-gated Portrait Mobile shell (zero Slow-4G desktop flash!) */}
      <div className="kavi-mobile-shell">
        <MobileBoard
          data={liveData}
          darkMode={darkMode}
          onToggleTheme={toggleTheme}
          onOpenCanvasMap={() => {
            setForceList(false);
            setForceCanvas(true);
          }}
          guestNotes={guestNotes}
          onPinnedPublic={(notes) => setGuestNotes(notes)}
          onRespectGraveyard={async (id) => {
            try {
              const res = await fetch("/api/graveyard/respects", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
              });
              const json = await res.json();
              if (res.ok && Array.isArray(json.graveyard)) {
                setLiveData((prev: any) => ({ ...prev, graveyard: json.graveyard }));
              }
            } catch {}
          }}
        />
      </div>

      <div ref={shakeRef} className="kavi-desktop-shell fixed inset-0 overflow-hidden bg-[var(--bg-board)] text-[var(--ink)] no-select">
      <style jsx>{`
        @keyframes recBlink {
          0%, 49% { opacity: 1; }
          50%, 100% { opacity: 0.2; }
        }
        .rec-dot {
          animation: recBlink 1.1s steps(1) infinite;
        }
      `}</style>

      {/* Subtle top-left watermark + landscape phone quick return pill */}
      <div className="fixed top-3 left-3 sm:left-4 z-30 flex items-center gap-2">
        <div className="pointer-events-none font-marker text-xl sm:text-2xl text-[var(--ink)] bg-[var(--bg-board)]/85 backdrop-blur-[2px] px-2 py-0.5 rounded-sm leading-none">
          kavi.live
        </div>
        {isLandscapePhone && (
          <button
            type="button"
            data-clickable="true"
            onClick={() => setForceList(true)}
            style={{
              backgroundColor: darkMode ? "#1f2229" : "#fffef9",
              color: darkMode ? "#f2efe9" : "#141413",
              borderColor: darkMode ? "rgba(242,239,233,0.42)" : "rgba(20,20,19,0.45)",
            }}
            className="px-2 py-0.5 border font-mono text-[9.5px] shadow-sm whitespace-nowrap"
          >
            ← list
          </button>
        )}
      </div>
      <div className="fixed top-3 right-5 z-30 flex items-center gap-2 box-border">
        <span className="font-mono text-[10px] text-[var(--ink-muted)] pointer-events-none hidden md:block">
          drag · scroll to zoom
        </span>
        <button
          type="button"
          data-clickable="true"
          suppressHydrationWarning
          onClick={() => {
            if (zoomedOut) {
              webPullZone("center");
            } else {
              fitToBoard();
            }
          }}
          style={{
            backgroundColor: darkMode ? "#1f2229" : "#fffef9",
            color: darkMode ? "#f2efe9" : "#141413",
            borderColor: darkMode ? "rgba(242,239,233,0.42)" : "rgba(20,20,19,0.45)",
          }}
          className="px-3 py-1 border font-mono text-[9.5px] shrink-0 whitespace-nowrap shadow-sm hover:opacity-90 box-border"
        >
          {zoomedOut ? "reset 100%" : "full map"}
        </button>
      </div>

      <div
        ref={viewportRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        className="fixed inset-0 cursor-grab active:cursor-grabbing touch-none infinite-viewport-grid"
      >
        <div
          ref={boardRef}
          className="absolute top-0 left-0 will-change-transform origin-top-left"
          style={{ width: BOARD.width, height: BOARD.height }}
        >
          <div className="rough-power-pulse">
            <RoughBoardScribbles
              width={BOARD.width}
              height={BOARD.height}
              arrows={arrows}
              hoveredNodeId={hoveredNodeId}
              darkMode={darkMode}
            />
          </div>

          {/* ── Constructed Chaos Ambient Artifacts & Easter Eggs ── */}
          <div className="absolute pointer-events-none" style={{ left: 2680, top: 2040 }}>
            <CoffeeRingStain />
          </div>
          <div className="absolute pointer-events-none" style={{ left: 3920, top: 2880 }}>
            <CoffeeRingStain />
          </div>
          <div className="absolute pointer-events-none" style={{ left: 760, top: 1850 }}>
            <CornerSpiderWeb />
          </div>
          <div className="absolute font-marker text-xl text-[var(--ink)] opacity-35 line-through -rotate-6 pointer-events-none" style={{ left: 2020, top: 1580 }}>
            rewrite in rust
          </div>
          <div className="absolute font-marker text-xl text-[var(--ink)] opacity-35 line-through rotate-3 pointer-events-none" style={{ left: 3680, top: 2820 }}>
            dark mode? nah
          </div>
          <div className="absolute font-marker text-2xl text-[var(--ink)] opacity-25 line-through -rotate-3 pointer-events-none" style={{ left: 2880, top: 2690 }}>
            just a portfolio
          </div>
          {/* Quiet ambient transition breadcrumbs (visible & editable from /admin → Settings & Byte) */}
          {(liveData.siteSettings?.breadcrumbs || [
            { text: "this way for shipped code →", x: 3960, y: 2150, rotate: 1 },
            { text: "← roles, receipts & lessons", x: 2240, y: 2330, rotate: -1 },
            { text: "stories, essays & vlogs ↑", x: 2990, y: 1580, rotate: 1 },
            { text: "lessons buried down here ↘", x: 4580, y: 3060, rotate: 2 },
            { text: "drop a note or vote ↓", x: 3015, y: 3310, rotate: -2 },
            { text: "camera roll & vinyl ↖", x: 1740, y: 1360, rotate: -3 },
          ]).map((b: any, i: number) => (
            <div
              key={`${b.text}-${i}`}
              className="absolute font-marker text-2xl text-[var(--ink)] opacity-[0.42] dark:opacity-[0.38] pointer-events-none"
              style={{ left: b.x, top: b.y, transform: `rotate(${b.rotate || 0}deg)` }}
            >
              {b.text}
            </div>
          ))}
          <ScurryingBug x={3655} y={2615} />
          <ConfessionSticky x={2555} y={2160} />

          {/* 4-Corner Studio Props, Open-Void Micro-Artifacts, Orbits & Live Presence */}
          <StudioAtmosphere
            darkMode={darkMode}
            activeZone={activeTray}
            graveyardOrigin={layout.graveyardOrigin}
            graveyardSize={layout.graveyardSize}
          />

          {/* Wide directional desk-lamp light pool centered directly on the hanging lightbulb */}
          <div
            aria-hidden="true"
            className="bulb-desk-pool absolute rounded-full"
            style={{ left: 3594 - 380, top: 2245 - 320, width: 760, height: 640 }}
          />

          {/* ──────────────────────────────────────────
              HOME CLUSTER — Asymmetric + Drafting Baseline + Lamp Pool
          ────────────────────────────────────────── */}
          <div
            className="absolute tape-hinge transition-transform duration-300"
            style={{ left: 2820, top: 2145, transform: "rotate(-4deg)" }}
          >
            <TapeStrip rotate={-11} width={78} className="absolute -top-4 left-6 z-20" />
            <TapeStrip rotate={14} width={64} className="absolute -bottom-2 -right-3 z-20" />
            <div className="relative w-56 h-56 p-2 bg-[var(--bg-board)]">
              <RoughBox width={224} height={224} seed={11} stroke={darkMode ? "#f2efe9" : "#141413"} strokeWidth={2.5} className="absolute inset-0 z-10" />
              <img
                src={liveData.profile.avatarSrc || "/media/kavya-sketch.jpg"}
                alt="Kavya Goel portrait"
                fetchPriority="high"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          <div
            className="absolute w-[395px] p-5 board-paper bg-[#fffef9]"
            style={{ left: 3175, top: 2305, transform: "rotate(1.8deg)" }}
          >
            <TapeStrip rotate={-6} width={68} className="absolute -top-3 left-10 z-20" />
            <RoughBox width={395} height={196} seed={22} stroke={darkMode ? "#f2efe9" : "#141413"} strokeWidth={2} className="absolute inset-0" />
            <p className="relative z-10 font-marker text-4xl leading-[1.12] text-[var(--ink)]">
              {liveData.profile.introNote}
            </p>
          </div>

          {/* Subtle editable availability/status tag */}
          {liveData.profile.statusTag && (
            <div
              className="absolute z-30 px-3 py-1 border-[1.6px] font-mono text-[10px] font-bold shadow-[2px_2px_0_rgba(20,20,19,0.28)] -rotate-1 inline-flex items-center gap-1.5 whitespace-nowrap"
              style={{
                left: 3195,
                top: 2258,
                backgroundColor: darkMode ? "#14532d" : "#dcfce7",
                color: darkMode ? "#bbf7d0" : "#14532d",
                borderColor: darkMode ? "#4ade80" : "#16a34a",
              }}
            >
              <span className="power-status-led w-2 h-2 rounded-full bg-[#22c55e] animate-pulse shrink-0" />
              {liveData.profile.statusTag}
            </div>
          )}

          {/* Interactive Pull-Chain Lightbulb — Flips Whiteboard ↔ Chalkboard! */}
          <div className="absolute z-30" style={{ left: 3566, top: 2205 }}>
            <LightbulbDoodle darkMode={darkMode} onToggle={toggleTheme} />
          </div>

          {/* Interactive Slow-Drip Iced Coffee Doodle */}
          <div className="absolute z-30" style={{ left: 2745, top: 2375 }}>
            <InteractiveCoffee
              externalOpen={coffeeOpen}
              onExternalClose={() => setCoffeeOpen(false)}
              calUrl={liveData.siteSettings?.calUrl}
              timeSlots={liveData.siteSettings?.timeSlots}
              venueLabel={liveData.siteSettings?.coffeeVenue}
            />
          </div>

          {/* Intentional hand-drawn pencil baseline aligning quick actions cleanly */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{
              left: 2885,
              top: 2566,
              width: 745,
              borderTop: darkMode
                ? "1px dashed rgba(242,239,233,0.18)"
                : "1px dashed rgba(20,20,19,0.2)",
              transform: "rotate(-0.4deg)",
            }}
          />

          <button
            type="button"
            data-clickable="true"
            onClick={(e) => webPullZone("sponsors", e.currentTarget)}
            className="absolute font-mono text-[9.5px] opacity-65 hover:opacity-100 underline underline-offset-4 transition-opacity whitespace-nowrap"
            style={{
              left: 3548,
              top: 2576,
              color: darkMode ? "#fde68a" : "#92400e",
            }}
          >
            fuel this →
          </button>

          {/* Aligned quick-action scraps on the drafting baseline */}
          <a
            data-clickable="true"
            href={liveData.profile.github || PROFILE.github}
            target="_blank"
            rel="noreferrer"
            className="draft-btn absolute px-3.5 py-2 bg-white text-[#141413] font-marker text-2xl hover:scale-105 transition-transform inline-flex items-center gap-1.5"
            style={{ left: 2890, top: 2536, transform: "rotate(-0.8deg)" }}
          >
            <RoughBox width={118} height={44} seed={31} stroke={darkMode ? "rgba(242,239,233,0.5)" : "#141413"} strokeWidth={1.8} className="absolute inset-0" />
            <Github className="w-4 h-4 relative z-10" />
            <span className="relative z-10">github</span>
          </a>

          <a
            data-clickable="true"
            href={liveData.profile.resumeUrl || PROFILE.resumeUrl}
            target="_blank"
            rel="noreferrer"
            className="draft-btn absolute px-3.5 py-2 bg-[#fef9c3] text-[#141413] font-marker text-2xl hover:scale-105 transition-transform inline-flex items-center gap-1.5"
            style={{ left: 3024, top: 2534, transform: "rotate(0.7deg)" }}
          >
            <RoughBox width={98} height={44} seed={32} stroke={darkMode ? "rgba(250,204,21,0.62)" : "#141413"} strokeWidth={1.7} className="absolute inset-0" />
            <FileText className="w-4 h-4 relative z-10" />
            <span className="relative z-10">cv ↗</span>
          </a>

          <a
            data-clickable="true"
            href={liveData.profile.linkedin || PROFILE.linkedin}
            target="_blank"
            rel="noreferrer"
            className="draft-btn absolute px-3.5 py-2 bg-white font-marker text-2xl text-[#2563eb] hover:scale-105 transition-transform inline-flex items-center gap-1.5"
            style={{ left: 3138, top: 2536, transform: "rotate(-0.5deg)" }}
          >
            <RoughBox width={124} height={44} seed={33} stroke={darkMode ? "rgba(96,165,250,0.65)" : "#2563eb"} strokeWidth={1.8} className="absolute inset-0" />
            <Linkedin className="w-4 h-4 relative z-10" />
            <span className="relative z-10">linkedin</span>
          </a>

          <button
            data-clickable="true"
            onClick={(e) => webPullZone("contact", e.currentTarget)}
            className="draft-btn absolute px-3.5 py-2 bg-white font-marker text-2xl text-[#dc2626] hover:scale-105 transition-transform inline-flex items-center gap-1.5"
            style={{ left: 3278, top: 2535, transform: "rotate(0.9deg)" }}
          >
            <RoughBox width={142} height={44} seed={34} stroke={darkMode ? "rgba(248,113,113,0.65)" : "#dc2626"} strokeWidth={1.9} className="absolute inset-0" />
            <Mail className="w-4 h-4 relative z-10" />
            <span className="relative z-10">sticky note</span>
          </button>

          {liveData.profile?.email && (
            <button
              type="button"
              data-clickable="true"
              onClick={() => {
                navigator.clipboard?.writeText(liveData.profile.email).catch(() => {});
                setEmailCopied(true);
                window.setTimeout(() => setEmailCopied(false), 1800);
              }}
              className="draft-btn absolute px-2.5 py-1.5 border border-dashed font-mono text-[9.5px] font-bold hover:opacity-100 opacity-85 transition"
              style={{
                left: 3436,
                top: 2544,
                backgroundColor: emailCopied ? "#dcfce7" : "var(--paper)",
                color: emailCopied ? "#14532d" : "var(--ink)",
                borderColor: emailCopied ? "#16a34a" : "var(--ink)",
              }}
              title={`Copy ${liveData.profile.email}`}
            >
              {emailCopied ? "copied ✓" : "copy email"}
            </button>
          )}

          {/* ──────────────────────────────────────────
              THE DRY-ERASE GITHUB MARKER TALLY WALL
              (pulled cleanly clear of Drift-Chat!)
          ────────────────────────────────────────── */}
          <div className="absolute z-20" style={{ left: 3945, top: 2860 }}>
            <MarkerTallyGraph
              username={liveData.siteSettings?.githubUsername}
              peakLabel={liveData.siteSettings?.githubPeakLabel}
              blankTooltip={liveData.siteSettings?.githubBlankTooltip}
            />
          </div>

          {/* ──────────────────────────────────────────
              WEST — EXPERIENCE SCRAPBOARD + LINKEDIN JOURNEY TRAIL
          ────────────────────────────────────────── */}
          <div className="absolute pointer-events-none" style={{ left: 1840, top: 1815 }}>
            <ServerRackDoodle />
          </div>
          <div className="absolute font-marker text-2xl text-[#16a34a] -rotate-2 pointer-events-none" style={{ left: 815, top: 1812 }}>
            places &amp; things shipped ⤵
          </div>

          {(layout.experience as any[]).map((s: any, idx: number) => {
            const active = activeExpId === s.id;

  return (
              <button
                key={s.id}
                data-clickable="true"
                onClick={() => setActiveExpId(s.id)}
                onMouseEnter={() => setHoveredNodeId(s.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                className="absolute text-left p-4 transition-transform hover:scale-105 hover:z-20 sticky-ink"
                style={{
                  left: s.x,
                  top: s.y,
                  width: s.w,
                  height: s.h,
                  transform: `rotate(${s.rotate}deg)`,
                }}
              >
                {idx % 2 === 0 ? (
                  <TapeStrip rotate={s.rotate * -2.2} width={52} className="absolute -top-3 left-5 z-20" />
                ) : (
                  <PaperClip rotate={-10} className="absolute -top-4 left-5 z-20" />
                )}
                <RoughBox
                  width={s.w}
                  height={s.h}
                  seed={s.seed}
                  stroke={s.border}
                  fill={active ? "#fef08a" : s.color}
                  strokeWidth={active ? 2.6 : 1.9}
                  strokeLineDash={s.id === "next-slot" ? [6, 6] : undefined}
                  className="absolute inset-0"
                />
                <div className="relative z-10 flex flex-col justify-between h-full">
                  <div className="flex items-center justify-between gap-2 pl-2">
                    <span className="font-mono text-[9px] uppercase tracking-wider text-[#141413]/55 truncate">
                      {s.when}
                    </span>
                    {s.url && (
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="font-mono text-[8.5px] font-bold px-1.5 py-0.5 mr-2 bg-white/95 border border-[#141413]/50 text-[#2563eb] hover:bg-[#141413] hover:text-white shrink-0"
                      >
                        link ↗
                      </a>
                    )}
                  </div>
                  <div className="font-marker text-2xl leading-tight text-[#141413]">
                    {s.label}
                  </div>
                  <div className="font-mono text-[10px] text-[#141413]/65 truncate">
                    {s.note}
                  </div>
                </div>
              </button>
            );
          })}
          {/* Full rich multi-line NOTE sticky tethered to active Experience card */}
          <div className="absolute w-[335px] z-20 pointer-events-none" style={{ left: 1855, top: 1945 }}>
            <StickyCurl
              title="selected role · details"
              text={
                (liveData.experience || []).find((x: any) => x.id === activeExpId)?.detail ||
                liveData.experience?.[0]?.detail ||
                "Click any card to read engineering impact & scope."
              }
              color="#fef9c3"
              rotate={1.6}
            />
          </div>

          {/* 3 Organic LinkedIn Posts pinned beside their exact matching Experience roles */}
          {Array.isArray(liveData.linkedinJourney) && liveData.linkedinJourney.length > 0 && (
            <>
              {(liveData.linkedinJourney as any[]).map((post: any, idx: number) => {
                const pos = liCoords[post.id] || { x: 820 + idx * 320, y: 2748, linkedTo: "double-main", color: "#0a66c2" };
                const px = post.x ?? pos.x;
                const py = post.y ?? pos.y;
                return (
                  <a
                    key={post.id}
                    data-clickable="true"
                    href={post.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onMouseEnter={() => setHoveredNodeId(post.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    onClick={(e) => {
                      if (cam.current.moved) e.preventDefault();
                    }}
                    className="absolute w-[285px] board-paper studio-dim bg-white border-2 border-[#0a66c2] p-3 shadow-[5px_5px_0_rgba(10,102,194,0.25)] hover:scale-[1.04] hover:z-30 transition-transform flex flex-col gap-2"
                    style={{
                      left: px,
                      top: py,
                      transform: `rotate(${post.rotate || 0}deg)`,
                    }}
                  >
                    <TapeStrip rotate={idx % 2 === 0 ? -6 : 5} width={48} className="absolute -top-3 left-1/2 -translate-x-1/2 z-20" />
                    <div className="flex items-center justify-between font-mono text-[8.5px]">
                      <span className="px-1.5 py-0.5 bg-[#0a66c2] text-white font-bold">LINKEDIN</span>
                      <span className="board-muted-text text-[#141413]/55">{post.date}</span>
                    </div>
                    {post.image ? (
                      <div className="h-[100px] w-full overflow-hidden border border-[#141413]/20 bg-[#f4f4f0]">
                        <img src={post.image} alt={post.headline} loading="lazy" className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="h-[96px] w-full border border-[#0a66c2]/30 bg-[#eff6ff] p-2.5 flex items-center justify-center">
                        <p className="font-marker text-xl leading-snug text-[#0a66c2] text-center">
                          &ldquo;{post.headline}&rdquo;
                        </p>
                      </div>
                    )}
                    <div className="font-marker text-xl leading-tight">
                      {post.headline}
                    </div>
                    <p className="font-sans text-[10.5px] leading-snug opacity-75 line-clamp-2">
                      {post.takeaway}
                    </p>
                    <div className="font-mono text-[8.5px] text-[#0a66c2] font-bold flex justify-between pt-0.5 border-t border-dashed border-[#141413]/20">
                      <span className="truncate">{post.shortUrl}</span>
                      <span>open ↗</span>
                    </div>
                  </a>
                );
              })}
            </>
          )}

          {/* ──────────────────────────────────────────
              EAST — SCATTERED TOP 5 PROJECTS (real screenshots + clear Title Tape!)
          ────────────────────────────────────────── */}
          <div className="absolute font-marker text-2xl text-[#dc2626]/80 rotate-1 pointer-events-none" style={{ left: 4415, top: 1190 }}>
            click any frame to open live ↘
          </div>

          {(layout.projects as any[]).map((p: any) => (
            <div
              key={p.id}
              onMouseEnter={() => {
                setHoveredNodeId(p.id);
                warmProjectUrl(p.url);
              }}
              onFocus={() => warmProjectUrl(p.url)}
              onMouseLeave={() => setHoveredNodeId(null)}
              className="absolute group power-project-glow"
              style={{
                left: p.x,
                top: p.y,
                width: p.w,
                height: p.h,
                transform: `rotate(${p.rotate}deg)`,
                ["--proj-glow" as string]:
                  p.id === "wakeup"
                    ? "rgba(16, 185, 129, 0.34)"
                    : p.id === "dakhbar"
                      ? "rgba(245, 158, 11, 0.34)"
                      : p.id === "syncspace"
                        ? "rgba(59, 130, 246, 0.34)"
                        : "rgba(249, 115, 22, 0.34)",
              }}
            >
              {Array.isArray(p.stack) && p.stack.length > 0 && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none hidden md:flex items-center gap-1 px-2 py-0.5 border border-[#141413]/70 font-mono text-[8px] font-bold bg-[#fef9c3] text-[#141413] shadow-sm absolute top-0 right-10 z-0 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:-translate-y-7 transition-all duration-300"
                  style={{ transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)" }}
                >
                  {p.stack.slice(0, 2).join(" · ")}
                </div>
              )}
              <BinderClip rotate={p.rotate * -1.2} className="absolute -top-4 left-1/2 -translate-x-1/2 z-20" />
              <PushPin color={p.markerColor} className="absolute -top-5 -right-2 z-20" />

              <button
                data-clickable="true"
                onMouseEnter={() => setHoveredNodeId(p.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (cam.current.moved) return;
                  webPullTo(p.x + p.w / 2, p.y + p.h / 2, 0.92, p.markerColor, e.currentTarget, p.id);
                  window.setTimeout(() => setSelectedProject(p), 340);
                }}
                className="relative w-full h-full block transition-transform duration-200 group-hover:scale-[1.03]"
              >
                <ProjectVideoSlot project={p} />
                <span className="absolute top-3 left-3 z-20 px-2 py-0.5 font-mono text-[8.5px] font-bold bg-[#141413]/88 text-white border border-white/25 uppercase">
                  {p.status}
                </span>
                {(p.metricBadge || p.metric) && (
                  <span className="absolute bottom-2.5 right-32 z-20 px-2 py-0.5 font-mono text-[8.5px] font-bold bg-[#fffef9]/95 text-[#141413] border border-[#141413] shadow-sm">
                    {p.metricBadge || p.metric}
                  </span>
                )}
                <RoughBox
                  width={p.w}
                  height={p.h}
                  seed={p.seed}
                  stroke={p.markerColor}
                  strokeWidth={2.6}
                  className="absolute inset-0 z-10 pointer-events-none"
                />
              </button>

              {/* Bold Hand-Lettered Title Tape sticking off top-left corner */}
              <div
                className="absolute -top-5 -left-3 z-30 px-2.5 py-0.5 bg-[#fffef9] border-2 border-[#141413] font-marker text-xl leading-none shadow-[3px_3px_0_#141413] -rotate-2 pointer-events-none"
                style={{ color: p.markerColor }}
              >
                {p.tapeLabel || p.title.toUpperCase()}
              </div>

              {/* Integrated folded-blueprint Lab Note pull-tab at bottom-right of frame */}
              <button
                data-clickable="true"
                title="Open Architecture Blueprint & Audio Recite"
                onClick={(e) => {
                  e.stopPropagation();
                  setNoteProject(p);
                }}
                className="absolute -bottom-3 right-2.5 z-30 px-2.5 py-1 bg-[#fef08a] text-[#141413] border-2 border-[#141413] font-mono text-[9px] font-bold shadow-[2px_3px_0_#141413] hover:bg-[#fde047] hover:-translate-y-0.5 inline-flex items-center gap-1 transition"
              >
                <Headphones className="w-3 h-3" /> arch + audio
              </button>

              {p.id === "wakeup" && (
                <>
                  <div className="w-[144px] absolute -top-12 -right-8 z-20 pointer-events-none">
                    <StickyCurl text="my daily driver" color="#fef08a" rotate={5} />
                  </div>
                  <a
                    data-clickable="true"
                    href="https://wakeup.kavi.live"
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="absolute -bottom-[88px] left-0 z-30 px-3 py-1.5 bg-[#fef08a] border-2 border-[#16a34a] text-[#141413] font-mono text-[10.5px] sm:text-[11px] font-bold shadow-[3px_3px_0_#141413] hover:bg-[#bbf7d0] whitespace-nowrap transition"
                  >
                    WAITLIST OPEN — REGISTER AT wakeup.kavi.live ↗
                  </a>
                </>
              )}

              {p.id === "dakhbar" && (
                <div
                  className="absolute -top-5 right-6 z-30 px-2.5 py-0.5 bg-[#fde047] text-[#141413] border-2 border-[#141413] font-mono text-[8.5px] font-black tracking-wide whitespace-nowrap shadow-[2px_2px_0_#141413] rotate-1 pointer-events-none"
                >
                  🚧 UNDER CONSTRUCTION · v2
                </div>
              )}

              <div className="mt-4 flex items-center justify-start gap-2">
                <span
                  className="font-marker text-2xl leading-none whitespace-nowrap pointer-events-none"
                  style={{ color: p.markerColor }}
                >
                  {p.scribbleNote}
                </span>
              </div>
            </div>
          ))}

          {/* Tethered v1 → v2 sticky tucked cleanly under Dakhbar */}
          <div className="absolute w-[205px] z-20 pointer-events-none" style={{ left: 5300, top: 1790 }}>
            <StickyCurl
              title="v1 → v2"
              text="TheDailyDev v1 (500+u) evolved into Dakhbar v2 (pgvector + RRF) ↗"
              color="#ffedd5"
              rotate={2.8}
            />
          </div>

          {/* South-East: The Quiet Memorial & Post-Mortem Garden (Auto-Expanding!) */}
          <ProjectGraveyard
            items={liveData.graveyard || []}
            originX={layout.graveyardOrigin.x}
            originY={layout.graveyardOrigin.y}
            onHoverNode={setHoveredNodeId}
            onJumpProject={(projectId) => {
              const proj = projectsRef.current.find((p: any) => p.id === projectId);
              if (proj) {
                webPullTo(proj.x + proj.w / 2, proj.y + proj.h / 2, 0.9, proj.markerColor, undefined, proj.id);
              }
            }}
            onRespect={async (id) => {
              try {
                const res = await fetch("/api/graveyard/respects", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ id }),
                });
                const json = await res.json();
                if (res.ok && Array.isArray(json.graveyard)) {
                  setLiveData((prev: any) => ({ ...prev, graveyard: json.graveyard }));
                }
              } catch {}
            }}
          />

          {/* ──────────────────────────────────────────
              NORTH — DIRECTOR'S CORKBOARD (Blogs + Vlogs unified!)
              Non-destructive filter: all · read · watch (dims opposite to 20%)
          ────────────────────────────────────────── */}
          {(() => {
            const es = (layout.entries as any[]) || [];
            const minX = es.length ? Math.min(...es.map((e) => Number(e.x) || 2210)) : 2210;
            const minY = es.length ? Math.min(...es.map((e) => Number(e.y) || 620)) : 620;
            // Find the highest card within the left-most band so the filter chip never touches its tilted corner or paperclip
            const leftBand = es.filter((e) => (Number(e.x) || 0) < minX + 420);
            const bandMinY = leftBand.length
              ? Math.min(...leftBand.map((e) => Number(e.y) || minY))
              : minY;
            return (
              <div
                data-clickable="true"
                className="absolute z-30 flex items-center gap-1 border px-2 py-1 shadow-[3px_3px_0_var(--shadow)] -rotate-1"
                style={{
                  left: minX,
                  top: Math.max(80, Math.min(minY, bandMinY) - 72),
                  backgroundColor: "var(--paper)",
                  borderColor: "var(--ink)",
                  color: "var(--ink)",
                }}
              >
                <TapeStrip rotate={-5} width={44} className="absolute -top-2.5 left-1/2 -translate-x-1/2" />
                {(["all", "read", "watch"] as const).map((f) => {
                  const active = storyFilter === f;
                  return (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setStoryFilter(f)}
                      style={{
                        backgroundColor: active ? "var(--ink)" : "transparent",
                        color: active ? "var(--bg-board)" : "var(--ink)",
                      }}
                      className="px-2 py-0.5 font-mono text-[10px] font-bold transition hover:opacity-80"
                    >
                      {f}
                    </button>
                  );
                })}
              </div>
            );
          })()}

          {(layout.entries as any[]).map((en: any) => {
            const dimmed =
              (storyFilter === "read" && en.kind === "VLOG") ||
              (storyFilter === "watch" && en.kind === "BLOG");
            const ytMatch =
              en.youtubeId ||
              String(en.videoSrc || "").match(
                /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/i
              )?.[1];
            const isPlayingHere = en.kind === "VLOG" && Boolean(ytMatch) && playingVlogId === en.id;

            return (
              <div
                key={en.id}
                role="button"
                tabIndex={0}
                data-clickable="true"
                onMouseEnter={() => setHoveredNodeId(en.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isPlayingHere) return;
                  if (en.kind === "VLOG" && ytMatch) {
                    setPlayingVlogId(en.id);
                  } else {
                    setSelectedEntry(en);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (en.kind === "VLOG" && ytMatch) setPlayingVlogId(en.id);
                    else setSelectedEntry(en);
                  }
                }}
                className={`absolute text-left flex flex-col justify-between transition-all duration-300 ${
                  isPlayingHere ? "z-50" : "hover:scale-[1.04] hover:z-20"
                } overflow-hidden cursor-pointer ${
                  en.kind === "VLOG" ? "bg-[#18181b] text-white" : "ruled-scrap p-5 pl-8"
                }`}
                style={{
                  left: en.x,
                  top: en.y,
                  width: en.w,
                  height: en.h,
                  opacity: dimmed ? 0.2 : 1,
                  transform: `rotate(${isPlayingHere ? 0 : en.rotate}deg)`,
                }}
              >
                {en.kind === "VLOG" ? (
                  <TapeStrip rotate={en.rotate * -2} width={56} className="absolute -top-3 left-1/2 -translate-x-1/2 z-20" />
                ) : (
                  <>
                    <PaperClip rotate={-12} className="absolute -top-4 left-4 z-20" />
                    {/* Punched spiral-notebook holes along left edge */}
                    <div className="pointer-events-none absolute left-2 top-4 bottom-4 flex flex-col justify-between">
                      {[0, 1, 2, 3, 4].map((h) => (
                        <span
                          key={h}
                          className="w-2.5 h-2.5 rounded-full border"
                          style={{
                            backgroundColor: darkMode ? "#14161b" : "#fcfcfa",
                            borderColor: darkMode ? "rgba(242,239,233,0.38)" : "rgba(20,20,19,0.4)",
                          }}
                        />
                      ))}
                    </div>
                  </>
                )}
                <RoughBox
                  width={en.w}
                  height={en.h}
                  seed={en.seed}
                  stroke={en.kind === "VLOG" ? "#dc2626" : "#ea580c"}
                  strokeWidth={2.2}
                  className="absolute inset-0 z-20 pointer-events-none"
                />
                {en.kind === "VLOG" ? (
                  isPlayingHere ? (
                    <div className="relative z-10 w-full h-full">
                      <InlineVlogPlayer
                        youtubeId={ytMatch}
                        title={en.title}
                        posterSrc={en.thumbnailSrc}
                        onStop={() => setPlayingVlogId(null)}
                      />
                    </div>
                  ) : (
                    <div className="relative z-10 h-full flex flex-col justify-between">
                      <div className="flex-1 bg-black flex items-center justify-center relative overflow-hidden">
                        {en.thumbnailSrc && (
                          <img
                            src={en.thumbnailSrc}
                            alt={en.title}
                            loading="lazy"
                            className="absolute inset-0 w-full h-full object-cover"
                          />
                        )}
                        <div className="absolute inset-0 bg-black/15" />
                        <span className="absolute top-1.5 right-1.5 z-10 font-mono text-[8px] px-1.5 py-0.5 rounded bg-[#dc2626] text-white font-bold inline-flex items-center gap-0.5 shadow">
                          ▶ YT
                        </span>
                        <div className="absolute bottom-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 text-[#dc2626] flex items-center justify-center shadow-lg transition-transform group-hover:scale-110">
                          <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                        </div>
                        <span className="absolute bottom-2.5 left-2.5 z-10 font-mono text-[8.5px] px-1.5 py-0.5 rounded bg-black/80 text-white/95">
                          {en.date}
                        </span>
                      </div>
                      <div className="px-3 py-2 bg-[#18181b] flex items-center justify-between gap-2">
                        <div className="font-marker text-lg leading-tight truncate text-white">{en.title}</div>
                        <span className="font-mono text-[8px] text-rose-400 uppercase shrink-0">
                          {en.readTime}
                        </span>
                      </div>
                    </div>
                  )
                ) : (
                  <>
                    <div className="relative z-10 space-y-1.5">
                      <div className="font-mono text-[10px] font-bold text-[#ea580c]">
                        ESSAY · {en.date}
                      </div>
                      <div className="font-marker text-2xl sm:text-3xl leading-tight text-[var(--ink)]">{en.title}</div>
                      <p className="font-mono text-[10px] text-[var(--ink)] opacity-70 line-clamp-2">{en.excerpt}</p>
                    </div>
                    <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-[#dc2626]">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="w-3 h-3" /> {en.initialLikes}
                      </span>
                      <span className="text-[var(--ink)] font-semibold">read →</span>
                    </div>
                  </>
                )}
              </div>
            );
          })}

          {/* Life Board Folders (taped photo stacks → click opens multi-image lightbox) */}
          {(layout.lifeFolders || []).map((folder: any) => (
            <button
              key={folder.id}
              type="button"
              data-clickable="true"
              onClick={(e) => {
                e.stopPropagation();
                setActiveFolder(folder);
              }}
              style={{
                left: folder.x,
                top: folder.y,
                transform: `rotate(${folder.rotate || -2}deg)`,
              }}
              className="absolute w-[252px] text-left group z-20 transition-transform hover:scale-105 hover:z-30"
            >
              {/* Folder tab */}
              <div
                className="w-24 h-5 rounded-t-md border-2 border-b-0 border-[#141413] px-2 flex items-center font-mono text-[8.5px] font-bold uppercase truncate"
                style={{ backgroundColor: folder.color || "#fde68a", color: "#141413" }}
              >
                {folder.tag || "FOLDER"}
              </div>
              <div
                className="relative p-2.5 border-2 border-[#141413] shadow-[6px_6px_0_rgba(20,20,19,0.22)] rounded-b-md rounded-tr-md"
                style={{ backgroundColor: folder.color || "#fef3c7" }}
              >
                <div className="h-[120px] bg-white border border-[#141413]/40 overflow-hidden p-0.5">
                  {(() => {
                    const imgs = (folder.images || []).slice(0, 4);
                    if (imgs.length === 0) {
                      return (
                        <div className="w-full h-full flex items-center justify-center font-mono text-[9px] text-[#141413]/45">
                          empty folder
                        </div>
                      );
                    }
                    if (imgs.length === 1) {
                      return <img src={imgs[0].src} alt={imgs[0].caption || folder.name} loading="lazy" className="w-full h-full object-cover" />;
                    }
                    if (imgs.length === 2) {
                      return (
                        <div className="w-full h-full grid grid-cols-2 gap-0.5">
                          {imgs.map((img: any) => (
                            <img key={img.id} src={img.src} alt={img.caption || folder.name} loading="lazy" className="w-full h-full object-cover" />
                          ))}
                        </div>
                      );
                    }
                    if (imgs.length === 3) {
                      return (
                        <div className="w-full h-full grid grid-cols-2 grid-rows-2 gap-0.5">
                          <img src={imgs[0].src} alt={imgs[0].caption || folder.name} loading="lazy" className="w-full h-full object-cover row-span-2" />
                          <img src={imgs[1].src} alt={imgs[1].caption || folder.name} loading="lazy" className="w-full h-full object-cover" />
                          <img src={imgs[2].src} alt={imgs[2].caption || folder.name} loading="lazy" className="w-full h-full object-cover" />
                        </div>
                      );
                    }
                    return (
                      <div className="w-full h-full grid grid-cols-2 grid-rows-2 gap-0.5">
                        {imgs.map((img: any) => (
                          <img key={img.id} src={img.src} alt={img.caption || folder.name} loading="lazy" className="w-full h-full object-cover" />
                        ))}
                      </div>
                    );
                  })()}
                </div>
                <div className="flex items-baseline justify-between gap-2 pt-2 text-[#141413]">
                  <span className="font-marker text-2xl leading-none truncate">{folder.name}</span>
                  <span className="font-mono text-[9px] opacity-65 shrink-0">
                    {(folder.images || []).length} photos
                  </span>
                </div>
              </div>
            </button>
          ))}

          {/* ──────────────────────────────────────────
              NORTH-WEST — LIFE BOARD POLAROIDS
          ────────────────────────────────────────── */}
          <div className="absolute font-marker text-2xl text-[#9333ea]/75 -rotate-3 pointer-events-none" style={{ left: 990, top: 725 }}>
            life lately &amp; sketches ↘
          </div>
          {(liveData.polaroids as any[]).map((snap: any) => (
            <div
              key={snap.id}
              className="absolute bg-white p-3 pb-10 flex flex-col justify-between transition-transform hover:scale-105 hover:z-30"
              style={{
                left: snap.x,
                top: snap.y,
                width: snap.w,
                height: snap.h,
                transform: `rotate(${snap.rotate}deg)`,
                boxShadow: "0 10px 24px -10px rgba(20,20,19,0.22)",
              }}
            >
              <TapeStrip rotate={snap.rotate * -2.2} width={58} className="absolute -top-3 left-1/2 -translate-x-1/2 z-20" />
              <RoughBox width={snap.w} height={snap.h} seed={snap.seed} stroke="#141413" strokeWidth={1.6} className="absolute inset-0 z-10 pointer-events-none" />
              <div
                className="flex-1 overflow-hidden border border-[#141413]/15 flex flex-col items-center justify-center p-3 text-center"
                style={{ backgroundColor: snap.tint }}
              >
                {snap.imageSrc ? (
                  <img src={snap.imageSrc} alt={snap.caption} className="w-full h-full object-cover object-top mix-blend-multiply dark-soften" />
                ) : (
                  <>
                    <Camera className="w-5 h-5 text-[#141413]/35 mb-1.5" />
                    <span className="font-mono text-[9px] text-[#141413]/50 uppercase tracking-wider">{snap.tag}</span>
                  </>
                )}
              </div>
              <div className="absolute bottom-2.5 left-3 right-3 font-marker text-xl leading-none text-center truncate text-[#141413]/85">
                {snap.caption}
              </div>
            </div>
          ))}

          {/* ──────────────────────────────────────────
              SOUTH-WEST — REAL SOCIALS (IG Reels ONLY + click-anywhere X & LinkedIn)
          ────────────────────────────────────────── */}
          <div className="absolute font-marker text-2xl text-[#2563eb] -rotate-2 pointer-events-none" style={{ left: 740, top: 3395 }}>
            @kkavikehnachahtehai (reels) · @goelsahhab · linkedin ↘
          </div>
          {(layout.socials as any[])
            .filter((s: any) => s.kind !== "YOUTUBE")
            .map((s: any) => (
              <RichSocialCard key={s.id} s={s} />
            ))}

          {/* ──────────────────────────────────────────
              THE ARMORY / WEAPONRY PEGBOARD (pushed cleanly below Experience/LinkedIn)
          ────────────────────────────────────────── */}
          <div className="absolute z-20" style={{ left: 1920, top: 3180 }}>
            <TechArmory
              autoItems={deriveArmoryFromStore({
                projects: liveData.projects,
                experience: liveData.experience,
                graveyard: liveData.graveyard,
              })}
              onJump={(link) => {
                if (link.targetType === "zone") {
                  webPullZone(link.targetId as BoardZoneKey);
                } else {
                  const proj = projectsRef.current.find((p: any) => p.id === link.targetId);
                  if (proj) {
                    webPullTo(proj.x + proj.w / 2, proj.y + proj.h / 2, 0.88, proj.markerColor, undefined, proj.id);
                  } else {
                    webPullZone("projects");
                  }
                }
              }}
            />
          </div>

          {/* ──────────────────────────────────────────
              DHH VINTAGE TURNTABLE (clear of PSST... PEEL ME & Experience!)
          ────────────────────────────────────────── */}
          <div className="absolute z-20" style={{ left: 2040, top: 2680 }}>
            <VintageTurntable tracks={liveData.tracks} />
          </div>

          {/* ──────────────────────────────────────────
              INTERACTIVE BOOKSHELF (3 full spines · justified takeaways)
          ────────────────────────────────────────── */}
          <div className="absolute z-20" style={{ left: 3940, top: 1140 }}>
            <InteractiveBookshelf books={liveData.bookshelf} />
          </div>

          {/* ──────────────────────────────────────────
              SOUTH-CENTER — LIVE COMMUNITY BOARD (spacious solo island!)
          ────────────────────────────────────────── */}
          <div className="absolute z-20" style={{ left: 2820, top: 3760 }}>
            <StickyGuestWall
              onLaunchPlane={() => setPlaneActive(true)}
              onPinnedPublic={(notes) => setGuestNotes(notes)}
              onOpenCoffee={() => setCoffeeOpen(true)}
              publicPinCount={guestNotes.length}
            />
          </div>

          {/* Inviting empty dashed pin slots beside Community Board */}
          <div
            className="absolute w-[180px] h-[140px] border-2 border-dashed border-[var(--ink-soft)] flex flex-col items-center justify-center p-3 text-center pointer-events-none"
            style={{ left: 3320, top: 3825, transform: "rotate(2.4deg)" }}
          >
            <span className="font-marker text-2xl text-[var(--ink-muted)] leading-tight">
              pin your note here
            </span>
            <span className="font-mono text-[8.5px] text-[var(--ink-muted)] mt-1">
              use the board ←
            </span>
          </div>
          <div
            className="absolute w-[165px] h-[118px] border-2 border-dashed border-[var(--ink-soft)] flex flex-col items-center justify-center p-3 text-center pointer-events-none"
            style={{ left: 3345, top: 4010, transform: "rotate(-3.1deg)" }}
          >
            <span className="font-marker text-2xl text-[var(--ink-muted)] leading-tight">
              drop a sticker →
            </span>
          </div>

          {/* Scattered Public Guest Sticky Notes & Solo Stickers */}
          {(layout.guestNotes as unknown as GuestNoteItem[]).map((gn) =>
            gn.stickerId && !gn.text ? (
              <div
                key={gn.id}
                title={`${gn.stickerId} by ${gn.author}`}
                className="absolute flex flex-col items-center pointer-events-auto hover:scale-110 transition-transform"
                style={{
                  left: gn.x,
                  top: gn.y,
                  transform: `rotate(${gn.rotate}deg)`,
                }}
              >
                <div className="drop-shadow-md">
                  <StickerSvg id={gn.stickerId} size={74} />
                </div>
                <span className="font-mono text-[8.5px] bg-white/90 border border-[#141413]/40 px-1.5 mt-0.5">
                  — {gn.author}
                </span>
              </div>
            ) : (
              <div
                key={gn.id}
                className="absolute w-[178px] p-3 border border-[#141413]/65 shadow-[3px_4px_0_rgba(20,20,19,0.2)]"
                style={{
                  left: gn.x,
                  top: gn.y,
                  backgroundColor: gn.color || "#fef08a",
                  transform: `rotate(${gn.rotate}deg)`,
                }}
              >
                <PushPin color="#dc2626" className="absolute -top-3.5 left-1/2 -translate-x-1/2 scale-75" />
                {gn.stickerId && (
                  <div className="absolute -top-4 -right-4 rotate-12 drop-shadow pointer-events-none">
                    <StickerSvg id={gn.stickerId} size={38} />
                  </div>
                )}
                <div className="font-mono text-[8px] font-bold text-[#dc2626] mb-1 flex items-center justify-between gap-1">
                  <span>{gn.stamp}</span>
                  {gn.approved === false && (
                    <span className="px-1 bg-[#141413] text-[#fde047] text-[7px]">pending</span>
                  )}
                </div>
                <p className="font-marker text-lg leading-snug text-[#141413]">{gn.text}</p>
                <div className="font-mono text-[9px] text-[#141413]/55 mt-1.5">— {gn.author}</div>
              </div>
            )
          )}

          {/* Anchored Obsessed With stickies tucked right beside Community Board */}
          <div className="absolute font-marker text-xl text-[var(--ink)] opacity-45 -rotate-2 pointer-events-none" style={{ left: 2500, top: 3845 }}>
            currently tinkering with ↘
          </div>
          <div className="absolute flex flex-col gap-3 w-[235px]" style={{ left: 2495, top: 3882 }}>
            <StickyCurl title="obsessed with" text={(liveData.obsessedLately || OBSESSED_LATELY).slice(0, 2).join(" · ")} color="#fef08a" rotate={2.8} />
            <StickyCurl text={(liveData.obsessedLately || OBSESSED_LATELY).slice(2).join(" · ")} color="#dcfce7" rotate={-2.5} />
          </div>

          {/* Compact Supporters & Coffee Card — clear of Community Board & Graveyard */}
          <div
            className="absolute z-20"
            style={{ left: layout.sponsorOrigin.x, top: layout.sponsorOrigin.y }}
          >
            <SponsorDistrict
              sponsors={liveData.sponsors}
              siteSettings={liveData.siteSettings}
              darkMode={darkMode}
            />
          </div>

          {/* Custom Excalidraw Widgets from /admin */}
          {(liveData.widgets || []).map((w: any) => (
            <div
              key={w.id}
              className="absolute z-20"
              style={{
                left: w.x,
                top: w.y,
                width: w.w,
                transform: `rotate(${w.rotate}deg)`,
              }}
            >
              {w.type === "sticky" && <StickyCurl text={w.content} color={w.color || "#fef08a"} rotate={0} />}
              {w.type === "text" && <div className="font-marker text-3xl leading-snug text-[#141413]">{w.content}</div>}
              {w.type === "image" && w.imageSrc && (
                <div className="bg-white p-2 border-2 border-[#141413]">
                  <TapeStrip rotate={-4} width={54} className="absolute -top-3 left-1/2 -translate-x-1/2 z-20" />
                  <img src={w.imageSrc} alt={w.content || "widget"} className="w-full h-auto object-cover" />
                  {w.content && <div className="font-marker text-xl text-center pt-1">{w.content}</div>}
                </div>
              )}
              {w.type === "link" && (
                <a data-clickable="true" href={w.url || "#"} target="_blank" rel="noreferrer" className="block px-4 py-2.5 bg-white border-2 border-[#141413] font-marker text-2xl hover:bg-[#fde047] transition">
                  {w.content} ↗
                </a>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom-Left Compact Marker-Tray */}
      <div
        className="fixed left-3 sm:left-20 z-50 max-w-[calc(100vw-24px)] sm:max-w-[calc(100vw-6rem)]"
        style={{ bottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
      >
        <div className="relative flex items-center gap-0.5 sm:gap-1 px-2.5 py-1.5 bg-[var(--paper)]/95 border-2 border-[var(--ink)] shadow-[3px_3px_0_var(--shadow)] backdrop-blur-sm overflow-x-auto no-scrollbar">
          {(Object.keys(ZONES) as BoardZoneKey[]).map((key) => {
            const z = ZONES[key];
            const active = activeTray === key;

  return (
              <button
                key={key}
                data-clickable="true"
                suppressHydrationWarning
                onClick={(e) => webPullZone(key, e.currentTarget)}
                className="relative z-10 px-2 py-1 font-marker text-base sm:text-lg leading-none whitespace-nowrap transition-transform hover:scale-110"
                style={{
                  color: active
                    ? z.color === "#141413"
                      ? "var(--ink)"
                      : z.color
                    : "var(--ink)",
                  textDecoration: active ? "underline" : "none",
                  textUnderlineOffset: "4px",
                }}
              >
                {z.label}
              </button>
            );
          })}
        </div>
      </div>

      <a href="/admin" className="fixed bottom-4 right-4 z-30 font-mono text-[9px] text-[var(--ink)] opacity-30 hover:opacity-100 transition">
        admin
      </a>

      {/* Side-peeking Sketchy Dog Mascot ("Byte") — hidden gently on very short landscape phones */}
      <div className={isLandscapePhone ? "hidden" : ""}>
        <WhiteboardDog
        webPulse={webPulse}
        zoomedOut={zoomedOut}
        onAction={(action) => {
          if (action.type === "coffee") {
            setCoffeeOpen(true);
          } else if (action.type === "url" && action.url) {
            window.open(action.url, "_blank", "noopener,noreferrer");
          } else if (action.type === "zone" && action.target) {
            webPullZone(action.target);
          } else if (action.type === "project" && action.id) {
            const proj = (liveData.projects || []).find((p: any) => p.id === action.id);
            if (proj) {
              webPullTo(proj.x + proj.w / 2, proj.y + proj.h / 2, 0.9, proj.markerColor, undefined, proj.id);
            } else {
              webPullZone("projects");
            }
          }
        }}
      />
      </div>

      <PaperAirplaneLaunch active={planeActive} onDone={() => setPlaneActive(false)} />
      <SpiderWebCanvas ref={webRef} getCamera={getCamera} />
      <ProjectFullscreenModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onOpenLabNote={(p) => {
          setSelectedProject(null);
          setNoteProject(p);
        }}
        onPrevProject={() => {
          const list = liveData.projects || [];
          if (!selectedProject || list.length < 2) return;
          const idx = list.findIndex((x: any) => x.id === selectedProject.id);
          setSelectedProject(list[(idx - 1 + list.length) % list.length]);
        }}
        onNextProject={() => {
          const list = liveData.projects || [];
          if (!selectedProject || list.length < 2) return;
          const idx = list.findIndex((x: any) => x.id === selectedProject.id);
          setSelectedProject(list[(idx + 1) % list.length]);
        }}
        onJumpBlog={(blogId) => {
          const entry = (liveData.entries || []).find((e: any) => e.id === blogId);
          if (entry) {
            setSelectedProject(null);
            setSelectedEntry(entry);
          }
        }}
        onJumpGraveyard={() => {
          setSelectedProject(null);
          webPullZone("graveyard");
        }}
      />
      <EngineeringNoteModal project={noteProject} onClose={() => setNoteProject(null)} />
      <FieldNotebookReader
        entry={selectedEntry}
        onClose={() => setSelectedEntry(null)}
        onLikesChange={(entryId, nextLikes) => {
          setLiveData((prev: any) => ({
            ...prev,
            entries: (prev.entries || []).map((en: any) =>
              en.id === entryId ? { ...en, initialLikes: nextLikes } : en
            ),
          }));
        }}
      />
      <YouTubeVlogModal vlog={selectedVlog} onClose={() => setSelectedVlog(null)} />
      {activeFolder && (
        <div
          data-clickable="true"
          className="fixed inset-0 z-[95] bg-black/65 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveFolder(null);
          }}
        >
          <div className="w-full max-w-4xl max-h-[88vh] overflow-y-auto sleek-scroll bg-[#f7f6f0] text-[#141413] border-2 border-[#141413] shadow-[10px_10px_0_#141413] p-5 sm:p-7 space-y-6">
            <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-[#141413]/25 pb-3">
              <h3 className="font-marker text-4xl leading-none">{activeFolder.name}</h3>
              <button
                type="button"
                onClick={() => setActiveFolder(null)}
                className="px-3 py-1 border-2 border-[#141413] bg-white font-mono text-xs font-bold hover:bg-[#141413] hover:text-white"
              >
                Close
              </button>
            </div>
            {(activeFolder.images || []).length === 0 ? (
              <div className="p-10 text-center font-marker text-2xl opacity-50">
                No photos in this folder yet.
              </div>
            ) : (
              <div className="flex flex-wrap justify-center gap-6 sm:gap-8 py-4">
                {(activeFolder.images || []).map((img: any, idx: number) => {
                  const tilts = [-3.2, 2.4, -1.8, 3.1, -2.5, 1.9];
                  const rot = tilts[idx % tilts.length];
                  return (
                    <div
                      key={img.id}
                      style={{ transform: `rotate(${rot}deg)` }}
                      className="relative w-56 sm:w-64 bg-white p-2.5 pb-9 border-2 border-[#141413] shadow-[5px_7px_0_rgba(20,20,19,0.2)] transition-transform duration-200 hover:scale-105 hover:rotate-0 hover:z-20"
                    >
                      <TapeStrip rotate={rot * -2} width={54} className="absolute -top-3 left-1/2 -translate-x-1/2 z-20" />
                      <img src={img.src} alt={img.caption || activeFolder.name} className="w-full aspect-square object-cover" />
                      {img.caption && (
                        <div className="font-marker text-xl text-center pt-2.5 leading-tight text-[#141413]">{img.caption}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
      </div>
    </>
  );
}
