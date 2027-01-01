"use client";

import { useState, useRef } from "react";
import { BadgeCheck, Check, Coffee, Copy, ExternalLink, Star } from "lucide-react";
import type { SiteSettings, SponsorItem, SupportMenuItem } from "@/lib/store";

const DEFAULT_BMC_URL = "https://buymeacoffee.com/goelsahhab";
const DEFAULT_HEADLINE = "keep the lights & servers on";
const DEFAULT_SUBCOPY =
  "21, final-year CS student building Wakeup, Dakhbar & this whole whiteboard solo after hours. zero ads, zero paywalls — if something here helped, made you smile, or saved you time, you can chip in below (or just share a build, that honestly helps just as much).";
const DEFAULT_FOOTER =
  "i pin every supporter manually right below — zero automated spam links.";
const DEFAULT_EMPTY_TAG = "reserved for supporter #1";

const FALLBACK_MENU: SupportMenuItem[] = [
  {
    id: "sup-coffee",
    title: "a coffee",
    priceLabel: "₹200",
    note: "late-night debugging fuel",
    icon: "/media/support/coffee.png",
    url: "",
  },
  {
    id: "sup-bluetick",
    title: "x blue tick",
    priceLabel: "~₹759/mo",
    note: "keeps @goelsahhab verified",
    icon: "/media/support/blue-tick.png",
    url: "",
  },
  {
    id: "sup-back",
    title: "back a build",
    priceLabel: "₹2,500+",
    note: "your name, link & sticker pinned on the wall",
    icon: "/media/support/star-pin.png",
    url: "",
  },
];

export function SupportStickerIcon({
  src,
  alt,
  kind,
  size = 44,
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
        className="object-contain select-none pointer-events-none drop-shadow-[2px_4px_4px_rgba(20,20,19,0.28)]"
        style={{ width: size, height: size }}
      />
    );
  }

  const lower = `${kind} ${alt} ${src}`.toLowerCase();
  if (lower.includes("tick") || lower.includes("blue") || lower.includes("verified")) {
    return (
      <div
        className="flex items-center justify-center rounded-full bg-[#e0f2fe] border-2 border-[#0284c7] text-[#0284c7]"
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
        className="flex items-center justify-center rounded-full bg-[#fef9c3] border-2 border-[#ca8a04] text-[#ca8a04]"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <Star className="fill-[#fde047]" style={{ width: Math.round(size * 0.54), height: Math.round(size * 0.54) }} />
      </div>
    );
  }
  return (
    <div
      className="flex items-center justify-center rounded-full bg-[#ffedd5] border-2 border-[#c2410c] text-[#c2410c]"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <Coffee style={{ width: Math.round(size * 0.54), height: Math.round(size * 0.54) }} />
    </div>
  );
}

/**
 * Tactile Late-Night Receipt / Tip-Jar Station (Phase 1 heysatya.com inspired 2.5D craft):
 * - Subtle pointer-driven 2.5D paper tilt (CSS perspective, +/-4 deg, reduced-motion safe)
 * - Directional top-left desk-lamp glow & lifting ambient shadow on hover
 * - Torn serrated bottom receipt edge
 * - Dotted-leader café menu with pencil-circled selection & 1-click copy note slip
 * - Glossy vinyl sticker sheen sweep on hover
 * - Hand-drawn Supporter Clothesline / Pin Rail beneath the receipt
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
  const footerNote = (siteSettings?.receiptFooter || "").trim() || DEFAULT_FOOTER;
  const emptyTag = (siteSettings?.emptyTagLabel || "").trim() || DEFAULT_EMPTY_TAG;
  const menu =
    Array.isArray(siteSettings?.supportMenu) && siteSettings!.supportMenu!.length > 0
      ? siteSettings!.supportMenu!
      : FALLBACK_MENU;

  const active = (Array.isArray(sponsors) ? sponsors : []).filter(
    (sp) => sp && sp.active !== false && Boolean(sp.name?.trim())
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, hover: false });
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -(ny * 7.2), ry: nx * 7.2, hover: true });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, hover: false });
  };

  const selectedItem = menu.find((m) => m.id === selectedId) || null;

  const copyTemplate = (item: SupportMenuItem) => {
    const tpl = `[Name] · [URL] · [${item.title}]`;
    navigator.clipboard?.writeText(tpl).catch(() => {});
    setCopiedId(item.id);
    window.setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 2000);
  };

  const ink = darkMode ? "#f2efe9" : "#1a1816";
  const muted = darkMode ? "rgba(242,239,233,0.68)" : "rgba(26,24,22,0.68)";
  const paper = darkMode ? "#1c1f27" : "#fbf8ef";
  const border = darkMode ? "rgba(242,239,233,0.28)" : "rgba(26,24,22,0.85)";
  const lineColor = darkMode ? "rgba(242,239,233,0.22)" : "rgba(26,24,22,0.26)";

  // Torn serrated bottom edge SVG path
  const zigCount = 24;
  const zigW = 440 / zigCount;
  let zigPath = "M0,0 L440,0 L440,6 ";
  for (let i = zigCount; i > 0; i--) {
    const midX = (i - 0.5) * zigW;
    const leftX = (i - 1) * zigW;
    zigPath += `L${midX.toFixed(1)},16 L${leftX.toFixed(1)},6 `;
  }
  zigPath += "Z";

  return (
    <div
      data-clickable="true"
      className="relative w-[440px] select-none"
      style={{ perspective: "900px" }}
    >
      <style jsx>{`
        @keyframes vinylSheen {
          0% { transform: translateX(-130%) rotate(22deg); opacity: 0; }
          35% { opacity: 0.55; }
          100% { transform: translateX(160%) rotate(22deg); opacity: 0; }
        }
        @keyframes tagSway {
          0%, 100% { transform: rotate(-2.5deg); }
          50% { transform: rotate(2.1deg); }
        }
        .sticker-wrap:hover .vinyl-sheen {
          animation: vinylSheen 0.65s ease-out;
        }
        .sway-tag:hover {
          animation: tagSway 1.8s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .sticker-wrap:hover .vinyl-sheen,
          .sway-tag:hover {
            animation: none !important;
          }
        }
      `}</style>

      {/* Main 2.5D Tilting Thermal Receipt */}
      <div
        ref={cardRef}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        className="relative"
        style={{
          transform: `rotate(-1.2deg) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(${tilt.hover ? "-4px" : "0px"})`,
          transformStyle: "preserve-3d",
          transition: tilt.hover
            ? "transform 110ms ease-out, box-shadow 180ms ease-out"
            : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 420ms ease-out",
          boxShadow: darkMode
            ? tilt.hover
              ? "14px 22px 34px rgba(0,0,0,0.68), 0 0 0 1px rgba(255,244,214,0.08)"
              : "7px 10px 18px rgba(0,0,0,0.52)"
            : tilt.hover
              ? "14px 20px 30px rgba(20,20,19,0.24), 4px 5px 0 rgba(20,20,19,0.08)"
              : "7px 9px 14px rgba(20,20,19,0.14), 3px 4px 0 rgba(20,20,19,0.06)",
        }}
      >
        {/* Masking Tape Strip at Top with gentle specular sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3.5 left-1/2 -translate-x-1/2 w-24 h-6 -rotate-2 z-30"
          style={{
            background: darkMode
              ? "linear-gradient(125deg, rgba(254,240,138,0.42) 0%, rgba(255,255,255,0.28) 45%, rgba(254,240,138,0.34) 100%)"
              : "linear-gradient(125deg, rgba(254,240,138,0.78) 0%, rgba(255,255,255,0.65) 45%, rgba(254,240,138,0.68) 100%)",
            border: darkMode ? "1px solid rgba(255,255,255,0.18)" : "1px solid rgba(20,20,19,0.18)",
            boxShadow: "0 2px 4px rgba(0,0,0,0.12)",
          }}
        />

        {/* Receipt Body */}
        <div
          className="relative px-6 pt-6 pb-4 border-2 border-b-0 overflow-hidden"
          style={{
            backgroundColor: paper,
            borderColor: border,
            color: ink,
            backgroundImage: darkMode
              ? "radial-gradient(circle at 12% 8%, rgba(255,230,170,0.11) 0%, rgba(255,230,170,0) 56%)"
              : "radial-gradient(circle at 10% 6%, rgba(255,255,255,0.85) 0%, rgba(251,248,239,0) 58%)",
          }}
        >
          {/* Tiny minimal receipt barcode doodle (no duplicate coffee sticker!) */}
          <svg
            width="42"
            height="18"
            viewBox="0 0 42 18"
            aria-hidden="true"
            className="pointer-events-none absolute top-4 right-5 opacity-45"
          >
            {[0, 3, 5, 9, 11, 15, 18, 20, 24, 27, 31, 34, 38].map((x, i) => (
              <rect
                key={x}
                x={x}
                y="0"
                width={i % 3 === 0 ? 2 : 1.1}
                height={i % 4 === 0 ? 18 : 14}
                fill={ink}
              />
            ))}
          </svg>

          {/* Receipt Meta Header */}
          <div
            className="flex items-center justify-between font-mono text-[8.5px] uppercase tracking-[0.14em] pb-2 mb-3 border-b border-dashed pr-14"
            style={{ color: muted, borderColor: lineColor }}
          >
            <span>kavi.live · tip jar</span>
            <span>late-night rcpt</span>
          </div>

          {/* Honest Human Headline & Note */}
          <h3 className="font-marker text-[34px] leading-[1.02] pr-10" style={{ color: ink }}>
            {headline}
          </h3>
          <p className="font-sans text-[12px] leading-[1.52] mt-2" style={{ color: muted }}>
            {subcopy}
          </p>

          {/* Clean Dotted-Leader Café Menu (no rigid boxes!) */}
          <div
            className="mt-4 pt-3 border-t border-dashed space-y-2.5"
            style={{ borderColor: lineColor }}
          >
            {menu.map((item, idx) => {
              const isSelected = selectedId === item.id;
              const num = `0${idx + 1}`;
              return (
                <div key={item.id || idx} className="space-y-2">
                  <button
                    type="button"
                    onClick={() => setSelectedId((prev) => (prev === item.id ? null : item.id))}
                    className="group sticker-wrap relative w-full text-left px-2 py-1.5 -mx-2 rounded-[6px] transition-colors"
                    style={{
                      backgroundColor: isSelected
                        ? darkMode
                          ? "rgba(250,204,21,0.12)"
                          : "rgba(254,240,138,0.52)"
                        : "transparent",
                    }}
                  >
                    {/* Pencil-circled selection ring */}
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 rounded-[999px] border-2 border-[#dc2626]/75 -rotate-[0.6deg]"
                      />
                    )}
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono text-[9.5px] opacity-55 shrink-0">{num} ·</span>
                      <span className="relative shrink-0 inline-flex items-center overflow-hidden rounded-full -my-1">
                        <SupportStickerIcon
                          src={item.icon}
                          alt={item.title}
                          kind={item.id || item.title}
                          size={28}
                        />
                        <span className="vinyl-sheen pointer-events-none absolute inset-0 w-3 bg-white/75 blur-[1.5px] opacity-0" />
                      </span>
                      <span className="font-marker text-[24px] leading-none shrink-0" style={{ color: ink }}>
                        {item.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className="flex-1 border-b border-dotted mx-1 translate-y-[-3px]"
                        style={{ borderColor: lineColor }}
                      />
                      <span className="font-mono text-[12px] font-bold shrink-0" style={{ color: ink }}>
                        {item.priceLabel}
                      </span>
                    </div>
                    <div className="pl-[52px] font-mono text-[9.5px] mt-0.5" style={{ color: muted }}>
                      {item.note}
                    </div>
                  </button>

                  {/* Smooth inline 2-step slip when clicked */}
                  {isSelected && (
                    <div
                      className="ml-6 mr-1 p-2.5 border border-dashed space-y-2 text-[10px] font-mono"
                      style={{
                        borderColor: darkMode ? "rgba(250,204,21,0.45)" : "rgba(26,24,22,0.45)",
                        backgroundColor: darkMode ? "rgba(255,255,255,0.03)" : "#fffef8",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="opacity-75 truncate">
                          [Name] · [URL] · [{item.title}]
                        </span>
                        <button
                          type="button"
                          onClick={() => copyTemplate(item)}
                          className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 border font-bold hover:opacity-80"
                          style={{
                            borderColor: border,
                            backgroundColor: copiedId === item.id ? "#dcfce7" : paper,
                            color: copiedId === item.id ? "#14532d" : ink,
                          }}
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="w-3 h-3" /> copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" /> copy note template
                            </>
                          )}
                        </button>
                      </div>
                      <a
                        href={(item.url || "").trim() || bmcUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="power-bmc-rim w-full py-1.5 px-3 bg-[#ffdd00] text-[#141413] border-2 border-[#141413] font-bold inline-flex items-center justify-center gap-1.5 shadow-[2px_2px_0_#141413] hover:translate-y-[-1px] transition-transform"
                      >
                        <Coffee className="w-3.5 h-3.5" />
                        open buy me a coffee ↗
                      </a>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Primary Button when no row is expanded */}
          {!selectedItem && (
            <a
              href={bmcUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="power-bmc-rim mt-4 w-full py-2.5 px-4 bg-[#ffdd00] text-[#141413] border-2 border-[#141413] font-mono text-[11.5px] font-bold shadow-[3px_3px_0_#141413] hover:translate-y-[-1px] transition-transform inline-flex items-center justify-center gap-2"
            >
              <Coffee className="w-4 h-4" />
              open buy me a coffee ↗
            </a>
          )}

          {/* Subtle Human Footnote */}
          <p
            className="font-mono text-[9px] text-center mt-3 pt-2.5 border-t border-dashed leading-relaxed"
            style={{ color: muted, borderColor: lineColor }}
          >
            {footerNote}
          </p>
        </div>

        {/* Torn / Serrated Bottom Paper Edge */}
        <svg
          viewBox="0 0 440 16"
          width="440"
          height="16"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block w-full -mt-[1px]"
        >
          <path d={zigPath} fill={paper} />
          <path
            d={zigPath.replace("M0,0 L440,0 L440,6 ", "M0,6 M440,6 ").replace(" Z", "")}
            fill="none"
            stroke={border}
            strokeWidth="2"
          />
          <line x1="1" y1="0" x2="1" y2="6.5" stroke={border} strokeWidth="2" />
          <line x1="439" y1="0" x2="439" y2="6.5" stroke={border} strokeWidth="2" />
        </svg>
      </div>

      {/* Supporter Clothesline / Pin Rail underneath the receipt */}
      <div className="relative mt-4 px-2 pt-3">
        {/* Hand-drawn clothesline string */}
        <svg
          viewBox="0 0 420 20"
          width="420"
          height="20"
          aria-hidden="true"
          className="absolute top-0 left-2 w-[420px] h-5 pointer-events-none"
        >
          <path
            d="M4,6 Q210,19 416,6"
            fill="none"
            stroke={darkMode ? "rgba(242,239,233,0.42)" : "rgba(26,24,22,0.5)"}
            strokeWidth="1.6"
            strokeDasharray="4 3"
          />
          <circle cx="4" cy="6" r="3" fill="#dc2626" />
          <circle cx="416" cy="6" r="3" fill="#dc2626" />
        </svg>

        {active.length === 0 ? (
          <div className="flex justify-center pt-1">
            <a
              href={bmcUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sway-tag relative inline-flex flex-col items-center p-2 pb-3 border-2 -rotate-2 origin-top transition-transform hover:scale-105"
              style={{
                backgroundColor: darkMode ? "#232732" : "#ffffff",
                borderColor: border,
                color: ink,
                boxShadow: "3px 5px 10px rgba(0,0,0,0.18)",
              }}
            >
              {/* Tiny clip */}
              <span
                aria-hidden="true"
                className="w-3 h-4 -mt-4 mb-1 rounded-[2px] border"
                style={{
                  backgroundColor: "#d6b384",
                  borderColor: "#141413",
                }}
              />
              <div
                className="w-28 h-12 border border-dashed flex items-center justify-center font-mono text-[8px] opacity-60 px-1 text-center"
                style={{ borderColor: lineColor }}
              >
                supporter #1
              </div>
              <span className="font-marker text-lg leading-tight mt-1.5">
                {emptyTag}
              </span>
            </a>
          </div>
        ) : (
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            {active.map((sp, idx) => {
              const rot = idx % 2 === 0 ? -2.2 : 1.9;
              const initials = sp.name
                .trim()
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0]?.toUpperCase() || "")
                .join("");

              const inner = (
                <>
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-3.5 -mt-4 mb-1 rounded-[2px] border"
                    style={{ backgroundColor: "#d6b384", borderColor: "#141413" }}
                  />
                  <div className="flex items-center gap-2">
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
                          borderColor: border,
                          backgroundColor: darkMode ? "#1b1e25" : "#fef9c3",
                          color: ink,
                        }}
                      >
                        {initials || "★"}
                      </span>
                    )}
                    <div className="flex flex-col leading-tight min-w-0">
                      <span className="font-marker text-xl leading-none truncate" style={{ color: ink }}>
                        {sp.name}
                      </span>
                      {sp.note && (
                        <span className="font-mono text-[8px] opacity-65 truncate max-w-[140px]" style={{ color: ink }}>
                          {sp.note}
                        </span>
                      )}
                    </div>
                    {sp.url && <ExternalLink className="w-3 h-3 opacity-50 shrink-0" />}
                  </div>
                </>
              );

              const cls =
                "sway-tag relative inline-flex flex-col items-center px-3 py-2 border-2 origin-top transition-transform hover:scale-105";
              const st = {
                backgroundColor: darkMode ? "#232732" : "#ffffff",
                borderColor: border,
                color: ink,
                transform: `rotate(${rot}deg)`,
                boxShadow: "3px 5px 10px rgba(0,0,0,0.18)",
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
    </div>
  );
}
