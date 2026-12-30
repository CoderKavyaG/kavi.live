"use client";

import React from "react";

export type StickerId =
  | "coffee"
  | "rocket"
  | "hundred"
  | "duck"
  | "star"
  | "lightning"
  | "bug"
  | "heart";

export interface StickerMeta {
  id: StickerId;
  label: string;
  bg: string;
}

export const BOARD_STICKERS: StickerMeta[] = [
  { id: "coffee", label: "Iced Coffee", bg: "#fffbeb" },
  { id: "rocket", label: "Rocket", bg: "#fee2e2" },
  { id: "hundred", label: "100%", bg: "#fef08a" },
  { id: "duck", label: "Rubber Duck", bg: "#fef9c3" },
  { id: "star", label: "Star", bg: "#e0e7ff" },
  { id: "lightning", label: "Lightning", bg: "#ffedd5" },
  { id: "bug", label: "Tiny Bug", bg: "#fce7f3" },
  { id: "heart", label: "Heart", bg: "#ffe4e6" },
];

export function StickerSvg({ id, size = 34 }: { id: StickerId | string; size?: number }) {
  const s = size;
  switch (id) {
    case "coffee":
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" aria-label="Iced Coffee">
          <path d="M22 12 L25 4" stroke="#16a34a" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M11 14 L29 14 L26 35 Q20 37 14 35 Z" fill="#fffbeb" stroke="#141413" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M12.5 21 L27.5 21 L25.8 33.5 Q20 35 14.2 33.5 Z" fill="#b45309" fillOpacity="0.45" />
          <rect x="9.5" y="12" width="21" height="4" rx="1.5" fill="#fff" stroke="#141413" strokeWidth="2" />
          <rect x="15" y="22" width="5" height="5" rx="1" transform="rotate(-12 17 24)" fill="#fff" stroke="#141413" strokeWidth="1.2" />
          <rect x="21" y="25" width="4.5" height="4.5" rx="1" transform="rotate(14 23 27)" fill="#fff" stroke="#141413" strokeWidth="1.2" />
        </svg>
      );
    case "rocket":
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" aria-label="Rocket">
          <path d="M20 5 C26 11 27 20 26 27 L14 27 C13 20 14 11 20 5 Z" fill="#fff" stroke="#141413" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M14 21 L9 27 L14 27 Z M26 21 L31 27 L26 27 Z" fill="#dc2626" stroke="#141413" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="20" cy="17" r="3.4" fill="#93c5fd" stroke="#141413" strokeWidth="1.8" />
          <path d="M16 27 Q20 37 24 27" fill="#facc15" stroke="#ea580c" strokeWidth="1.8" />
        </svg>
      );
    case "hundred":
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" aria-label="100%">
          <text x="20" y="23" textAnchor="middle" fontFamily="monospace" fontWeight="900" fontSize="16" fill="#dc2626" transform="rotate(-8 20 20)">
            100
          </text>
          <path d="M7 29 Q20 26 33 27" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M9 33 Q21 30.5 31 31.5" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "duck":
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" aria-label="Rubber Duck">
          <path d="M10 24 C10 19 25 19 28 21 C31 23 32 28 28 31 C22 34 11 33 10 24 Z" fill="#facc15" stroke="#141413" strokeWidth="2.2" />
          <circle cx="16" cy="14" r="7" fill="#facc15" stroke="#141413" strokeWidth="2.2" />
          <path d="M9 15 L4 17 L10 19" fill="#ea580c" stroke="#141413" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="14" cy="13" r="1.4" fill="#141413" />
          <path d="M18 24 Q22 28 26 24" fill="none" stroke="#141413" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case "star":
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" aria-label="Star">
          <path d="M20 5 L24.5 14.5 L35 15.8 L27.2 23 L29.2 33.5 L20 28.4 L10.8 33.5 L12.8 23 L5 15.8 L15.5 14.5 Z" fill="#fde047" stroke="#141413" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case "lightning":
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" aria-label="Lightning">
          <path d="M23 4 L9 22 H19 L16 36 L31 17 H21 Z" fill="#fb923c" stroke="#141413" strokeWidth="2.2" strokeLinejoin="round" />
        </svg>
      );
    case "bug":
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" aria-label="Tiny Bug">
          <g stroke="#141413" strokeWidth="2" strokeLinecap="round" fill="none">
            <path d="M9 15 L14 18 M7 22 L13 22 M9 29 L14 26" />
            <path d="M31 15 L26 18 M33 22 L27 22 M31 29 L26 26" />
            <path d="M16 11 L13 6 M24 11 L27 6" />
          </g>
          <ellipse cx="20" cy="22" rx="8.5" ry="10.5" fill="#dc2626" stroke="#141413" strokeWidth="2.2" />
          <path d="M20 12 L20 32" stroke="#141413" strokeWidth="1.6" />
          <circle cx="16.5" cy="19" r="1.4" fill="#141413" />
          <circle cx="23.5" cy="25" r="1.4" fill="#141413" />
        </svg>
      );
    case "heart":
    default:
      return (
        <svg width={s} height={s} viewBox="0 0 40 40" aria-label="Heart">
          <path d="M20 34 C12 28 5 22 5 14 C5 9 9 6 13.5 6 C16.5 6 18.8 7.5 20 10 C21.2 7.5 23.5 6 26.5 6 C31 6 35 9 35 14 C35 22 28 28 20 34 Z" fill="#f43f5e" stroke="#141413" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M10.5 13 Q12 10.5 14.5 11" stroke="#fff" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
  }
}
