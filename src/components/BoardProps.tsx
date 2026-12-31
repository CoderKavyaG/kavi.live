"use client";

import { useState } from "react";

/**
 * Lightweight, bespoke hand-drawn whiteboard SVG props — zero icon-pack bloat.
 * Pure inline vectors with natural marker stroke variations.
 */

export function PushPin({
  color = "#dc2626",
  className = "",
}: {
  color?: string;
  className?: string;
}) {
  return (
    <svg
      width="24"
      height="26"
      viewBox="0 0 24 26"
      className={`pointer-events-none ${className}`}
      aria-hidden="true"
    >
      {/* Needle shadow */}
      <ellipse cx="13" cy="21" rx="5" ry="2" fill="rgba(20,20,19,0.18)" />
      {/* Pin needle */}
      <path d="M12 13 L12 21" stroke="#141413" strokeWidth="1.8" strokeLinecap="round" />
      {/* Pin head */}
      <circle cx="11.5" cy="9.5" r="7.5" fill={color} stroke="#141413" strokeWidth="1.8" />
      {/* Marker highlight glint */}
      <path
        d="M8.5 7.2 Q10 5.5 12.2 6"
        stroke="#ffffff"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
        opacity="0.85"
      />
    </svg>
  );
}

export function TapeStrip({
  rotate = -5,
  width = 62,
  className = "",
}: {
  rotate?: number;
  width?: number;
  className?: string;
}) {
  return (
    <svg
      width={width}
      height="22"
      viewBox={`0 0 ${width} 22`}
      className={`pointer-events-none ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
      aria-hidden="true"
    >
      <path
        d={`M2 3 L${width - 3} 2 L${width - 1} 19 L3 20 Z`}
        fill="rgba(254, 240, 138, 0.72)"
        stroke="rgba(20, 20, 19, 0.2)"
        strokeWidth="1"
      />
      <path
        d={`M6 6 L${width - 8} 5.5`}
        stroke="rgba(255,255,255,0.55)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IcedCoffeeDoodle({ className = "" }: { className?: string }) {
  return (
    <svg width="76" height="92" viewBox="0 0 76 92" className={`pointer-events-none ${className}`} aria-hidden="true">
      {/* Coffee ring stain */}
      <ellipse cx="44" cy="74" rx="26" ry="8" fill="none" stroke="rgba(180,83,9,0.22)" strokeWidth="2.5" strokeDasharray="10 4 14 3" />
      {/* Straw */}
      <path d="M40 24 L46 6" stroke="#16a34a" strokeWidth="3.2" strokeLinecap="round" />
      {/* Lid */}
      <path d="M18 28 Q38 19 58 28" fill="#ffffff" stroke="#141413" strokeWidth="2" />
      <rect x="16" y="27" width="44" height="6" rx="2" fill="#fcfcfa" stroke="#141413" strokeWidth="2" />
      {/* Cup body */}
      <path d="M21 33 L26 74 Q38 79 50 74 L55 33 Z" fill="#fffbeb" stroke="#141413" strokeWidth="2" />
      {/* Iced coffee fill */}
      <path d="M24 44 L27 72 Q38 76 49 72 L52 44 Q38 47 24 44 Z" fill="rgba(180,83,9,0.22)" />
      {/* Ice cubes */}
      <rect x="29" y="46" width="9" height="8" rx="1.5" transform="rotate(-12 33 50)" fill="#ffffff" stroke="#141413" strokeWidth="1.4" />
      <rect x="40" y="50" width="8" height="8" rx="1.5" transform="rotate(14 44 54)" fill="#ffffff" stroke="#141413" strokeWidth="1.4" />
      {/* Condensation ticks */}
      <circle cx="33" cy="64" r="1.2" fill="#141413" opacity="0.5" />
      <circle cx="44" cy="63" r="1.1" fill="#141413" opacity="0.4" />
    </svg>
  );
}

export function BookStackDoodle({ className = "" }: { className?: string }) {
  return (
    <svg width="96" height="66" viewBox="0 0 96 66" className={`pointer-events-none ${className}`} aria-hidden="true">
      {/* Bottom book */}
      <path d="M8 46 L84 44 L86 58 L10 60 Z" fill="#dbeafe" stroke="#141413" strokeWidth="2" />
      <path d="M12 52 L80 50" stroke="#141413" strokeWidth="1" opacity="0.35" />
      {/* Middle book */}
      <path d="M14 30 L78 29 L80 43 L16 44 Z" fill="#fee2e2" stroke="#141413" strokeWidth="2" />
      <path d="M20 36 L74 35" stroke="#141413" strokeWidth="1" opacity="0.35" />
      {/* Top book */}
      <path d="M18 14 L72 12 L74 27 L20 29 Z" fill="#fef08a" stroke="#141413" strokeWidth="2" />
      <path d="M26 20 L64 19" stroke="#141413" strokeWidth="1.2" opacity="0.45" />
    </svg>
  );
}

export function ServerRackDoodle({ className = "" }: { className?: string }) {
  return (
    <svg width="64" height="78" viewBox="0 0 64 78" className={`pointer-events-none ${className}`} aria-hidden="true">
      <path d="M10 8 L54 7 L55 70 L9 71 Z" fill="#ffffff" stroke="#141413" strokeWidth="2" />
      {[20, 38, 56].map((y, idx) => (
        <g key={y}>
          <path d={`M15 ${y} L49 ${y - 0.5}`} stroke="#141413" strokeWidth="1.6" />
          <circle cx="20" cy={y - 7} r="2.2" fill={idx === 1 ? "#16a34a" : "#dc2626"} stroke="#141413" strokeWidth="1" />
          <path d={`M27 ${y - 7} L44 ${y - 7}`} stroke="#141413" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="3 3" />
        </g>
      ))}
    </svg>
  );
}

export function LightbulbDoodle({
  className = "",
  darkMode = false,
  onToggle,
}: {
  className?: string;
  darkMode?: boolean;
  onToggle?: () => void;
}) {
  const [pulling, setPulling] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onToggle) return;
    setPulling(true);
    onToggle();
    window.setTimeout(() => setPulling(false), 440);
  };

  const strokeInk = darkMode ? "#f2efe9" : "#141413";
  const bulbFill = darkMode ? "#fde047" : "#fef08a";
  const rayColor = darkMode ? "#fde047" : "#ea580c";

  if (!onToggle) {
    return (
      <svg width="48" height="58" viewBox="0 0 48 58" className={`pointer-events-none ${className}`} aria-hidden="true">
        <path d="M24 3 L24 9 M8 11 L12 15 M40 11 L36 15 M3 26 L9 26 M39 26 L45 26" stroke={rayColor} strokeWidth="2" strokeLinecap="round" />
        <path d="M16 34 C12 29 12 16 24 16 C36 16 36 29 32 34 L30 42 L18 42 Z" fill={bulbFill} stroke={strokeInk} strokeWidth="2" />
        <path d="M20 35 L22 27 L26 27 L28 35" stroke={strokeInk} strokeWidth="1.4" fill="none" />
        <path d="M18 46 L30 46 M20 50 L28 50" stroke={strokeInk} strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <button
      type="button"
      data-clickable="true"
      onClick={handleClick}
      aria-label={darkMode ? "Flip studio lights on (Light Mode)" : "Flip studio lights off (Dark Mode)"}
      title="click to flip the studio lights"
      className={`group relative flex flex-col items-center cursor-pointer pointer-events-auto focus:outline-none ${className}`}
    >
      {/* Glow halo in dark mode or hover */}
      <span
        className={`absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-20 rounded-full pointer-events-none transition-all duration-300 ${
          darkMode
            ? "bg-[#fde047]/30 blur-xl opacity-100 scale-110"
            : "bg-[#fde047]/40 blur-lg opacity-0 group-hover:opacity-90"
        }`}
      />

      <svg
        width="56"
        height="112"
        viewBox="0 0 56 112"
        className={`relative z-10 overflow-visible ${pulling ? "chain-bounce" : ""}`}
      >
        {/* Rays */}
        <path
          d="M28 2 L28 9 M11 10 L15 15 M45 10 L41 15 M5 25 L11 25 M45 25 L51 25"
          stroke={rayColor}
          strokeWidth={darkMode ? "2.4" : "2"}
          strokeLinecap="round"
          opacity={darkMode ? 1 : 0.78}
        />
        {/* Bulb */}
        <path
          d="M20 33 C15 28 15 15 28 15 C41 15 41 28 36 33 L34 42 L22 42 Z"
          fill={bulbFill}
          stroke={strokeInk}
          strokeWidth="2.1"
        />
        {/* Filament */}
        <path
          d="M24 35 L26 26 L30 26 L32 35"
          stroke={darkMode ? "#ea580c" : "#141413"}
          strokeWidth="1.6"
          fill="none"
        />
        {/* Screw base */}
        <path d="M22 46 L34 46 M24 50 L32 50" stroke={strokeInk} strokeWidth="2.1" strokeLinecap="round" />

        {/* Pull-chain string */}
        <path
          d="M36 50 L36 86"
          stroke={strokeInk}
          strokeWidth="1.8"
          strokeDasharray="3 3"
          className="transition-all group-hover:stroke-width-[2.2]"
        />
        {/* Pull bead handle */}
        <circle
          cx="36"
          cy="90"
          r="5"
          fill={darkMode ? "#fde047" : "#dc2626"}
          stroke={strokeInk}
          strokeWidth="1.8"
        />
      </svg>

      {/* Subtle resting cue placed cleanly beside the cord so it never touches introNote */}
      <span
        className="pointer-events-none absolute top-[68px] left-[48px] font-mono text-[8.5px] opacity-60 group-hover:opacity-100 transition-opacity whitespace-nowrap"
        style={{ color: strokeInk }}
      >
        {darkMode ? "lights" : "pull"}
      </span>

      {/* Hover hint */}
      <span
        className={`absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2 py-0.5 font-marker text-base leading-none border pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity -rotate-2 ${
          darkMode
            ? "bg-[#1f2229] text-[#fde047] border-[#fde047]/60"
            : "bg-[#fef9c3] text-[#141413] border-[#141413]"
        }`}
      >
        {darkMode ? "lights on!" : "flip the lights!"}
      </span>
    </button>
  );
}

export function StickyCurl({
  title,
  text,
  color = "#fef08a",
  rotate = -2,
  className = "",
}: {
  title?: string;
  text: string;
  color?: string;
  rotate?: number;
  className?: string;
}) {
  return (
    <div
      className={`relative p-3.5 border border-[#141413]/70 ${className}`}
      style={{
        backgroundColor: color,
        transform: `rotate(${rotate}deg)`,
        boxShadow: "3px 4px 0 rgba(20,20,19,0.22)",
      }}
    >
      {/* Peeled bottom-right corner curl */}
      <div
        className="absolute bottom-0 right-0 w-4 h-4 pointer-events-none"
        style={{
          background: "linear-gradient(135deg, rgba(0,0,0,0.12) 50%, #fcfcfa 50%)",
        }}
      />
      {title && (
        <div className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#141413]/60 mb-1">
          {title}
        </div>
      )}
      <div className={`${text.length > 140 ? "font-sans text-[11px] leading-relaxed" : "font-marker text-xl leading-snug"} whitespace-pre-line text-[#141413]`}>
        {text}
      </div>
    </div>
  );
}

/* ── Constructed Chaos Fasteners & Easter Eggs ── */

export function PaperClip({ className = "", rotate = -14 }: { className?: string; rotate?: number }) {
  return (
    <svg
      width="22"
      height="46"
      viewBox="0 0 22 46"
      className={`pointer-events-none ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
      aria-hidden="true"
    >
      <path
        d="M7 10 L7 36 C7 42 15 42 15 36 L15 8 C15 3 4 3 4 10 L4 32 C4 37 12 37 12 32 L12 12"
        fill="none"
        stroke="#52525b"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BinderClip({ className = "", rotate = 0 }: { className?: string; rotate?: number }) {
  return (
    <svg
      width="44"
      height="26"
      viewBox="0 0 44 26"
      className={`pointer-events-none ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
      aria-hidden="true"
    >
      <path d="M15 12 C12 2, 23 2, 21 12" fill="none" stroke="#141413" strokeWidth="2" />
      <path d="M29 12 C32 2, 21 2, 23 12" fill="none" stroke="#141413" strokeWidth="2" />
      <path d="M8 12 L36 12 L33 24 L11 24 Z" fill="#18181b" stroke="#141413" strokeWidth="1.8" />
    </svg>
  );
}

export function CoffeeRingStain({ className = "" }: { className?: string }) {
  return (
    <svg width="110" height="106" viewBox="0 0 110 106" className={`pointer-events-none opacity-35 ${className}`} aria-hidden="true">
      <circle cx="55" cy="53" r="40" fill="none" stroke="#78350f" strokeWidth="4" strokeDasharray="34 8 22 6 40 5" />
      <circle cx="57" cy="55" r="38" fill="none" stroke="#92400e" strokeWidth="1.6" strokeDasharray="18 14 26 9" />
      <circle cx="24" cy="22" r="2.2" fill="#78350f" />
      <circle cx="88" cy="80" r="1.7" fill="#78350f" />
    </svg>
  );
}

export function CornerSpiderWeb({ className = "" }: { className?: string }) {
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" className={`pointer-events-none opacity-30 ${className}`} aria-hidden="true">
      <g stroke="#141413" strokeWidth="1.2" fill="none">
        <path d="M0 0 L92 16 M0 0 L76 54 M0 0 L48 82 M0 0 L16 94" />
        <path d="M26 4 Q22 18 14 24 Q9 26 4 28" />
        <path d="M52 9 Q44 32 28 46 Q18 52 9 56" />
        <path d="M78 14 Q65 44 42 68 Q28 76 14 82" />
      </g>
    </svg>
  );
}

/**
 * Easter egg #1: Tiny scribbled bug that scurries away when the cursor gets close!
 */
export function ScurryingBug({ x, y }: { x: number; y: number }) {
  const [offset, setOffset] = useState({ x: 0, y: 0, rot: 25 });

  const flee = () => {
    setOffset({
      x: Math.round((Math.random() - 0.5) * 260),
      y: Math.round((Math.random() - 0.5) * 180),
      rot: Math.round(Math.random() * 360),
    });
  };

  return (
    <div
      data-clickable="true"
      onMouseEnter={flee}
      title="oops, a bug!"
      className="absolute cursor-pointer transition-transform duration-300 ease-out z-30"
      style={{
        left: x,
        top: y,
        transform: `translate(${offset.x}px, ${offset.y}px) rotate(${offset.rot}deg)`,
      }}
    >
      <svg width="26" height="28" viewBox="0 0 26 28">
        <g stroke="#141413" strokeWidth="1.6" strokeLinecap="round" fill="none">
          <path d="M4 9 L9 12 M3 15 L8 15 M4 21 L9 18" />
          <path d="M22 9 L17 12 M23 15 L18 15 M22 21 L17 18" />
          <path d="M10 6 L7 2 M16 6 L19 2" />
        </g>
        <ellipse cx="13" cy="15" rx="6" ry="8" fill="#dc2626" stroke="#141413" strokeWidth="1.6" />
        <path d="M13 8 L13 22" stroke="#141413" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

/**
 * Easter egg #2: Peeled sticky-note revealing a hidden 2am dev confession on click.
 */
export function ConfessionSticky({ x, y }: { x: number; y: number }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <button
      type="button"
      data-clickable="true"
      onClick={() => setRevealed((v) => !v)}
      className="absolute w-[180px] p-3.5 text-left border border-[#141413]/70 -rotate-3 transition-transform hover:scale-105 z-20"
      style={{
        left: x,
        top: y,
        backgroundColor: revealed ? "#fee2e2" : "#fef08a",
        boxShadow: "3px 4px 0 rgba(20,20,19,0.2)",
      }}
    >
      <div
        className="absolute bottom-0 right-0 w-5 h-5"
        style={{ background: "linear-gradient(135deg, rgba(0,0,0,0.18) 50%, #fcfcfa 50%)" }}
      />
      <div className="font-mono text-[8px] uppercase text-[#141413]/55 mb-1">
        {revealed ? "2am confession" : "psst... peel me"}
      </div>
      <div className="font-marker text-lg leading-snug text-[#141413]">
        {revealed
          ? "i rebuilt this portfolio 4 times because straight borders annoyed me."
          : "don't click this sticky note."}
      </div>
    </button>
  );
}
