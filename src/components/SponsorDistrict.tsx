"use client";

import { useState } from "react";
import { BadgeCheck, Coffee, ExternalLink, Star } from "lucide-react";
import type { SiteSettings, SponsorItem, SupportMenuItem } from "@/lib/store";
import { TapeStrip } from "./BoardProps";

const DEFAULT_BMC_URL = "https://buymeacoffee.com/goelsahhab";
const DEFAULT_HEADLINE = "fuel the whiteboard";
const DEFAULT_SUBCOPY =
  "built nights, shipped publicly — chip in a coffee, help cover my X blue tick, or back a build & i'll pin you right here.";

const FALLBACK_MENU: SupportMenuItem[] = [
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

export function SupportStickerIcon({
  src,
  alt,
  kind,
  size = 54,
}: {
  src: string;
  alt: string;
  kind: string;
  size?: number;
}) {
  const [failed, setFailed] = useState(false);

  if (!failed && src) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        width={size}
        height={size}
        onError={() => setFailed(true)}
        className="object-contain select-none pointer-events-none"
        style={{ width: size, height: size }}
      />
    );
  }

  // Graceful inline hand-drawn style fallback when custom PNG isn't dropped yet
  const lower = `${kind} ${alt} ${src}`.toLowerCase();
  if (lower.includes("tick") || lower.includes("blue") || lower.includes("verified")) {
    return (
      <div
        className="flex items-center justify-center rounded-full bg-[#e0f2fe] border-2 border-[#0284c7] text-[#0284c7] shadow-[2px_2px_0_rgba(2,132,199,0.28)]"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <BadgeCheck style={{ width: Math.round(size * 0.58), height: Math.round(size * 0.58) }} />
      </div>
    );
  }
  if (lower.includes("star") || lower.includes("back") || lower.includes("pin")) {
    return (
      <div
        className="flex items-center justify-center rounded-full bg-[#fef9c3] border-2 border-[#ca8a04] text-[#ca8a04] shadow-[2px_2px_0_rgba(202,138,4,0.28)]"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <Star className="fill-[#fde047]" style={{ width: Math.round(size * 0.54), height: Math.round(size * 0.54) }} />
      </div>
    );
  }
  return (
    <div
      className="flex items-center justify-center rounded-full bg-[#ffedd5] border-2 border-[#c2410c] text-[#c2410c] shadow-[2px_2px_0_rgba(194,65,12,0.28)]"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Coffee style={{ width: Math.round(size * 0.54), height: Math.round(size * 0.54) }} />
    </div>
  );
}

/**
 * Warm, inviting Support Corner on the Desktop whiteboard.
 * Manual pinning only via /admin -> Sponsors (no plots, no webhooks).
 */
export function SponsorDistrict({
  sponsors,
  siteSettings,
  darkMode,
}: {
  sponsors?: SponsorItem[];
  siteSettings?: Partial<SiteSettings>;
  darkMode: boolean;
}) {
  const bmcUrl = (siteSettings?.bmcUrl || "").trim() || DEFAULT_BMC_URL;
  const headline = (siteSettings?.supportHeadline || "").trim() || DEFAULT_HEADLINE;
  const subcopy = (siteSettings?.supportSubcopy || "").trim() || DEFAULT_SUBCOPY;
  const menu =
    Array.isArray(siteSettings?.supportMenu) && siteSettings!.supportMenu!.length > 0
      ? siteSettings!.supportMenu!
      : FALLBACK_MENU;

  const active = (Array.isArray(sponsors) ? sponsors : []).filter(
    (sp) => sp && sp.active !== false && Boolean(sp.name?.trim())
  );

  const ink = darkMode ? "#f2efe9" : "#141413";
  const paper = darkMode ? "#1b1e25" : "#fffef9";
  const cardBg = darkMode ? "#232731" : "#ffffff";
  const border = darkMode ? "rgba(242,239,233,0.34)" : "#141413";
  const muted = darkMode ? "rgba(242,239,233,0.68)" : "rgba(20,20,19,0.68)";

  return (
    <div
      data-clickable="true"
      className="relative w-[660px] p-5 sm:p-6 border-2"
      style={{
        backgroundColor: paper,
        color: ink,
        borderColor: border,
        transform: "rotate(-0.8deg)",
        boxShadow: darkMode
          ? "7px 8px 0 rgba(0,0,0,0.48)"
          : "6px 7px 0 rgba(20,20,19,0.18)",
      }}
    >
      <TapeStrip rotate={-6} width={60} className="absolute -top-3 left-8 z-20" />
      <TapeStrip rotate={7} width={54} className="absolute -top-3 right-8 z-20" />

      {/* Header + micro-tag */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="min-w-0">
          <div className="font-marker text-4xl leading-none" style={{ color: ink }}>
            {headline}
          </div>
          <p className="font-sans text-[12px] leading-snug mt-1.5 max-w-[460px]" style={{ color: muted }}>
            {subcopy}
          </p>
        </div>
        <span
          className="shrink-0 px-2 py-0.5 border border-dashed font-mono text-[8.5px] whitespace-nowrap -rotate-1"
          style={{
            borderColor: darkMode ? "rgba(250,204,21,0.5)" : "rgba(20,20,19,0.4)",
            backgroundColor: darkMode ? "#26231a" : "#fefce8",
            color: darkMode ? "#fde68a" : "#141413",
          }}
        >
          manual pin · reviewed by kavi
        </span>
      </div>

      {/* 3 Clickable Sticker Perk Cards */}
      <div className="grid grid-cols-3 gap-3.5 mt-4">
        {menu.map((item, idx) => {
          const tilts = [-1.8, 0.9, -1.2];
          const rot = tilts[idx % tilts.length];
          const href = (item.url || "").trim() || bmcUrl;
          const badgeBg = darkMode
            ? ["#3a2618", "#162a3a", "#332c14"][idx % 3]
            : ["#ffedd5", "#e0f2fe", "#fef9c3"][idx % 3];
          return (
            <a
              key={item.id || idx}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative p-3 border-2 flex flex-col items-center text-center gap-1.5 hover:-translate-y-1 hover:scale-[1.03] transition-transform"
              style={{
                backgroundColor: cardBg,
                borderColor: border,
                color: ink,
                transform: `rotate(${rot}deg)`,
                boxShadow: darkMode
                  ? "3px 4px 0 rgba(0,0,0,0.45)"
                  : "3px 4px 0 rgba(20,20,19,0.16)",
              }}
            >
              <div className="my-0.5 transition-transform group-hover:scale-110">
                <SupportStickerIcon
                  src={item.icon}
                  alt={item.title}
                  kind={item.id || item.title}
                  size={52}
                />
              </div>
              <div className="font-marker text-2xl leading-none" style={{ color: ink }}>
                {item.title}
              </div>
              <span
                className="px-2 py-0.5 font-mono text-[10px] font-bold border"
                style={{
                  backgroundColor: badgeBg,
                  borderColor: darkMode ? "rgba(242,239,233,0.28)" : "rgba(20,20,19,0.45)",
                  color: ink,
                }}
              >
                {item.priceLabel}
              </span>
              <p className="font-sans text-[10.5px] leading-snug mt-0.5" style={{ color: muted }}>
                {item.note}
              </p>
            </a>
          );
        })}
      </div>

      {/* Calm helper line */}
      <p className="font-mono text-[9.5px] text-center mt-3" style={{ color: muted }}>
        type the amount on buy me a coffee + leave your name/link in the note (i pin every supporter manually).
      </p>

      {/* Pinned Supporters Shelf */}
      <div
        className="mt-4 pt-3.5 border-t border-dashed"
        style={{ borderColor: darkMode ? "rgba(242,239,233,0.2)" : "rgba(20,20,19,0.22)" }}
      >
        <div className="font-mono text-[9px] uppercase tracking-wider mb-2" style={{ color: muted }}>
          pinned supporters
        </div>

        {active.length === 0 ? (
          <a
            href={bmcUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block p-2.5 border-2 border-dashed text-center font-marker text-xl leading-snug hover:opacity-100 opacity-85 transition-opacity"
            style={{
              borderColor: darkMode ? "rgba(250,204,21,0.42)" : "rgba(20,20,19,0.35)",
              backgroundColor: darkMode ? "rgba(250,204,21,0.06)" : "#fefce8",
              color: ink,
            }}
          >
            first supporter spot is wide open — your name + link gets pinned right here ↗
          </a>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {active.map((sp, idx) => {
              const rot = idx % 2 === 0 ? -1.1 : 1.2;
              const chipBg = darkMode
                ? "#262b36"
                : ["#fef9c3", "#e0f2fe", "#dcfce7", "#fce7f3"][idx % 4];
              const initials = sp.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() || "")
                .join("");

              const inner = (
                <>
                  {sp.logoUrl ? (
                    <img
                      src={sp.logoUrl}
                      alt={sp.name}
                      loading="lazy"
                      className="w-6 h-6 rounded-full object-cover border border-[#141413]/25 bg-white shrink-0"
                    />
                  ) : (
                    <span
                      className="w-6 h-6 rounded-full border font-mono text-[9px] font-bold flex items-center justify-center shrink-0"
                      style={{
                        borderColor: darkMode ? "rgba(242,239,233,0.3)" : "rgba(20,20,19,0.4)",
                        backgroundColor: darkMode ? "#1b1e25" : "#ffffff",
                        color: ink,
                      }}
                    >
                      {initials || "★"}
                    </span>
                  )}
                  <span className="flex flex-col leading-tight min-w-0">
                    <span className="font-marker text-xl leading-none truncate" style={{ color: ink }}>
                      {sp.name}
                    </span>
                    {sp.note && (
                      <span className="font-mono text-[8.5px] opacity-70 truncate max-w-[180px]" style={{ color: ink }}>
                        {sp.note}
                      </span>
                    )}
                  </span>
                  {sp.url && <ExternalLink className="w-3 h-3 opacity-55 shrink-0 ml-0.5" />}
                </>
              );

              const cls =
                "relative px-2.5 py-1.5 border inline-flex items-center gap-2 hover:scale-[1.04] transition-transform";
              const st = {
                backgroundColor: chipBg,
                color: ink,
                borderColor: darkMode ? "rgba(242,239,233,0.28)" : "rgba(20,20,19,0.55)",
                transform: `rotate(${rot}deg)`,
                boxShadow: "2px 2px 0 rgba(20,20,19,0.16)",
              };

              if (sp.url?.trim()) {
                return (
                  <a
                    key={sp.id}
                    href={sp.url.trim()}
                    target="_blank"
                    rel="sponsored noopener noreferrer"
                    className={cls}
                    style={st}
                  >
                    {inner}
                  </a>
                );
              }
              return (
                <span key={sp.id} className={cls} style={st}>
                  {inner}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Primary Buy Me a Coffee CTA */}
      <a
        href={bmcUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 w-full py-2.5 px-4 bg-[#ffdd00] text-[#141413] border-2 border-[#141413] font-mono text-xs font-bold shadow-[3px_3px_0_#141413] hover:translate-y-[-1px] transition-transform inline-flex items-center justify-center gap-2"
      >
        <Coffee className="w-4 h-4" />
        buy me a coffee ↗
      </a>
    </div>
  );
}
