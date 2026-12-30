"use client";

import { useState } from "react";
import { Crosshair, X } from "lucide-react";
import { TapeStrip } from "./BoardProps";
import { RoughBox } from "./RoughPrimitives";

export interface UsedInLink {
  label: string;
  targetType: "project" | "zone";
  targetId: string;
}

export interface ArmoryWeapon {
  id: string;
  name: string;
  weapon: string;
  weaponClass: "FULL-STACK / CORE" | "BACKEND" | "FRONTEND" | "SYSTEMS" | "AI / DATA" | "PAYMENTS" | "INFRA";
  learnedFrom: string;
  usedIn: UsedInLink[];
  accent: string;
  svg: React.ReactNode;
}

const ARMORY_ITEMS: ArmoryWeapon[] = [
  {
    id: "ts",
    name: "TypeScript",
    weapon: "Katana",
    weaponClass: "FULL-STACK / CORE",
    learnedFrom: "100xDevs Cohort 3.0 & Production @ The Double.AI",
    usedIn: [
      { label: "Wakeup", targetType: "project", targetId: "wakeup" },
      { label: "The Double.AI", targetType: "zone", targetId: "experience" },
      { label: "Dakhbar", targetType: "project", targetId: "dakhbar" },
      { label: "SyncSpace", targetType: "project", targetId: "syncspace" },
    ],
    accent: "#2563eb",
    svg: (
      <svg width="64" height="36" viewBox="0 0 64 36">
        <path d="M8 26 L48 6 L56 5 L50 11 L14 29 Z" fill="#e4e4e7" stroke="#141413" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M12 22 L16 32" stroke="#141413" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M4 30 L13 26" stroke="#2563eb" strokeWidth="4.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "next",
    name: "Next.js",
    weapon: "Railgun",
    weaponClass: "FRONTEND",
    learnedFrom: "Building Wakeup, Dakhbar & InTheBox (3D customizer)",
    usedIn: [
      { label: "Wakeup", targetType: "project", targetId: "wakeup" },
      { label: "Dakhbar", targetType: "project", targetId: "dakhbar" },
      { label: "InTheBox", targetType: "zone", targetId: "experience" },
    ],
    accent: "#141413",
    svg: (
      <svg width="64" height="36" viewBox="0 0 64 36">
        <rect x="6" y="12" width="44" height="10" rx="2" fill="#27272a" stroke="#141413" strokeWidth="1.9" />
        <path d="M50 14 H60 V20 H50" fill="#fde047" stroke="#141413" strokeWidth="1.6" />
        <path d="M14 22 L10 31 H18 L20 22" fill="#52525b" stroke="#141413" strokeWidth="1.7" />
        <rect x="22" y="8" width="14" height="4" fill="#dc2626" stroke="#141413" strokeWidth="1.3" />
      </svg>
    ),
  },
  {
    id: "node",
    name: "Node.js",
    weapon: "Engine Wrench",
    weaponClass: "BACKEND",
    learnedFrom: "100xDevs Cohort 3.0 & Production @ The Double.AI",
    usedIn: [
      { label: "Wakeup", targetType: "project", targetId: "wakeup" },
      { label: "TheDailyDev", targetType: "project", targetId: "thedailydev" },
      { label: "Drift-Chat", targetType: "project", targetId: "drift" },
      { label: "The Double.AI", targetType: "zone", targetId: "experience" },
    ],
    accent: "#15803d",
    svg: (
      <svg width="58" height="36" viewBox="0 0 58 36">
        <path d="M16 14 H42 L47 9 C52 12 52 24 47 27 L42 22 H16 L11 27 C6 24 6 12 11 9 Z" fill="#dcfce7" stroke="#141413" strokeWidth="2" strokeLinejoin="round" />
        <path d="M21 18 H37" stroke="#15803d" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "postgres",
    name: "PostgreSQL",
    weapon: "Heavy Shield",
    weaponClass: "BACKEND",
    learnedFrom: "Chitkara DBMS + Building Dakhbar & TheDailyDev",
    usedIn: [
      { label: "Dakhbar", targetType: "project", targetId: "dakhbar" },
      { label: "TheDailyDev", targetType: "project", targetId: "thedailydev" },
      { label: "Wakeup", targetType: "project", targetId: "wakeup" },
      { label: "SyncSpace", targetType: "project", targetId: "syncspace" },
    ],
    accent: "#1d4ed8",
    svg: (
      <svg width="46" height="44" viewBox="0 0 46 44">
        <path d="M23 4 L39 10 V23 C39 33 29 39 23 41 C17 39 7 33 7 23 V10 Z" fill="#dbeafe" stroke="#141413" strokeWidth="2.1" strokeLinejoin="round" />
        <path d="M23 11 V33 M14 20 H32" stroke="#1d4ed8" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "mongo",
    name: "MongoDB",
    weapon: "War Drum",
    weaponClass: "BACKEND",
    learnedFrom: "Production @ The Double.AI (persona & ledger docs)",
    usedIn: [
      { label: "The Double.AI", targetType: "zone", targetId: "experience" },
    ],
    accent: "#16a34a",
    svg: (
      <svg width="44" height="44" viewBox="0 0 44 44">
        <path d="M22 5 C30 14 33 24 22 38 C11 24 14 14 22 5 Z" fill="#bbf7d0" stroke="#141413" strokeWidth="2" />
        <path d="M22 10 V36" stroke="#15803d" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "redis",
    name: "Redis",
    weapon: "Flashbang",
    weaponClass: "SYSTEMS",
    learnedFrom: "100xDevs Cohort 3.0 + BullMQ queues in Dakhbar",
    usedIn: [
      { label: "Dakhbar", targetType: "project", targetId: "dakhbar" },
      { label: "Wakeup", targetType: "project", targetId: "wakeup" },
    ],
    accent: "#dc2626",
    svg: (
      <svg width="40" height="44" viewBox="0 0 40 44">
        <rect x="12" y="13" width="16" height="24" rx="5" fill="#fee2e2" stroke="#141413" strokeWidth="2" />
        <path d="M12 22 H28 M12 28 H28" stroke="#dc2626" strokeWidth="2" />
        <path d="M16 13 V7 H24 V13" fill="#52525b" stroke="#141413" strokeWidth="1.8" />
        <circle cx="28" cy="8" r="3" fill="none" stroke="#141413" strokeWidth="1.7" />
      </svg>
    ),
  },
  {
    id: "pgvector",
    name: "pgvector",
    weapon: "Thermal Scope",
    weaponClass: "AI / DATA",
    learnedFrom: "Docs + First-Principles while building Dakhbar v2",
    usedIn: [
      { label: "Dakhbar", targetType: "project", targetId: "dakhbar" },
    ],
    accent: "#ea580c",
    svg: (
      <svg width="62" height="36" viewBox="0 0 62 36">
        <rect x="8" y="12" width="46" height="12" rx="3" fill="#ffedd5" stroke="#141413" strokeWidth="2" />
        <circle cx="52" cy="18" r="7" fill="#fb923c" stroke="#141413" strokeWidth="2" />
        <circle cx="52" cy="18" r="2.5" fill="#fef08a" />
        <path d="M22 12 V7 M40 12 V7" stroke="#141413" strokeWidth="2.4" />
      </svg>
    ),
  },
  {
    id: "yjs",
    name: "Yjs CRDT",
    weapon: "Grappling Hook",
    weaponClass: "SYSTEMS",
    learnedFrom: "CRDT papers + Building SyncSpace from scratch",
    usedIn: [
      { label: "SyncSpace", targetType: "project", targetId: "syncspace" },
    ],
    accent: "#16a34a",
    svg: (
      <svg width="54" height="42" viewBox="0 0 54 42">
        <path d="M27 6 L27 30 M11 22 C11 10 27 6 27 6 C27 6 43 10 43 22" fill="none" stroke="#141413" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M8 22 L12 18 L15 24 M46 22 L42 18 L39 24" fill="#16a34a" stroke="#141413" strokeWidth="1.4" />
        <path d="M27 30 Q18 39 10 35" fill="none" stroke="#16a34a" strokeWidth="2.2" strokeDasharray="3 3" />
      </svg>
    ),
  },
  {
    id: "webrtc",
    name: "WebRTC",
    weapon: "Comms Rig",
    weaponClass: "SYSTEMS",
    learnedFrom: "100xDevs + Building Drift-Chat P2P rooms",
    usedIn: [
      { label: "Drift-Chat", targetType: "project", targetId: "drift" },
      { label: "The Double.AI", targetType: "zone", targetId: "experience" },
    ],
    accent: "#0d9488",
    svg: (
      <svg width="48" height="44" viewBox="0 0 48 44">
        <rect x="13" y="16" width="22" height="23" rx="3" fill="#ccfbf1" stroke="#141413" strokeWidth="2" />
        <path d="M18 16 V5 M30 16 V10" stroke="#141413" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="24" cy="24" r="4" fill="#0d9488" stroke="#141413" strokeWidth="1.5" />
        <path d="M18 33 H30" stroke="#141413" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "razorpay",
    name: "Razorpay & PayPal",
    weapon: "Vault Key",
    weaponClass: "PAYMENTS",
    learnedFrom: "Production @ The Double.AI (webhooks & payouts)",
    usedIn: [
      { label: "The Double.AI", targetType: "zone", targetId: "experience" },
    ],
    accent: "#0369a1",
    svg: (
      <svg width="54" height="36" viewBox="0 0 54 36">
        <circle cx="17" cy="18" r="10" fill="#fef08a" stroke="#141413" strokeWidth="2" />
        <circle cx="17" cy="18" r="4" fill="#fff" stroke="#141413" strokeWidth="1.5" />
        <path d="M27 18 H49 M41 18 V26 M47 18 V24" stroke="#141413" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    id: "composio",
    name: "Composio",
    weapon: "Toolbelt",
    weaponClass: "AI / DATA",
    learnedFrom: "Production @ The Double.AI (Sheets & agent tools)",
    usedIn: [
      { label: "The Double.AI", targetType: "zone", targetId: "experience" },
    ],
    accent: "#9333ea",
    svg: (
      <svg width="62" height="36" viewBox="0 0 62 36">
        <path d="M5 17 H57" stroke="#141413" strokeWidth="4" strokeLinecap="round" />
        {[12, 26, 40].map((x) => (
          <rect key={x} x={x} y="14" width="11" height="14" rx="2" fill="#f3e8ff" stroke="#141413" strokeWidth="1.8" />
        ))}
        <rect x="28" y="13" width="6" height="6" fill="#fde047" stroke="#141413" strokeWidth="1.3" />
      </svg>
    ),
  },
  {
    id: "docker",
    name: "Docker",
    weapon: "Ammo Crate",
    weaponClass: "INFRA",
    learnedFrom: "100xDevs Cohort 3.0 & Self-Hosting Stacks",
    usedIn: [
      { label: "TheDailyDev", targetType: "project", targetId: "thedailydev" },
      { label: "Dakhbar", targetType: "project", targetId: "dakhbar" },
    ],
    accent: "#0284c7",
    svg: (
      <svg width="56" height="40" viewBox="0 0 56 40">
        <rect x="7" y="11" width="42" height="23" rx="2" fill="#e0f2fe" stroke="#141413" strokeWidth="2" />
        <path d="M7 19 H49 M17 11 V34 M28 11 V34 M39 11 V34" stroke="#0284c7" strokeWidth="1.8" />
        <path d="M21 7 H35" stroke="#141413" strokeWidth="2.6" strokeLinecap="round" />
      </svg>
    ),
  },
];

/**
 * Engineer's Armory / Weaponry Pegboard.
 * Hover or tap any weapon to see:
 *  - Used In (clickable pills firing Spider-Man web-pull straight to that project/zone!)
 *  - Where I Learned It
 */
export function TechArmory({
  autoItems,
  onJump,
}: {
  autoItems?: {
    id: string;
    name: string;
    codename: string;
    weaponClass: string;
    learnedAt: string;
    usedIn: string[];
    accent: string;
  }[];
  onJump?: (link: UsedInLink) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const items: ArmoryWeapon[] =
    autoItems && autoItems.length > 0
      ? autoItems.map((ai) => {
          const base = ARMORY_ITEMS.find((b) => b.id === ai.id);
          return {
            id: ai.id,
            name: ai.name,
            weapon: ai.codename,
            weaponClass: (ai.weaponClass as ArmoryWeapon["weaponClass"]) || "BACKEND",
            learnedFrom: ai.learnedAt,
            usedIn: ai.usedIn.map((lbl) => ({
              label: lbl,
              targetType: "zone" as const,
              targetId: "projects",
            })),
            accent: ai.accent,
            svg:
              base?.svg || (
                <svg width="44" height="36" viewBox="0 0 44 36">
                  <rect x="6" y="8" width="32" height="20" rx="4" fill="#f4f4f0" stroke="#141413" strokeWidth="2" />
                  <circle cx="22" cy="18" r="5" fill={ai.accent} stroke="#141413" strokeWidth="1.5" />
                </svg>
              ),
          };
        })
      : ARMORY_ITEMS;

  const active = items.find((w) => w.id === (selectedId || hoveredId)) || null;

  return (
    <div
      data-clickable="true"
      className="relative w-[610px] max-w-[94vw] p-5 bg-[#f6f1e6] border-2 border-[#141413] studio-widget"
      style={{
        transform: "rotate(-1.6deg)",
        backgroundImage: "radial-gradient(rgba(20,20,19,0.22) 1.5px, transparent 1.5px)",
        backgroundSize: "18px 18px",
        boxShadow: "10px 10px 0 rgba(20,20,19,0.22)",
      }}
    >
      <TapeStrip rotate={-6} width={68} className="absolute -top-3 left-8 z-20" />
      <TapeStrip rotate={8} width={60} className="absolute -top-3 right-10 z-20" />
      <RoughBox width={610} height={385} seed={688} stroke="#141413" strokeWidth={2.2} className="absolute inset-0 pointer-events-none" />

      <div className="relative z-10 flex items-baseline justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-[#dc2626]" />
          <span className="font-marker text-3xl leading-none text-[#141413]">
            the armory · weaponry rack
          </span>
        </div>
        <span className="font-mono text-[9px] text-[#141413]/55">
          tap gear · click project pills to web-pull
        </span>
      </div>

      {/* Pegboard Grid (6×2) */}
      <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {items.map((item, idx) => {
          const isOpen = (selectedId || hoveredId) === item.id;
          return (
            <button
              key={item.id}
              type="button"
              data-clickable="true"
              onMouseEnter={() => setHoveredId(item.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => setSelectedId((prev) => (prev === item.id ? null : item.id))}
              className="relative bg-white/95 border-[1.8px] border-[#141413] p-1.5 pt-3 flex flex-col items-center justify-between min-h-[104px] transition-all duration-200 cursor-pointer"
              style={{
                transform: isOpen
                  ? "translateY(-8px) scale(1.07) rotate(0deg)"
                  : `rotate(${((idx % 3) - 1) * 1.4}deg)`,
                boxShadow: isOpen ? "5px 8px 0 #141413" : "2px 3px 0 rgba(20,20,19,0.2)",
                zIndex: isOpen ? 20 : 1,
              }}
            >
              <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-zinc-700 border border-[#141413]" />
              <div className="flex-1 flex items-center justify-center">{item.svg}</div>
              <div className="w-full text-center mt-1 px-0.5">
                <div className="font-mono text-[9.5px] font-bold leading-tight" style={{ color: item.accent }}>
                  {item.name}
                </div>
                <div className="font-marker text-[13px] leading-none text-[#141413]/70 mt-0.5">
                  {item.weapon}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Upgraded RPG Spec Card — Used In (clickable web-pull pills) + Where I Learned It */}
      {active && (
        <div
          data-clickable="true"
          className="absolute bottom-[calc(100%+14px)] left-4 right-4 sm:left-auto sm:right-6 sm:w-[375px] z-30 bg-[#18181b] text-white border-2 border-[#141413] p-4 shadow-[6px_6px_0_#dc2626] rotate-[0.6deg]"
        >
          <div className="flex items-start justify-between gap-2 pb-2 border-b border-white/15">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-widest text-[#fde047]">
                CLASS: {active.weaponClass}
              </div>
              <div className="font-marker text-2xl leading-tight">
                {active.name} — <span className="text-rose-400">{active.weapon}</span>
              </div>
            </div>
            {selectedId && (
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="w-5 h-5 border border-white/40 flex items-center justify-center hover:bg-white hover:text-black"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="pt-2.5 space-y-2.5 text-xs">
            <div>
              <div className="font-mono text-[9px] uppercase text-white/50 mb-1">
                Used In (click to web-pull):
              </div>
              <div className="flex flex-wrap gap-1.5">
                {active.usedIn.map((u) => (
                  <button
                    key={u.label}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onJump?.(u);
                    }}
                    className="px-2 py-0.5 bg-[#fef08a] text-[#141413] font-mono text-[10px] font-bold hover:bg-rose-400 hover:text-white transition"
                  >
                    {u.label} →
                  </button>
                ))}
              </div>
            </div>
            <div className="pt-1 border-t border-white/10">
              <span className="font-mono text-[9px] uppercase text-white/50 block">Where I Learned It:</span>
              <span className="text-emerald-300 text-[11px]">{active.learnedFrom}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
