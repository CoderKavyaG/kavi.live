"use client";

import { useState } from "react";
import { ArrowUpRight, ExternalLink, Film, Play } from "lucide-react";
import { TapeStrip } from "./BoardProps";
import { RoughBox } from "./RoughPrimitives";

export interface SocialItem {
  id: string;
  kind: "IG REEL" | "LINKEDIN" | "LI_BADGE" | "X" | "LOG" | "YOUTUBE";
  title: string;
  meta: string;
  url: string;
  image?: string;
  embedUrl?: string;
  excerpt?: string;
  date?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
  seed: number;
}

function getInstagramReelCode(url: string): string | null {
  const m = (url || "").match(/instagram\.com\/(?:reel|p)\/([A-Za-z0-9_-]+)/i);
  return m ? m[1] : null;
}

function getYoutubeShortId(url: string): string | null {
  const m = (url || "").match(/(?:youtube\.com\/shorts\/|youtu\.be\/|youtube\.com\/watch\?v=)([A-Za-z0-9_-]{8,15})/i);
  return m ? m[1] : null;
}

function getTweetId(url: string): string | null {
  const m = (url || "").match(/(?:x\.com|twitter\.com)\/[^/]+\/status\/(\d+)/i);
  return m ? m[1] : null;
}

/**
 * Rich, click-to-load embedded Social Card for:
 * - Instagram Reels (@kkavikehnachahtehai) → real /reel/<CODE>/embed/ iframe!
 * - YouTube Shorts / Videos → real youtube.com/embed/<ID> iframe!
 * - X / Twitter Posts (@goelsahhab) → real Tweet card + click-to-load official embed!
 * - LinkedIn Posts (coderkavyag) → rich author/preview card (or embedUrl iframe)!
 * Zero iframes mounted on initial load so First Contentful Paint stays blazing fast.
 */
export function RichSocialCard({ s }: { s: SocialItem }) {
  const [loadedEmbed, setLoadedEmbed] = useState(false);

  const igCode = getInstagramReelCode(s.url);
  const ytId = getYoutubeShortId(s.url);
  const tweetId = getTweetId(s.url);

  const realEmbedUrl =
    s.embedUrl ||
    (igCode ? `https://www.instagram.com/reel/${igCode}/embed/` : null) ||
    (ytId ? `https://www.youtube.com/embed/${ytId}?autoplay=1` : null) ||
    (tweetId ? `https://platform.twitter.com/embed/Tweet.html?id=${tweetId}&theme=light` : null);

  const isVertical = s.kind === "IG REEL" || s.kind === "YOUTUBE" || Boolean(igCode);

  if (isVertical) {
    return (
      <div
        data-clickable="true"
        className="absolute bg-[#18181b] text-white flex flex-col overflow-hidden transition-transform hover:scale-[1.03] hover:z-30"
        style={{
          left: s.x,
          top: s.y,
          width: s.w,
          height: s.h,
          transform: `rotate(${s.rotate}deg)`,
          boxShadow: "0 12px 26px -12px rgba(20,20,19,0.45)",
        }}
      >
        <TapeStrip rotate={s.rotate * -2} width={54} className="absolute -top-3 left-1/2 -translate-x-1/2 z-30" />
        <RoughBox width={s.w} height={s.h} seed={s.seed} stroke="#e11d48" strokeWidth={2.2} className="absolute inset-0 z-20 pointer-events-none" />

        {loadedEmbed && realEmbedUrl ? (
          <div className="relative z-10 flex-1 w-full h-full bg-black">
            <iframe
              src={realEmbedUrl}
              title={s.title}
              allow="autoplay; encrypted-media; picture-in-picture; clipboard-write"
              allowFullScreen
              className="w-full h-full border-0 bg-white"
            />
          </div>
        ) : (
          <div
            onClick={(e) => {
              e.stopPropagation();
              if (realEmbedUrl) {
                setLoadedEmbed(true);
              } else if (s.url) {
                window.open(s.url, "_blank", "noreferrer");
              }
            }}
            className="relative z-10 flex-1 w-full flex flex-col justify-between cursor-pointer group"
          >
            {s.image ? (
              <img src={s.image} alt={s.title} loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:opacity-90 transition" />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-rose-950 via-zinc-900 to-indigo-950" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/45" />

            <div className="relative z-10 p-2.5 flex items-center justify-between text-[9px] font-mono">
              <span className="px-1.5 py-0.5 bg-rose-600/90 text-white font-bold inline-flex items-center gap-1 rounded-sm">
                <Film className="w-2.5 h-2.5" /> {s.kind}
              </span>
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-1 bg-black/55 rounded hover:bg-white hover:text-black transition"
                title="Open on Instagram / YouTube"
              >
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>

            <div className="relative z-10 flex items-center justify-end gap-1.5 p-2.5">
              <div className="w-8 h-8 rounded-full bg-white/90 text-[#141413] flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
              </div>
            </div>

            <div className="relative z-10 p-3 pt-6 bg-gradient-to-t from-black via-black/80 to-transparent space-y-0.5">
              <div className="font-marker text-lg leading-none text-white whitespace-nowrap truncate">{s.title}</div>
              <div className="font-mono text-[9px] text-white/75 truncate">{s.meta}</div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Compact taped LinkedIn profile badge (zero filler copy!)
  if (s.kind === "LI_BADGE") {
    return (
      <a
        data-clickable="true"
        href={s.url}
        target="_blank"
        rel="noopener noreferrer"
        style={{ left: s.x, top: s.y, transform: `rotate(${s.rotate}deg)` }}
        className="absolute px-4 py-2.5 bg-white border-2 border-[#0a66c2] shadow-[4px_4px_0_rgba(10,102,194,0.25)] hover:scale-105 transition-transform inline-flex items-center gap-2 z-20"
      >
        <TapeStrip rotate={-6} width={44} className="absolute -top-3 left-1/2 -translate-x-1/2" />
        <span className="px-1.5 py-0.5 bg-[#0a66c2] text-white font-mono text-[9px] font-bold">in</span>
        <span className="font-marker text-2xl leading-none text-[#0a66c2] whitespace-nowrap">
          in/coderkavyag ↗
        </span>
      </a>
    );
  }

  // X (Twitter) / LinkedIn / LOG Card — ENTIRE card opens the real post on click (with drag-threshold safety)!
  const isX = s.kind === "X" || Boolean(tweetId);
  const accent = isX ? "#141413" : "#0a66c2";
  const [downPos, setDownPos] = useState<{ x: number; y: number } | null>(null);

  return (
    <div
      data-clickable="true"
      onPointerDown={(e) => setDownPos({ x: e.clientX, y: e.clientY })}
      onClick={(e) => {
        if (downPos && Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 8) return;
        e.stopPropagation();
        if (s.url) window.open(s.url, "_blank", "noopener,noreferrer");
      }}
      className="absolute bg-white flex flex-col justify-between p-4 transition-transform hover:scale-[1.03] hover:z-30 overflow-hidden cursor-pointer"
      style={{
        left: s.x,
        top: s.y,
        width: s.w,
        height: loadedEmbed ? Math.max(s.h, 300) : s.h,
        transform: `rotate(${s.rotate}deg)`,
        boxShadow: "0 10px 22px -12px rgba(20,20,19,0.22)",
      }}
      title={`Open ${s.kind} post in new tab`}
    >
      <RoughBox width={s.w} height={loadedEmbed ? Math.max(s.h, 300) : s.h} seed={s.seed} stroke={accent} strokeWidth={1.9} className="absolute inset-0 pointer-events-none" />

      {loadedEmbed && realEmbedUrl ? (
        <iframe
          src={realEmbedUrl}
          title={s.title}
          className="relative z-10 w-full h-full border-0 bg-white"
        />
      ) : (
        <div className="relative z-10 flex flex-col justify-between h-full gap-2">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between font-mono text-[9px]">
              <span className="font-bold uppercase px-1.5 py-0.5 text-white rounded-sm" style={{ backgroundColor: accent }}>
                {isX ? "𝕏 @goelsahhab" : s.kind}
              </span>
              {s.date && <span className="text-[#141413]/45">{s.date}</span>}
            </div>
            <div className="font-marker text-2xl leading-tight text-[#141413] line-clamp-2">
              {s.title}
            </div>
            {s.excerpt && (
              <p className="font-sans text-[11px] leading-snug text-[#141413]/70 line-clamp-2">
                {s.excerpt}
              </p>
            )}
            {s.image && (
              <div className="mt-1 border border-[#141413]/20 overflow-hidden h-20 bg-[#f4f4f0]">
                <img src={s.image} alt={s.title} loading="lazy" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between font-mono text-[9px] text-[#141413]/60 pt-1 border-t border-dashed border-[#141413]/20">
            <span className="truncate">{s.meta}</span>
            <span className="inline-flex items-center gap-0.5 font-bold shrink-0" style={{ color: accent }}>
              open post <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
