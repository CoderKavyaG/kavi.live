"use client";

import { useEffect, useState } from "react";
import { KaviEmblem } from "./KaviEmblem";

interface OtherVisitor {
  zone: string;
  label: string;
}

/**
 * Dual-state "Late-Night Clock" doodle tucked on Home's periphery.
 * Client-mounted only (zero SSR hydration mismatch).
 * Click toggles Analog (radium glowing hands in Dark Mode) <-> Compact Day-Progress Readout.
 */
function LateNightClock({ darkMode }: { darkMode: boolean }) {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    setMounted(true);
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (!mounted) return null;

  const h = now.getHours();
  const m = now.getMinutes();
  const s = now.getSeconds();
  const hourAngle = ((h % 12) + m / 60) * 30;
  const minAngle = (m + s / 60) * 6;
  const secAngle = s * 6;

  const minsGone = h * 60 + m;
  const pctGone = Math.min(99, Math.round((minsGone / 1440) * 100));
  const minsLeft = Math.max(0, 1440 - minsGone);
  const hrsLeft = Math.floor(minsLeft / 60);
  const remM = minsLeft % 60;
  const leftLabel = hrsLeft > 0 ? `${hrsLeft}h ${remM}m left` : `${remM}m left`;
  const timeStr = now
    .toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: true })
    .toLowerCase();
  const dayStr = now.toLocaleDateString([], { weekday: "long" }).toLowerCase();

  const ink = darkMode ? "#f2efe9" : "#141413";
  const dialBg = darkMode ? "#181b22" : "#fffef9";
  const handColor = darkMode ? "#67e8f9" : "#141413";
  const tickColor = darkMode ? "rgba(103,232,249,0.58)" : "rgba(20,20,19,0.45)";
  const circ = 2 * Math.PI * 10;
  const dashOffset = circ * (1 - minsGone / 1440);

  return (
    <button
      type="button"
      data-clickable="true"
      onClick={(e) => {
        e.stopPropagation();
        setOpen((v) => !v);
      }}
      aria-label="Toggle analog clock and day-progress readout"
      title="click for day progress"
      className="absolute z-30 cursor-pointer focus:outline-none transition-transform hover:scale-105 active:scale-95"
      style={{
        left: 3710,
        top: 2224,
        transform: "rotate(2.4deg)",
      }}
    >
      {!open ? (
        <div
          className="relative w-[68px] h-[68px] rounded-full flex items-center justify-center"
          style={{
            backgroundColor: dialBg,
            border: `2px solid ${darkMode ? "rgba(103,232,249,0.42)" : "#141413"}`,
            boxShadow: darkMode
              ? "0 0 18px rgba(103,232,249,0.16), 3px 4px 0 rgba(0,0,0,0.45)"
              : "3px 4px 0 rgba(20,20,19,0.16)",
          }}
        >
          <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true">
            {Array.from({ length: 12 }).map((_, i) => (
              <line
                key={i}
                x1="32"
                y1="6"
                x2="32"
                y2={i % 3 === 0 ? "12" : "9.5"}
                stroke={tickColor}
                strokeWidth={i % 3 === 0 ? "2" : "1.1"}
                strokeLinecap="round"
                transform={`rotate(${i * 30} 32 32)`}
              />
            ))}
            <line
              x1="32"
              y1="32"
              x2="32"
              y2="18"
              stroke={handColor}
              strokeWidth="2.8"
              strokeLinecap="round"
              transform={`rotate(${hourAngle} 32 32)`}
            />
            <line
              x1="32"
              y1="32"
              x2="32"
              y2="12"
              stroke={handColor}
              strokeWidth="2"
              strokeLinecap="round"
              transform={`rotate(${minAngle} 32 32)`}
            />
            <line
              x1="32"
              y1="36"
              x2="32"
              y2="11"
              stroke="#fb7185"
              strokeWidth="1.2"
              strokeLinecap="round"
              transform={`rotate(${secAngle} 32 32)`}
            />
            <circle cx="32" cy="32" r="2.6" fill="#fb7185" />
          </svg>
        </div>
      ) : (
        <div
          className="relative px-3 py-2 border-2 flex items-center gap-2.5 whitespace-nowrap"
          style={{
            backgroundColor: dialBg,
            color: ink,
            borderColor: darkMode ? "rgba(103,232,249,0.45)" : "#141413",
            boxShadow: darkMode
              ? "0 0 18px rgba(103,232,249,0.16), 4px 5px 0 rgba(0,0,0,0.45)"
              : "4px 5px 0 rgba(20,20,19,0.18)",
          }}
        >
          <svg width="26" height="26" viewBox="0 0 26 26" className="-rotate-90 shrink-0" aria-hidden="true">
            <circle cx="13" cy="13" r="10" fill="none" stroke={darkMode ? "rgba(255,255,255,0.14)" : "rgba(20,20,19,0.14)"} strokeWidth="3.5" />
            <circle
              cx="13"
              cy="13"
              r="10"
              fill="none"
              stroke="#f97316"
              strokeWidth="3.5"
              strokeDasharray={circ}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
            />
          </svg>
          <div className="flex flex-col text-left leading-tight font-mono">
            <span className="text-[10.5px] font-bold">
              {timeStr} · {dayStr}
            </span>
            <span className="text-[8.5px] opacity-65">
              {pctGone}% gone · {leftLabel}
            </span>
          </div>
        </div>
      )}
    </button>
  );
}

/**
 * Lightweight 4-corner studio props, open-void micro-artifacts,
 * slow revolving orbital doodle ring, and honest real-visitor count.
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
      } catch { }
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

      {/* Subtle Dual-State Late-Night Clock near Home (clear of swinging bulb pendulum!) */}
      <LateNightClock darkMode={darkMode} />

      {/* Lamp-Light Hidden Margin Ink — softly visible inside warm bulb glow in Dark Mode */}
      <div
        aria-hidden="true"
        className="lamp-secret-ink absolute font-marker text-xl text-[#fde68a] -rotate-6"
        style={{ left: 3415, top: 2158 }}
      >
        3am build log · shipped anyway
      </div>
      <div
        aria-hidden="true"
        className="lamp-secret-ink absolute font-mono text-[9px] text-[#fde68a] tracking-widest rotate-3"
        style={{ left: 3648, top: 2345 }}
      >
        ⌖ draft · rev 4
      </div>

      {/* Ultra-Quiet Architect Blueprint Zone Corner Brackets (full-map clarity!) */}
      {[
        { label: "01 · builds", x: 4380, y: 1150, w: 1520, h: 1620 },
        { label: "02 · receipts", x: 380, y: 1810, w: 1860, h: 1190 },
        { label: "03 · essays & tapes", x: 1940, y: 310, w: 2040, h: 830 },
        { label: "04 · life", x: 480, y: 740, w: 1320, h: 920 },
        { label: "05 · graveyard", x: 4480, y: 3620, w: 1540, h: 820 },
        { label: "06 · support & wall", x: 1790, y: 3740, w: 1820, h: 720 },
      ].map((z) => (
        <div
          key={z.label}
          aria-hidden="true"
          className="pointer-events-none absolute"
          style={{
            left: z.x,
            top: z.y,
            width: z.w,
            height: z.h,
            opacity: darkMode ? 0.16 : 0.15,
          }}
        >
          <span className="absolute top-0 left-0 w-7 h-7 border-t border-l" style={{ borderColor: ink }} />
          <span className="absolute top-0 right-0 w-7 h-7 border-t border-r" style={{ borderColor: ink }} />
          <span className="absolute bottom-0 left-0 w-7 h-7 border-b border-l" style={{ borderColor: ink }} />
          <span className="absolute bottom-0 right-0 w-7 h-7 border-b border-r" style={{ borderColor: ink }} />
          <span
            className="absolute -top-4 left-2 font-mono text-[9.5px] uppercase tracking-[0.16em]"
            style={{ color: ink }}
          >
            {z.label}
          </span>
        </div>
      ))}

      {/* Quiet Colophon Seal near Home — includes subtle visible semantic h1 & honest visitor count */}
      <div
        className="pointer-events-none absolute flex items-center gap-2 opacity-65"
        style={{ left: 2815, top: 2635, transform: "rotate(-1.2deg)" }}
      >
        <KaviEmblem size={24} darkMode={darkMode} />
        <div className="flex flex-col leading-tight" style={{ color: ink }}>
          <h1 className="font-mono text-[10px] font-semibold tracking-tight m-0 p-0">
            Kavya Goel (kavi) — Product Engineer
          </h1>
          <span className="font-mono text-[9px] opacity-75">
            {others.length > 0
              ? `${others.length + 1} wandering · live`
              : "just you + byte wandering · live"}
          </span>
        </div>
      </div>
    </>
  );
}
