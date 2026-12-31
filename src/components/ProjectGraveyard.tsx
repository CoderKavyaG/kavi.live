"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Sprout, X } from "lucide-react";
import type { GraveyardItem, GraveyardStatus } from "@/lib/store";
import { computeGraveyardLayout } from "@/lib/zoneLayout";

export const STATUS_STYLES: Record<
  GraveyardStatus,
  { label: string; color: string; bg: string; border: string; sprout?: boolean }
> = {
  SUNSET: {
    label: "SUNSET",
    color: "#64748b",
    bg: "rgba(100,116,139,0.14)",
    border: "rgba(100,116,139,0.45)",
  },
  PIVOTED: {
    label: "PIVOTED → v2",
    color: "#d97706",
    bg: "rgba(217,119,6,0.14)",
    border: "rgba(217,119,6,0.55)",
    sprout: true,
  },
  FAILED: {
    label: "FAILED",
    color: "#b91c1c",
    bg: "rgba(185,28,28,0.12)",
    border: "rgba(185,28,28,0.5)",
  },
  PAUSED: {
    label: "PAUSED",
    color: "#57534e",
    bg: "rgba(120,113,108,0.14)",
    border: "rgba(120,113,108,0.45)",
  },
  EXPERIMENT: {
    label: "EXPERIMENT",
    color: "#15803d",
    bg: "rgba(21,128,61,0.12)",
    border: "rgba(21,128,61,0.45)",
  },
};

export function hasJourneyNotes(item: GraveyardItem): boolean {
  const j = item.journey;
  return Boolean(j && (j.spark?.trim() || j.peak?.trim() || j.failure?.trim() || j.lesson?.trim()));
}

/** Status-woven ink-etching doodle carved onto each stone */
function StatusCarving({ status }: { status: GraveyardStatus }) {
  if (status === "FAILED") {
    return (
      <svg width="30" height="32" viewBox="0 0 30 32" className="opacity-90" aria-hidden="true">
        <path d="M17 2 L11 12 L18 15 L10 30" fill="none" stroke="#b91c1c" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M11 12 L5 16 M18 15 L24 19" fill="none" stroke="#b91c1c" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (status === "PAUSED") {
    return (
      <svg width="34" height="30" viewBox="0 0 34 30" className="opacity-85" aria-hidden="true">
        <path d="M2 2 L24 7 M2 2 L16 20 M2 2 L4 24" stroke="var(--mem-ink)" strokeWidth="1.1" opacity="0.5" />
        <path d="M9 3 Q7 7 4 9 M16 6 Q12 12 5 16" stroke="var(--mem-ink)" strokeWidth="1" fill="none" opacity="0.4" />
        <rect x="21" y="13" width="6.5" height="13" rx="1" fill="#fef3c7" stroke="var(--mem-ink)" strokeWidth="1.3" />
        <path d="M24.2 12 Q26.4 8 24.2 5 Q22 8 24.2 12 Z" fill="#f59e0b" />
        <circle cx="24.2" cy="8.5" r="4" fill="#f59e0b" opacity="0.22" />
      </svg>
    );
  }
  if (status === "SUNSET") {
    return (
      <svg width="30" height="30" viewBox="0 0 30 30" className="opacity-85" aria-hidden="true">
        <path d="M13 27 Q14 14 21 10" fill="none" stroke="#64748b" strokeWidth="1.9" strokeLinecap="round" />
        <path d="M14 20 L7 17 M15 24 L21 22" fill="none" stroke="#64748b" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx="22" cy="12" r="3.4" fill="#94a3b8" stroke="var(--mem-ink)" strokeWidth="1.2" />
        <path d="M20 15 L18.5 19.5 M23 15 L25 19.5" stroke="#64748b" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    );
  }
  if (status === "EXPERIMENT") {
    return (
      <svg width="30" height="30" viewBox="0 0 30 30" className="opacity-90" aria-hidden="true">
        <path d="M11 6 H19 M13 6 V13 L6 25 H24 L17 13 V6" fill="rgba(22,163,74,0.18)" stroke="var(--mem-ink)" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M9 20 H21" stroke="#16a34a" strokeWidth="1.5" strokeDasharray="2 2" opacity="0.7" />
        <circle cx="13" cy="22" r="1.5" fill="#16a34a" />
        <circle cx="17" cy="3" r="1.6" fill="none" stroke="#16a34a" strokeWidth="1.2" />
        <circle cx="12.5" cy="1.2" r="1" fill="#16a34a" opacity="0.7" />
      </svg>
    );
  }
  return (
    <svg width="28" height="30" viewBox="0 0 28 30" aria-hidden="true">
      <path d="M6 26 H22 M14 26 V11" stroke="var(--mem-ink)" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M14 15 C8 15 6 10 9 7 C14 7 14 12 14 15 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1.3" />
      <path d="M14 12 C20 12 22 7 19 5 C14 5 14 10 14 12 Z" fill="#22c55e" stroke="#14532d" strokeWidth="1.3" />
    </svg>
  );
}

/** 5 Distinct Carved Headstone Silhouettes with side depth */
function getStoneShape(variant: number): { clip: string; width: number; height: number; padTop: string } {
  switch (variant % 5) {
    case 0: // Classic weathered arch with chipped corner
      return {
        clip: "polygon(6% 24%, 18% 8%, 42% 2%, 72% 4%, 88% 12%, 92% 22%, 96% 26%, 94% 100%, 4% 100%)",
        width: 214,
        height: 206,
        padTop: "pt-7",
      };
    case 1: // Pointed gothic slab
      return {
        clip: "polygon(7% 100%, 4% 28%, 50% 2%, 96% 28%, 93% 100%)",
        width: 210,
        height: 224,
        padTop: "pt-12",
      };
    case 2: // Cross-topped leaning marker
      return {
        clip: "polygon(36% 2%, 64% 2%, 64% 15%, 90% 15%, 90% 28%, 66% 28%, 92% 36%, 94% 100%, 6% 100%, 8% 36%, 34% 28%, 10% 28%, 10% 15%, 36% 15%)",
        width: 212,
        height: 226,
        padTop: "pt-14",
      };
    case 3: // Cracked low footstone
      return {
        clip: "polygon(3% 100%, 2% 28%, 24% 10%, 54% 18%, 74% 8%, 97% 22%, 95% 100%)",
        width: 224,
        height: 186,
        padTop: "pt-7",
      };
    default: // Tall mossy obelisk
      return {
        clip: "polygon(12% 100%, 18% 22%, 50% 2%, 82% 22%, 88% 100%)",
        width: 204,
        height: 232,
        padTop: "pt-12",
      };
  }
}

/** Grass blades & mounded dirt tuft that physically PLANT a headstone into the hill */
function PlantingTuft({ width }: { width: number }) {
  return (
    <svg
      width={width + 32}
      height="30"
      viewBox="0 0 240 30"
      className="pointer-events-none absolute -bottom-2 -left-4 z-30"
      aria-hidden="true"
    >
      <path d="M12 24 Q120 15 228 24" fill="none" stroke="var(--mem-ink)" strokeWidth="1.5" opacity="0.55" />
      <path
        d="M22 24 L16 10 M30 23 L32 8 M42 22 L49 12 M78 21 L72 9 M86 21 L92 10 M148 20 L144 8 M158 21 L166 9 M194 22 L190 10 M205 23 L214 11 M218 24 L225 13"
        stroke="var(--mem-ink)"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.72"
      />
    </svg>
  );
}

/** Reusable carved limestone / slate tombstone (shared with /admin live preview!) */
export function GraveyardMarkerPreview({
  item,
  dimmed = false,
  variant = 0,
  planted = false,
}: {
  item: GraveyardItem;
  dimmed?: boolean;
  variant?: number;
  planted?: boolean;
}) {
  const st = STATUS_STYLES[item.status] || STATUS_STYLES.SUNSET;
  const shape = getStoneShape(variant);
  const showLifespan =
    item.lifespan && item.lifespan.trim().toLowerCase() !== "archived";
  const hasNotes = hasJourneyNotes(item);

  return (
    <div
      className="relative transition-all duration-300"
      style={{
        width: shape.width,
        minHeight: shape.height,
        opacity: dimmed ? 0.5 : 1,
        filter: "drop-shadow(7px 9px 0 rgba(0,0,0,0.2))",
      }}
    >
      {/* Back beveled slate thickness slab for real 3D carved feel */}
      <div
        className="absolute inset-0 translate-x-[5px] translate-y-[4px] opacity-60 pointer-events-none"
        style={{
          clipPath: shape.clip,
          backgroundColor: "var(--mem-ink)",
        }}
      />

      {/* Outer inked silhouette */}
      <div
        className="relative w-full h-full p-[2.4px]"
        style={{
          clipPath: shape.clip,
          backgroundColor: "var(--mem-stone-border)",
        }}
      >
        {/* Inner weathered stone surface with subtle etched cracks & stipple */}
        <div
          className={`relative w-full h-full px-3.5 ${shape.padTop} pb-7 flex flex-col items-center justify-start text-center gap-1.5 overflow-hidden`}
          style={{
            clipPath: shape.clip,
            background: `linear-gradient(170deg, var(--mem-stone) 0%, var(--mem-stone-shade) 100%)`,
            color: "var(--mem-ink)",
          }}
        >
          {/* Subtle etched hair-cracks & grain lines */}
          <svg
            viewBox="0 0 200 200"
            className="pointer-events-none absolute inset-0 w-full h-full opacity-18"
            aria-hidden="true"
          >
            <path d="M18 42 L34 52 L28 70" fill="none" stroke="var(--mem-ink)" strokeWidth="1.2" />
            <path d="M174 120 L158 128 L164 148" fill="none" stroke="var(--mem-ink)" strokeWidth="1.1" />
            <path d="M24 166 H58 M136 48 H162" stroke="var(--mem-ink)" strokeWidth="1" strokeDasharray="3 4" />
            <circle cx="46" cy="96" r="1.2" fill="var(--mem-ink)" />
            <circle cx="152" cy="84" r="1.4" fill="var(--mem-ink)" />
            <circle cx="88" cy="176" r="1.1" fill="var(--mem-ink)" />
          </svg>

          <div className="relative z-10">
            <StatusCarving status={item.status} />
          </div>

          <h3 className="relative z-10 font-marker text-[25px] leading-[1.04] px-1">
            {item.name}
          </h3>

          {showLifespan && (
            <div className="relative z-10 font-mono text-[8.5px] uppercase tracking-[0.16em] opacity-65">
              {item.lifespan}
            </div>
          )}

          <span
            className="relative z-10 mt-0.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[8px] font-bold tracking-wider border"
            style={{ backgroundColor: st.bg, color: st.color, borderColor: st.border }}
          >
            {st.sprout && <Sprout className="w-2.5 h-2.5 text-[#16a34a]" />}
            {st.label}
          </span>

          {hasNotes && (
            <span className="relative z-10 mt-1 font-mono text-[8.5px] font-semibold uppercase tracking-wider opacity-75 group-hover:opacity-100 transition-opacity">
              click for autopsy →
            </span>
          )}
        </div>
      </div>

      {planted && <PlantingTuft width={shape.width} />}
    </div>
  );
}

/** Atmospheric Pen-and-Ink Backdrop: Oval Wash, 3 Rolling Hills, Gnarled Tree, Lantern, Cratered Moon & Flapping Crows */
function CemeteryAtmosphere() {
  return (
    <div className="pointer-events-none select-none" aria-hidden="true">
      {/* Soft oval mood backdrop (storm parchment in Light, midnight indigo in Dark) */}
      <div
        className="absolute -inset-x-28 -top-24 -bottom-16 rounded-[50%] blur-2xl"
        style={{
          background:
            "radial-gradient(ellipse at 50% 56%, var(--cem-wash-core) 0%, var(--cem-wash-mid) 46%, transparent 74%)",
        }}
      />

      {/* Cratered Crescent Moon with soft halo mist */}
      <div className="absolute -top-6 right-20">
        <div
          className="absolute -inset-8 rounded-full blur-2xl opacity-55"
          style={{ background: "radial-gradient(circle, var(--cem-moon) 0%, transparent 70%)" }}
        />
        <svg width="96" height="96" viewBox="0 0 96 96" className="relative opacity-90">
          <path
            d="M64 14 A34 34 0 1 0 78 68 A26 26 0 1 1 64 14 Z"
            fill="var(--cem-moon)"
            stroke="var(--mem-stone-border)"
            strokeWidth="1.9"
          />
          <circle cx="34" cy="40" r="4.5" fill="var(--mem-ink)" opacity="0.1" />
          <circle cx="28" cy="56" r="2.8" fill="var(--mem-ink)" opacity="0.12" />
          <circle cx="44" cy="64" r="3.4" fill="var(--mem-ink)" opacity="0.09" />
          {/* Tiny ink stars nearby */}
          <path d="M12 18 L14 23 L19 25 L14 27 L12 32 L10 27 L5 25 L10 23 Z" fill="var(--mem-ink)" opacity="0.35" />
          <circle cx="84" cy="24" r="1.4" fill="var(--mem-ink)" opacity="0.4" />
          <circle cx="88" cy="46" r="1.1" fill="var(--mem-ink)" opacity="0.35" />
        </svg>
      </div>

      {/* 4 Proper Multi-Silhouette Flapping Ink Crows (varied sizes & parallax arcs) */}
      {[
        { cls: "crow-fly-1", top: 26, left: 260, size: 38, op: 0.85 },
        { cls: "crow-fly-2", top: 72, left: 610, size: 28, op: 0.68 },
        { cls: "crow-fly-3", top: -6, left: 860, size: 32, op: 0.78 },
        { cls: "crow-fly-4", top: 44, left: 1090, size: 22, op: 0.56 },
      ].map((c, ci) => (
        <svg
          key={ci}
          width={c.size}
          height={c.size * 0.55}
          viewBox="0 0 44 24"
          className={`${c.cls} absolute overflow-visible`}
          style={{ top: c.top, left: c.left, opacity: c.op }}
        >
          <path
            className="crow-wing"
            d="M2 13 C7 4, 14 3, 21 12 C23 11, 25 11, 27 12 C32 4, 38 4, 42 13 C36 10, 31 12, 26 16 C23 18, 21 18, 18 16 C13 12, 8 10, 2 13 Z"
            fill="var(--mem-ink)"
          />
          <circle cx="23" cy="14" r="2.2" fill="var(--mem-ink)" />
          <path d="M25 14 L29 13.2" stroke="var(--mem-ink)" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      ))}

      {/* Softly feathered rolling hills — all 4 edges dissolve seamlessly into the canvas! */}
      <div
        className="pointer-events-none absolute -left-32 -right-24 -bottom-16 h-[390px]"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%), linear-gradient(to top, transparent 0%, black 22%, black 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%), linear-gradient(to top, transparent 0%, black 22%, black 100%)",
          maskComposite: "intersect",
          WebkitMaskComposite: "source-in",
        }}
      >
        {/* Back Hill Ridge (distant, misty, lighter) */}
        <svg
          viewBox="0 0 1620 220"
          preserveAspectRatio="none"
          className="absolute bottom-[132px] inset-x-0 w-full h-[220px]"
        >
          <path
            d="M0 155 C210 60, 420 120, 680 78 C950 34, 1210 132, 1620 58 L1620 220 L0 220 Z"
            fill="var(--cem-hill-bg)"
            opacity="0.72"
          />
          <path
            d="M0 155 C210 60, 420 120, 680 78 C950 34, 1210 132, 1620 58"
            fill="none"
            stroke="var(--mem-horizon)"
            strokeWidth="1.6"
            opacity="0.5"
          />
        </svg>

        {/* Midground Hill Ridge */}
        <svg
          viewBox="0 0 1620 200"
          preserveAspectRatio="none"
          className="absolute bottom-[56px] inset-x-0 w-full h-[200px]"
        >
          <path
            d="M0 112 C280 58, 520 130, 820 84 C1120 42, 1340 120, 1620 72 L1620 200 L0 200 Z"
            fill="var(--cem-hill-mid)"
            opacity="0.86"
          />
          <path
            d="M0 112 C280 58, 520 130, 820 84 C1120 42, 1340 120, 1620 72"
            fill="none"
            stroke="var(--mem-horizon)"
            strokeWidth="2.0"
            opacity="0.65"
          />
        </svg>

        {/* Foreground Hill Ridge with Crosshatched Soil + Grass */}
        <svg
          viewBox="0 0 1620 140"
          preserveAspectRatio="none"
          className="absolute bottom-0 inset-x-0 w-full h-[140px]"
        >
          <path
            d="M0 64 C240 24, 480 86, 760 46 C1040 12, 1300 76, 1620 36 L1620 140 L0 140 Z"
            fill="var(--cem-hill-fg)"
          />
          <path
            d="M0 64 C240 24, 480 86, 760 46 C1040 12, 1300 76, 1620 36"
            fill="none"
            stroke="var(--mem-horizon)"
            strokeWidth="2.2"
            opacity="0.72"
          />
          <path
            d="M120 72 L138 92 M148 76 L160 96 M420 76 L432 98 M690 66 L706 86 M980 58 L992 80 M1220 68 L1236 88 M1400 62 L1412 84"
            stroke="var(--mem-horizon)"
            strokeWidth="1.2"
            opacity="0.32"
          />
        </svg>
      </div>

      {/* Gnarled Dead Tree — deep obsidian silhouette with subtle rim stroke in Dark Mode! */}
      <svg
        width="300"
        height="480"
        viewBox="0 0 300 480"
        className="absolute -left-28 top-10 overflow-visible z-20"
      >
        <path
          d="M52 462 C88 430, 98 370, 92 292 C86 226, 62 172, 42 126 C52 152, 76 190, 96 208 C108 172, 132 122, 174 88 C144 128, 124 170, 118 214 C156 186, 206 168, 256 194 C202 186, 158 202, 124 234 C118 290, 126 368, 158 456 C132 436, 112 432, 92 444 C76 436, 66 446, 52 462 Z"
          fill="var(--cem-tree-fill)"
          stroke="var(--cem-tree-stroke)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M90 248 C58 218, 28 214, 10 232 M176 186 C192 154, 212 132, 236 128 M136 130 C138 100, 150 74, 168 58 M62 162 C44 146, 26 142, 14 150"
          fill="none"
          stroke="var(--cem-tree-stroke)"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        {/* Ornate caged lantern on wrought-iron chain */}
        <g className="lantern-sway" style={{ transformOrigin: "238px 189px" }}>
          <path d="M238 189 L238 220" stroke="var(--cem-tree-stroke)" strokeWidth="1.8" strokeDasharray="3 2" />
          <circle cx="238" cy="236" r="42" fill="var(--cem-lantern)" opacity="0.24" />
          <circle cx="238" cy="236" r="20" fill="var(--cem-lantern)" opacity="0.42" />
          <path d="M227 222 H249 L246 250 H230 Z" fill="#fef3c7" stroke="#1b1e24" strokeWidth="1.8" />
          <path d="M225 222 L238 214 L251 222 Z" fill="#1b1e24" />
          <path d="M233 222 V250 M243 222 V250" stroke="#1b1e24" strokeWidth="1.1" />
          <path d="M238 229 Q243 237 238 244 Q233 237 238 229 Z" fill="#f59e0b" />
        </g>
      </svg>

      {/* Low-lying drifting ground fog ribbon */}
      <div
        className="fog-drift absolute -inset-x-16 bottom-6 h-[110px] rounded-full blur-2xl opacity-70 z-20"
        style={{
          background:
            "radial-gradient(ellipse at 50% 60%, var(--cem-mist) 0%, transparent 72%)",
        }}
      />

      {/* Detailed Wrought-Iron Gate Posts & Spearhead Fence Pickets (bottom-left) */}
      <svg width="240" height="145" viewBox="0 0 240 145" className="absolute -left-10 bottom-2 opacity-80 z-30">
        <path d="M18 140 L20 28 M30 140 L28 28 M16 28 H32 L24 10 Z" fill="var(--mem-ink)" stroke="var(--mem-ink)" strokeWidth="1.5" />
        {[56, 82, 110, 138, 166].map((x, i) => {
          const lean = i % 2 === 0 ? -3 : 4;
          const topY = 54 + (i % 3) * 8;
          return (
            <g key={x}>
              <path d={`M${x} 140 L${x + lean} ${topY}`} stroke="var(--mem-ink)" strokeWidth="2.4" strokeLinecap="round" />
              <path d={`M${x + lean} ${topY - 12} L${x + lean - 5} ${topY + 2} L${x + lean + 5} ${topY + 2} Z`} fill="var(--mem-ink)" />
            </g>
          );
        })}
        <path d="M26 78 Q98 70 176 86 M26 112 Q98 106 176 118" stroke="var(--mem-ink)" strokeWidth="2.4" fill="none" />
      </svg>

      {/* Flickering Ground Candles & Resting Skull in foreground grass */}
      <svg width="96" height="62" viewBox="0 0 96 62" className="absolute right-8 bottom-3 opacity-85 z-30">
        <path d="M12 52 L64 38 M14 38 L64 52" stroke="var(--mem-ink)" strokeWidth="3.6" strokeLinecap="round" />
        <path d="M26 30 C26 14, 52 14, 52 30 C52 35, 48 39, 44 40 V45 H34 V40 C30 39, 26 35, 26 30 Z" fill="var(--mem-stone)" stroke="var(--mem-ink)" strokeWidth="1.9" />
        <circle cx="34" cy="29" r="2.8" fill="var(--mem-ink)" />
        <circle cx="44" cy="29" r="2.8" fill="var(--mem-ink)" />
        <path d="M38 33 L39 36 L40 33" stroke="var(--mem-ink)" strokeWidth="1.2" fill="none" />
        {/* Tiny ground candle */}
        <rect x="74" y="28" width="9" height="22" rx="1" fill="#fef3c7" stroke="var(--mem-ink)" strokeWidth="1.5" />
        <circle cx="78.5" cy="21" r="9" fill="#f59e0b" opacity="0.24" />
        <path d="M78.5 27 Q82 21 78.5 16 Q75 21 78.5 27 Z" fill="#f59e0b" />
      </svg>
    </div>
  );
}

/** Aged Parchment Autopsy Scroll (shared with /admin preview AND mobile bottom sheet!) */
export function GraveyardJourneyCard({
  item,
  onReadFull,
  onRespect,
  onJumpProject,
  onClose,
  floatActive,
  className = "",
}: {
  item: GraveyardItem;
  onReadFull?: () => void;
  onRespect?: (e: React.MouseEvent) => void;
  onJumpProject?: () => void;
  onClose?: () => void;
  floatActive?: boolean;
  className?: string;
}) {
  const st = STATUS_STYLES[item.status] || STATUS_STYLES.SUNSET;
  const stages = [
    { dot: "●", label: "SPARK", text: item.journey?.spark || "", dotColor: "#64748b", bg: "transparent", ink: "var(--mem-ink)" },
    { dot: "●", label: "PEAK", text: item.journey?.peak || "", dotColor: "#16a34a", bg: "transparent", ink: "var(--mem-ink)" },
    { dot: "✕", label: "CAUSE OF DEATH", text: item.journey?.failure || "", dotColor: "#b91c1c", bg: "var(--mem-fail-bg)", ink: "var(--mem-fail-ink)" },
    { dot: "✦", label: "LESSON", text: item.journey?.lesson || "", dotColor: "#d97706", bg: "var(--mem-lesson-bg)", ink: "var(--mem-lesson-ink)" },
  ].filter((s) => s.text.trim().length > 0);

  return (
    <div
      className={`relative w-full max-w-[440px] rounded-[12px] border-2 p-5 shadow-[0_26px_60px_-10px_rgba(0,0,0,0.52)] ${className}`}
      style={{
        backgroundColor: "var(--mem-card)",
        borderColor: "var(--mem-stone-border)",
        color: "var(--mem-ink)",
      }}
    >
      {/* Wax seal stamp cleanly inside corner so overflow-y-auto never clips it! */}
      <div
        className="pointer-events-none absolute top-2.5 left-2.5 w-8 h-8 rounded-full border-2 border-[#7f1d1d] bg-[#b91c1c] text-[#fef2f2] flex items-center justify-center font-mono text-[8.5px] font-bold shadow-md -rotate-12 z-10"
        aria-hidden="true"
      >
        RIP
      </div>

      <div className="flex items-start justify-between gap-2 pb-3 border-b border-dashed pl-10" style={{ borderColor: "var(--mem-stone-border)" }}>
        <div className="min-w-0">
          <div className="font-marker text-3xl leading-none truncate">{item.name}</div>
          {item.lifespan && item.lifespan.toLowerCase() !== "archived" && (
            <div className="font-mono text-[9.5px] opacity-60 mt-1">{item.lifespan}</div>
          )}
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <span
            className="px-2 py-0.5 rounded-full font-mono text-[8px] font-bold border inline-flex items-center gap-1"
            style={{ backgroundColor: st.bg, color: st.color, borderColor: st.border }}
          >
            {st.sprout && <Sprout className="w-2.5 h-2.5 text-[#16a34a]" />}
            {st.label}
          </span>
          {onClose && (
            <button
              type="button"
              data-clickable="true"
              onClick={onClose}
              aria-label="Close autopsy scroll"
              className="w-7 h-7 rounded border flex items-center justify-center hover:opacity-75"
              style={{ borderColor: "var(--mem-stone-border)" }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {item.mediaUrl && (
        <div className="mt-3 rounded-md overflow-hidden border" style={{ borderColor: "var(--mem-stone-border)" }}>
          <img src={item.mediaUrl} alt={item.name} loading="lazy" decoding="async" className="w-full h-36 object-cover object-top" />
        </div>
      )}

      {stages.length > 0 && (
        <div className="relative py-3.5 pl-5 space-y-2.5">
          <div
            className="pointer-events-none absolute left-[7px] top-5 bottom-5 border-l border-dashed opacity-45"
            style={{ borderColor: "var(--mem-ink)" }}
          />
          {stages.map((s) => (
            <div key={s.label} className="relative">
              <span className="absolute -left-[19px] top-1.5 text-[10px] font-bold leading-none w-3.5 text-center" style={{ color: s.dotColor }}>
                {s.dot}
              </span>
              <div className="px-3 py-2 rounded-md text-[14px] leading-snug" style={{ backgroundColor: s.bg, color: s.ink }}>
                <div className="font-mono text-[8.5px] font-bold tracking-wider uppercase opacity-75 mb-0.5">{s.label}</div>
                <div>{s.text}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-dashed" style={{ borderColor: "var(--mem-stone-border)" }}>
        <div className="flex items-center gap-1.5">
          {onReadFull && item.fullStory?.trim() && (
            <button
              type="button"
              data-clickable="true"
              onClick={onReadFull}
              className="px-3 py-1.5 rounded font-mono text-[10px] font-bold border transition hover:opacity-85"
              style={{ backgroundColor: "var(--mem-ink)", color: "var(--mem-card)", borderColor: "var(--mem-ink)" }}
            >
              Read Full Story
            </button>
          )}
          {item.repoUrl && (
            <a
              data-clickable="true"
              href={item.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="px-2.5 py-1.5 rounded font-mono text-[10px] font-bold border inline-flex items-center gap-0.5 hover:opacity-80"
              style={{ borderColor: "var(--mem-stone-border)", color: "var(--mem-ink)" }}
            >
              Visit <ArrowUpRight className="w-3 h-3" />
            </a>
          )}
        </div>

        {onRespect && (
          <button
            type="button"
            data-clickable="true"
            onClick={onRespect}
            className="relative px-3 py-1.5 rounded font-mono text-[10px] font-bold border transition hover:scale-105"
            style={{ backgroundColor: "var(--mem-lesson-bg)", color: "var(--mem-lesson-ink)", borderColor: "var(--mem-stone-border)" }}
          >
            [F] Pay Respects ({item.respects || 0})
            {floatActive && (
              <span className="ghost-float pointer-events-none absolute -top-4 left-1/2 flex items-center gap-0.5 whitespace-nowrap">
                <svg width="16" height="18" viewBox="0 0 16 18">
                  <path d="M2 16 V8 C2 3 14 3 14 8 V16 L11 13 L8 16 L5 13 Z" fill="#fef9c3" stroke="#141413" strokeWidth="1.2" />
                  <circle cx="6" cy="8" r="1" fill="#141413" />
                  <circle cx="10" cy="8" r="1" fill="#141413" />
                </svg>
                <span className="font-marker text-xl text-[#dc2626]">+1</span>
              </span>
            )}
          </button>
        )}
      </div>

      {item.successorProjectId && onJumpProject && (
        <button
          type="button"
          data-clickable="true"
          onClick={onJumpProject}
          className="mt-2.5 w-full text-left font-mono text-[10px] font-bold text-[#d97706] inline-flex items-center gap-1 hover:underline"
        >
          See What It Became ({item.successorLabel || item.successorProjectId}) →
        </button>
      )}
    </div>
  );
}

/**
 * Atmospheric Ink-Etching Cemetery — Public Whiteboard Zone.
 */
export function ProjectGraveyard({
  items,
  onRespect,
  onJumpProject,
  onHoverNode,
  originX = 4560,
  originY = 3680,
}: {
  items: GraveyardItem[];
  onRespect: (id: string) => void;
  onJumpProject?: (projectId: string) => void;
  onHoverNode?: (id: string | null) => void;
  originX?: number;
  originY?: number;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeAutopsy, setActiveAutopsy] = useState<GraveyardItem | null>(null);
  const [activeStory, setActiveStory] = useState<GraveyardItem | null>(null);
  const [floatId, setFloatId] = useState<string | null>(null);

  const publicItems = items.filter((g) => !g.isDraft);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveStory(null);
        setActiveAutopsy(null);
        setHoveredId(null);
      } else if (e.key.toLowerCase() === "f" && (activeStory || activeAutopsy)) {
        const target = activeStory || activeAutopsy;
        if (target) {
          setFloatId(target.id);
          onRespect(target.id);
          window.setTimeout(() => setFloatId((cur) => (cur === target.id ? null : cur)), 950);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeAutopsy, activeStory, onRespect]);

  const handleRespect = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFloatId(id);
    onRespect(id);
    window.setTimeout(() => setFloatId((cur) => (cur === id ? null : cur)), 950);
  };

  // Dynamic organic layout supporting 1 to 30+ stones with zero overlaps!
  const gLayout = computeGraveyardLayout(publicItems.length);
  const stonePositions = gLayout.positions;
  const ORIGIN_X = originX;
  const ORIGIN_Y = originY;

  return (
    <>
      <style jsx>{`
        @keyframes ghostFloat {
          0% { transform: translate(-50%, 0) scale(0.95); opacity: 1; }
          100% { transform: translate(-50%, -44px) scale(1.2); opacity: 0; }
        }
        @keyframes lanternSway {
          0%, 100% { transform: rotate(-4.5deg); }
          50% { transform: rotate(4.5deg); }
        }
        @keyframes fogDrift {
          0%, 100% { transform: translateX(-18px); opacity: 0.6; }
          50% { transform: translateX(24px); opacity: 0.85; }
        }
        @keyframes crowArc1 {
          0% { transform: translate(0, 0); }
          50% { transform: translate(92px, -16px); }
          100% { transform: translate(0, 0); }
        }
        @keyframes crowArc2 {
          0% { transform: translate(0, 0); }
          50% { transform: translate(-110px, -14px); }
          100% { transform: translate(0, 0); }
        }
        @keyframes crowFlap {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(0.3); }
        }
        .crow-fly-1 { animation: crowArc1 13s ease-in-out infinite; }
        .crow-fly-2 { animation: crowArc2 16s ease-in-out infinite; }
        .crow-fly-3 { animation: crowArc1 19s ease-in-out infinite reverse; }
        .crow-fly-4 { animation: crowArc2 11.5s ease-in-out infinite; }
        .crow-wing { transform-origin: center; animation: crowFlap 0.6s ease-in-out infinite; }
        .ghost-float { animation: ghostFloat 0.9s ease-out forwards; }
        .lantern-sway { animation: lanternSway 4.2s ease-in-out infinite; }
        .fog-drift { animation: fogDrift 11s ease-in-out infinite; }
      `}</style>

      <div
        className="absolute"
        style={{
          left: ORIGIN_X,
          top: ORIGIN_Y,
          width: gLayout.width,
          height: gLayout.height,
        }}
      >
        {/* Clear unobstructed title safely ABOVE moon, crows & tree */}
        <div
          className="absolute -top-14 left-12 right-12 text-center font-marker text-3xl sm:text-4xl pointer-events-none z-30"
          style={{ color: "var(--mem-ink)" }}
        >
          here lie ideas i killed, paused &amp; learned from
        </div>

        <CemeteryAtmosphere />

        {/* Planted Crooked Headstones */}
        {publicItems.map((g, idx) => {
          const isHovered = hoveredId === g.id;
          const pt = stonePositions[idx] || {
            x: 185 + (idx % 4) * 265,
            y: 255 + Math.floor(idx / 4) * 145,
            r: g.rotate,
            z: 20,
          };
          return (
            <button
              key={g.id}
              type="button"
              data-clickable="true"
              onMouseEnter={() => {
                setHoveredId(g.id);
                onHoverNode?.(g.id);
              }}
              onMouseLeave={() => {
                setHoveredId((cur) => (cur === g.id ? null : cur));
                onHoverNode?.(null);
              }}
              onClick={(e) => {
                e.stopPropagation();
                if (hasJourneyNotes(g)) {
                  setActiveAutopsy(g);
                } else if (g.repoUrl) {
                  window.open(g.repoUrl, "_blank", "noopener,noreferrer");
                }
              }}
              style={{
                left: pt.x,
                top: pt.y,
                transform: `rotate(${isHovered ? 0 : pt.r}deg) translateY(${isHovered ? -8 : 0}px)`,
                zIndex: isHovered ? 60 : pt.z,
              }}
              className="group absolute text-left cursor-pointer transition-all duration-300"
            >
              <GraveyardMarkerPreview item={g} variant={idx} planted />
            </button>
          );
        })}

        {/* Single faint dashed reserved plot tucked cleanly clear on right edge */}
        <div
          className="absolute w-[166px] h-[146px] rounded-t-[68px] border border-dashed flex flex-col items-center justify-center p-3 text-center pointer-events-none opacity-45 z-20"
          style={{
            left: gLayout.width - 210,
            top: gLayout.height - 252,
            borderColor: "var(--mem-stone-border)",
            color: "var(--mem-muted)",
            transform: "rotate(3.5deg)",
          }}
        >
          <span className="font-marker text-xl leading-tight">next plot reserved</span>
        </div>
      </div>

      {/* Zero-Overlap Centered Autopsy Scroll Modal (portaled above board transform!) */}
      {activeAutopsy && typeof document !== "undefined" && createPortal(
        <div
          data-clickable="true"
          className="fixed inset-0 z-[96] bg-black/55 backdrop-blur-sm p-4 flex items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveAutopsy(null);
          }}
        >
          <GraveyardJourneyCard
            item={items.find((x) => x.id === activeAutopsy.id) || activeAutopsy}
            floatActive={floatId === activeAutopsy.id}
            onClose={() => setActiveAutopsy(null)}
            onReadFull={() => {
              setActiveStory(activeAutopsy);
              setActiveAutopsy(null);
            }}
            onRespect={(e) => handleRespect(e, activeAutopsy.id)}
            onJumpProject={
              activeAutopsy.successorProjectId
                ? () => {
                    const target = activeAutopsy.successorProjectId!;
                    setActiveAutopsy(null);
                    onJumpProject?.(target);
                  }
                : undefined
            }
          />
        </div>,
        document.body
      )}

      {/* Full Post-Mortem Story Modal (portaled above board transform!) */}
      {activeStory && typeof document !== "undefined" && createPortal(
        <div
          data-clickable="true"
          className="fixed inset-0 z-[98] bg-black/60 backdrop-blur-sm p-4 flex items-center justify-center"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveStory(null);
          }}
        >
          <div
            className="w-full max-w-lg max-h-[88vh] overflow-y-auto sleek-scroll rounded-[14px] border-2 p-6 space-y-4 shadow-2xl"
            style={{
              backgroundColor: "var(--mem-card)",
              borderColor: "var(--mem-stone-border)",
              color: "var(--mem-ink)",
            }}
          >
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-dashed" style={{ borderColor: "var(--mem-stone-border)" }}>
              <div>
                <div className="font-mono text-[9.5px] uppercase tracking-widest opacity-60">
                  post-mortem {activeStory.lifespan && activeStory.lifespan !== "archived" ? `· ${activeStory.lifespan}` : ""}
                </div>
                <h3 className="font-marker text-4xl leading-none mt-1">{activeStory.name}</h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveStory(null)}
                className="w-8 h-8 rounded border flex items-center justify-center hover:opacity-75"
                style={{ borderColor: "var(--mem-stone-border)" }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeStory.mediaUrl && (
              <div className="rounded-lg overflow-hidden border" style={{ borderColor: "var(--mem-stone-border)" }}>
                <img src={activeStory.mediaUrl} alt={activeStory.name} className="w-full h-auto object-cover" />
              </div>
            )}

            <p className="text-sm leading-relaxed opacity-90 whitespace-pre-line">
              {activeStory.fullStory}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={(e) => handleRespect(e, activeStory.id)}
                className="px-4 py-2 rounded font-mono text-xs font-bold border"
                style={{ backgroundColor: "var(--mem-lesson-bg)", color: "var(--mem-lesson-ink)", borderColor: "var(--mem-stone-border)" }}
              >
                [F] Pay Respects (
                {items.find((x) => x.id === activeStory.id)?.respects ?? activeStory.respects}
                )
              </button>
              <div className="flex items-center gap-2">
                {activeStory.repoUrl && (
                  <a
                    href={activeStory.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-2 rounded font-mono text-xs border inline-flex items-center gap-1 hover:opacity-80"
                    style={{ borderColor: "var(--mem-stone-border)" }}
                  >
                    Visit <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setActiveStory(null)}
                  className="px-4 py-2 rounded font-mono text-xs font-bold"
                  style={{ backgroundColor: "var(--mem-ink)", color: "var(--mem-card)" }}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
