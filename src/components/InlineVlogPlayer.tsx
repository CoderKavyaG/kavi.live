"use client";

import { useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

/**
 * Clean, zero-chrome inline YouTube player.
 * - No title bar, no channel avatar, no CC/share/seekbar, no "More videos" pause strip.
 * - ONLY a Play/Pause control + tiny corner close ×.
 * - When paused, cleanly shields YouTube's built-in pause overlay behind a sleek backdrop.
 */
export function InlineVlogPlayer({
  youtubeId,
  title,
  posterSrc,
  onStop,
}: {
  youtubeId: string;
  title: string;
  posterSrc?: string;
  onStop?: () => void;
}) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [paused, setPaused] = useState(false);

  const sendCommand = (func: "pauseVideo" | "playVideo") => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({ event: "command", func, args: [] }),
      "*"
    );
  };

  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (paused) {
      sendCommand("playVideo");
      setPaused(false);
    } else {
      sendCommand("pauseVideo");
      setPaused(true);
    }
  };

  const embedUrl = `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&controls=0&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&fs=0&playsinline=1&enablejsapi=1`;

  return (
    <div
      className="relative w-full h-full bg-black overflow-hidden group"
      onClick={toggle}
    >
      {/* Cropped full-bleed iframe — blocks YouTube hover chrome */}
      <iframe
        ref={iframeRef}
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          border: 0,
          pointerEvents: "none",
          transform: "scale(1.36)",
          transformOrigin: "center center",
        }}
      />

      {/* Shield overlay while paused — hides YouTube's title bar, avatar, copy-link & "More videos" drawer */}
      {paused && (
        <div className="pointer-events-none absolute inset-0 z-10 bg-black/80 overflow-hidden">
          {posterSrc && (
            <img
              src={posterSrc}
              alt=""
              className="w-full h-full object-cover opacity-35 blur-[2px] scale-105"
            />
          )}
        </div>
      )}

      {/* Minimal Play / Pause toggle */}
      <button
        type="button"
        data-clickable="true"
        onClick={toggle}
        aria-label={paused ? "Play video" : "Pause video"}
        className="absolute inset-0 z-20 flex items-center justify-center bg-transparent cursor-pointer focus:outline-none"
      >
        <span
          className={`w-11 h-11 rounded-full bg-black/75 text-white border border-white/50 flex items-center justify-center shadow-lg transition-opacity duration-200 ${
            paused ? "opacity-100" : "opacity-0 group-hover:opacity-90"
          }`}
        >
          {paused ? (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          ) : (
            <Pause className="w-4 h-4 fill-current" />
          )}
        </span>
      </button>

      {/* Tiny corner close × */}
      {onStop && (
        <button
          type="button"
          data-clickable="true"
          aria-label="Close video"
          onClick={(e) => {
            e.stopPropagation();
            onStop();
          }}
          className="absolute top-1.5 right-1.5 z-30 w-6 h-6 rounded-full bg-black/80 text-white font-mono text-xs flex items-center justify-center border border-white/35 opacity-70 hover:opacity-100 hover:bg-[#dc2626] transition"
        >
          ×
        </button>
      )}
    </div>
  );
}
