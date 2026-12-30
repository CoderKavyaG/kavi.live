"use client";

import { useEffect, useState } from "react";

/**
 * Original monochrome ink maker-seal for kavi — inspired by Kavya's
 * iconic suit-collar + retro swept hair + dry-erase marker/corded phone silhouette.
 * If public/media/kavi-emblem.png exists, it auto-swaps in with no code change
 * and zero broken-image flash.
 */
export function KaviEmblem({
  size = 28,
  darkMode = false,
  className = "",
}: {
  size?: number;
  darkMode?: boolean;
  className?: string;
}) {
  const [customReady, setCustomReady] = useState(false);
  const stroke = darkMode ? "#f2efe9" : "#141413";
  const accent = "#fde047";

  useEffect(() => {
    let active = true;
    const img = new window.Image();
    img.onload = () => {
      if (active) setCustomReady(true);
    };
    img.src = "/media/kavi-emblem.png";
    return () => {
      active = false;
    };
  }, []);

  if (customReady) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 ${className}`}
        style={{ width: size, height: size, border: `1.5px solid ${stroke}` }}
      >
        <img
          src="/media/kavi-emblem.png"
          alt="kavi emblem"
          width={size}
          height={size}
          className="w-full h-full object-cover"
        />
      </span>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-label="kavi emblem"
      className={`shrink-0 ${className}`}
    >
      {/* Hand-inked circular maker seal */}
      <circle
        cx="20"
        cy="20"
        r="17.5"
        fill={darkMode ? "#1b1e25" : "#fffef9"}
        stroke={stroke}
        strokeWidth="2"
      />
      <circle
        cx="20"
        cy="20"
        r="14.2"
        fill="none"
        stroke={stroke}
        strokeWidth="0.7"
        strokeDasharray="2.5 2.5"
        opacity="0.45"
      />
      {/* Suit shoulders & crisp V-collar */}
      <path
        d="M9.5 31.5 C10.5 26, 14 23.5, 20 23.5 C26 23.5, 29.5 26, 30.5 31.5"
        fill={stroke}
      />
      <path d="M16.5 23.5 L20 29 L23.5 23.5 Z" fill={darkMode ? "#1b1e25" : "#fffef9"} />
      {/* Retro swept hair + minimal head contour */}
      <circle cx="20" cy="16.2" r="5.6" fill={darkMode ? "#1b1e25" : "#fffef9"} stroke={stroke} strokeWidth="1.8" />
      <path
        d="M14.2 15.2 C14.5 10.6, 20.5 8.8, 25.4 11.4 C24.6 13.8, 21.8 14.4, 18.6 13.6 C16.6 13.2, 15.2 14, 14.2 15.2 Z"
        fill={stroke}
      />
      {/* Diagonal marker / vintage handset accent */}
      <path
        d="M27.5 13 L32 8.5"
        stroke={accent}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="32.2" cy="8.2" r="1.4" fill="#dc2626" />
    </svg>
  );
}
