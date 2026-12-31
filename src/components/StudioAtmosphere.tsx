"use client";

import { useEffect, useState } from "react";
import { KaviEmblem } from "./KaviEmblem";

interface OtherVisitor {
  zone: string;
  label: string;
}

const ZONE_ANCHORS: Record<string, { x: number; y: number }> = {
  home: { x: 3180, y: 2380 },
  center: { x: 3180, y: 2380 },
  experience: { x: 1190, y: 2420 },
  projects: { x: 5230, y: 1960 },
  graveyard: { x: 5250, y: 3980 },
  blogs: { x: 2940, y: 825 },
  photos: { x: 1230, y: 1180 },
  socials: { x: 1110, y: 4040 },
  contact: { x: 3180, y: 3980 },
};

/**
 * Lightweight 4-corner studio props, open-void micro-artifacts,
 * slow revolving orbital doodle ring, and honest real-visitor presence dots.
 */
export function StudioAtmosphere({
  darkMode,
  activeZone,
  graveyardOrigin,
  graveyardSize,
}: {
  darkMode: boolean;
  activeZone: string;
  graveyardOrigin?: { x: number; y: number };
  graveyardSize?: { width: number; height: number };
}) {
  const [others, setOthers] = useState<OtherVisitor[]>([]);
  const [ballOffset, setBallOffset] = useState({ x: 0, y: 0, r: 0 });
  const ink = darkMode ? "#f2efe9" : "#141413";

  // Honest real-time TTL presence heartbeat (zero fake visitors, zero PII!)
  useEffect(() => {
    let sid = "";
    try {
      sid = sessionStorage.getItem("kavi_sid") || "";
      if (!sid) {
        sid = `v_${Math.random().toString(36).slice(2, 12)}_${Date.now().toString(36)}`;
        sessionStorage.setItem("kavi_sid", sid);
      }
    } catch {
      sid = `v_${Math.random().toString(36).slice(2, 12)}`;
    }

    let cancelled = false;
    const beat = async () => {
      try {
        const res = await fetch("/api/presence", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: sid, zone: activeZone }),
        });
        if (!res.ok) return;
        const j = await res.json();
        if (!cancelled && Array.isArray(j.others)) setOthers(j.others);
      } catch {}
    };

    beat();
    const timer = window.setInterval(beat, 25_000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [activeZone]);

  const flickPaperBall = () => {
    const dx = Math.round((Math.random() - 0.5) * 140);
    const dy = Math.round((Math.random() - 0.5) * 90);
    const dr = Math.round((Math.random() - 0.5) * 320);
    setBallOffset((prev) => ({
      x: Math.max(-180, Math.min(180, prev.x + dx)),
      y: Math.max(-120, Math.min(120, prev.y + dy)),
      r: prev.r + dr,
    }));
  };

  return (
    <>
      <style jsx>{`
        @keyframes slowOrbit {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes slowDrift {
          0%, 100% { transform: translate(0px, 0px); }
          50% { transform: translate(18px, -12px); }
        }
        @keyframes cursorBlink {
          0%, 49% { opacity: 0.55; }
          50%, 100% { opacity: 0.1; }
        }
        .studio-orbit {
          animation: slowOrbit 56s linear infinite;
        }
        .studio-orbit-rev {
          animation: slowOrbit 44s linear infinite reverse;
        }
        .visitor-drift {
          animation: slowDrift 9s ease-in-out infinite;
        }
        .cursor-blink {
          animation: cursorBlink 1.1s steps(1) infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .studio-orbit,
          .studio-orbit-rev,
          .visitor-drift,
          .cursor-blink {
            animation: none !important;
          }
        }
      `}</style>

      {/* Subtle revolving orbital doodle ring framing Home softly */}
      <svg
        width="1120"
        height="1120"
        viewBox="0 0 1120 1120"
        aria-hidden="true"
        className="studio-orbit pointer-events-none absolute opacity-[0.14]"
        style={{ left: 2620, top: 1820 }}
      >
        <circle cx="560" cy="560" r="515" fill="none" stroke={ink} strokeWidth="1.4" strokeDasharray="8 14" />
        <circle cx="560" cy="45" r="5" fill="#dc2626" />
        <circle cx="1075" cy="560" r="4.5" fill="#16a34a" />
        <circle cx="560" cy="1075" r="4.5" fill="#2563eb" />
        <circle cx="45" cy="560" r="4" fill="#d97706" />
      </svg>

      {/* Subtle rotating dashed gear/orbit behind Armory ↔ Projects transition */}
      <svg
        width="320"
        height="320"
        viewBox="0 0 320 320"
        aria-hidden="true"
        className="studio-orbit-rev pointer-events-none absolute opacity-[0.13]"
        style={{ left: 3740, top: 2480 }}
      >
        <circle cx="160" cy="160" r="132" fill="none" stroke={ink} strokeWidth="1.6" strokeDasharray="6 10" />
        <circle cx="160" cy="160" r="92" fill="none" stroke="#16a34a" strokeWidth="1" strokeDasharray="4 12" />
        <circle cx="160" cy="28" r="4" fill="#ea580c" />
      </svg>

      {/* ── NW CORNER: Taped Mini Compass Rose + Loose Paperclips ── */}
      <div className="pointer-events-none absolute" style={{ left: 480, top: 520, transform: "rotate(-4deg)" }}>
        <svg width="160" height="160" viewBox="0 0 160 160" className="opacity-55">
          <circle cx="80" cy="80" r="52" fill="none" stroke={ink} strokeWidth="1.5" strokeDasharray="5 5" />
          <path d="M80 18 L86 74 L142 80 L86 86 L80 142 L74 86 L18 80 L74 74 Z" fill="none" stroke={ink} strokeWidth="1.6" />
          <path d="M80 18 L84 62 L80 80 L76 62 Z" fill="#dc2626" />
          <text x="80" y="12" textAnchor="middle" fontSize="11" fill={ink} fontFamily="monospace">N · essays</text>
          <text x="80" y="158" textAnchor="middle" fontSize="11" fill={ink} fontFamily="monospace">S · socials</text>
        </svg>
        <div className="font-mono text-[10px] opacity-40 mt-1 text-center" style={{ color: ink }}>
          ↑ essays · → builds · ↙ socials · ↘ rip
        </div>
      </div>

      {/* ── NE CORNER: Loose Dry-Erase Markers + Draft Stamp ── */}
      <div className="pointer-events-none absolute" style={{ left: 5620, top: 580, transform: "rotate(5deg)" }}>
        <svg width="260" height="140" viewBox="0 0 260 140" className="opacity-65">
          {/* Black uncapped marker */}
          <g transform="translate(20,24) rotate(-8)">
            <rect x="0" y="0" width="120" height="16" rx="4" fill={darkMode ? "#262a33" : "#fffef9"} stroke={ink} strokeWidth="1.8" />
            <rect x="92" y="2" width="22" height="12" fill={ink} />
            <path d="M120 4 L132 8 L120 12 Z" fill={ink} />
          </g>
          {/* Red resting cap */}
          <rect x="172" y="18" width="28" height="15" rx="3" fill="#dc2626" opacity="0.85" transform="rotate(19 186 25)" />
          {/* Green marker */}
          <g transform="translate(46,72) rotate(6)">
            <rect x="0" y="0" width="126" height="15" rx="4" fill={darkMode ? "#262a33" : "#fffef9"} stroke="#16a34a" strokeWidth="1.8" />
            <rect x="0" y="0" width="32" height="15" rx="3" fill="#16a34a" />
          </g>
        </svg>
        <div className="inline-block px-3 py-1 border border-dashed font-mono text-[10px] opacity-55 -rotate-3" style={{ borderColor: "#dc2626", color: "#dc2626" }}>
          draft v4 · still shipping
        </div>
      </div>

      {/* ── SW CORNER: Eraser Smudge + Quiet Corner Postcard ── */}
      <div className="pointer-events-none absolute" style={{ left: 390, top: 4320, transform: "rotate(-3deg)" }}>
        <div
          className="w-52 h-16 rounded-full blur-xl opacity-25 mb-3"
          style={{ backgroundColor: darkMode ? "#94a3b8" : "#64748b" }}
        />
        <div
          className="px-4 py-3 border border-dashed font-marker text-2xl leading-tight opacity-65"
          style={{ borderColor: ink, color: ink }}
        >
          you found the quiet corner
          <div className="font-mono text-[9.5px] opacity-70 mt-1">
            drag anywhere to explore ↗
          </div>
        </div>
      </div>

      {/* ── SE CORNER: Wooden Signpost + Interactive Flickable Crumpled Paper Ball (dynamic clearance past Graveyard!) ── */}
      <div
        className="absolute"
        style={{
          left: (graveyardOrigin?.x ?? 4560) + (graveyardSize?.width ?? 1380) + 28,
          top: (graveyardOrigin?.y ?? 3680) + Math.max(240, (graveyardSize?.height ?? 670) - 210),
        }}
      >
        <div className="pointer-events-none flex flex-col items-center opacity-70">
          <div
            className="px-3 py-1.5 border-2 font-mono text-[9.5px] -rotate-2 max-w-[210px] text-center"
            style={{ backgroundColor: darkMode ? "#1f2229" : "#fef3c7", color: ink, borderColor: ink }}
          >
            edge of the whiteboard — drop a note ←
          </div>
          <div className="w-1.5 h-10" style={{ backgroundColor: ink }} />
        </div>

        {/* Interactive crumpled paper ball! */}
        <button
          type="button"
          data-clickable="true"
          onClick={flickPaperBall}
          title="Flick crumpled note"
          aria-label="Flick crumpled paper ball"
          className="mt-2 ml-20 transition-transform duration-500 ease-out hover:scale-110 active:scale-95"
          style={{
            transform: `translate(${ballOffset.x}px, ${ballOffset.y}px) rotate(${ballOffset.r}deg)`,
          }}
        >
          <svg width="42" height="42" viewBox="0 0 42 42">
            <path
              d="M9 14 L18 5 L31 8 L37 21 L32 34 L17 37 L7 29 Z"
              fill={darkMode ? "#262a33" : "#f5f4ee"}
              stroke={ink}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <path d="M9 14 L21 20 L31 8 M21 20 L17 37 M21 20 L37 21 M7 29 L21 20" fill="none" stroke={ink} strokeWidth="1" opacity="0.55" />
          </svg>
        </button>
      </div>

      {/* ── Scattered Open-Void Desk Micro-Artifacts ── */}
      {[
        { x: 1960, y: 1220, text: "~~over-engineer it~~", r: -5, strike: true },
        { x: 3920, y: 1840, text: "~~just a template~~", r: 4, strike: true },
        { x: 2450, y: 3180, text: "sleep? maybe later", r: -2, strike: false },
        { x: 4320, y: 2740, text: "ship small, ship often", r: 3, strike: false },
        { x: 1780, y: 3820, text: "notes on notes ↘", r: -4, strike: false },
        { x: 4160, y: 860, text: "books + late nights", r: 2, strike: false },
      ].map((m) => (
        <div
          key={m.text}
          className={`pointer-events-none absolute font-marker text-2xl opacity-[0.3] ${m.strike ? "line-through" : ""}`}
          style={{ left: m.x, top: m.y, color: ink, transform: `rotate(${m.r}deg)` }}
        >
          {m.text}
        </div>
      ))}

      {/* Blinking tiny cursor doodle */}
      <div
        className="cursor-blink pointer-events-none absolute font-mono text-3xl font-bold"
        style={{ left: 3630, top: 2050, color: "#16a34a" }}
      >
        |
      </div>

      {/* Margin ruler strip along right edge */}
      <svg
        width="28"
        height="420"
        viewBox="0 0 28 420"
        aria-hidden="true"
        className="pointer-events-none absolute opacity-20"
        style={{ left: 6180, top: 1900 }}
      >
        <rect x="0" y="0" width="28" height="420" fill="none" stroke={ink} strokeWidth="1.4" />
        {Array.from({ length: 20 }).map((_, i) => (
          <line
            key={i}
            x1="0"
            y1={12 + i * 20}
            x2={i % 2 === 0 ? 18 : 10}
            y2={12 + i * 20}
            stroke={ink}
            strokeWidth="1.2"
          />
        ))}
      </svg>

      {/* Real Anonymous Orbiting Visitor Dots (strictly along outer safe ring outside Home!) */}
      {others.map((ov, i) => {
        const isHome = ov.zone === "home" || ov.zone === "center";
        const base = ZONE_ANCHORS[ov.zone] || ZONE_ANCHORS.home;
        const angle = (i * 1.45 + 0.65) % (Math.PI * 2);
        const rx = isHome ? 610 : 310;
        const ry = isHome ? 360 : 220;
        const px = base.x + Math.cos(angle) * rx;
        const py = base.y + Math.sin(angle) * ry;
        return (
          <div
            key={`${ov.zone}-${i}`}
            className="visitor-drift pointer-events-none absolute z-30 flex items-center gap-1.5"
            style={{ left: px, top: py }}
          >
            <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e] border border-[#141413] shadow" />
            <span
              className="px-2 py-0.5 font-mono text-[9px] border shadow-sm whitespace-nowrap"
              style={{
                backgroundColor: darkMode ? "#1f2229" : "#fffef9",
                color: ink,
                borderColor: darkMode ? "rgba(242,239,233,0.35)" : "#141413",
              }}
            >
              {ov.label}
            </span>
          </div>
        );
      })}

      {/* Small Desktop Colophon Seal near Home */}
      <div
        className="pointer-events-none absolute flex items-center gap-2 opacity-60"
        style={{ left: 2815, top: 2635, transform: "rotate(-1.2deg)" }}
      >
        <KaviEmblem size={24} darkMode={darkMode} />
        <span className="font-mono text-[9.5px]" style={{ color: ink }}>
          {others.length > 0
            ? `drawn & shipped by kavi · ${others.length + 1} wandering`
            : "drawn & shipped by kavi · just you + byte wandering"}
        </span>
      </div>
    </>
  );
}
