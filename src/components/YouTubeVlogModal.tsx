"use client";

import { useEffect } from "react";
import { ExternalLink, X } from "lucide-react";

export interface YouTubeVlogEntry {
  id: string;
  youtubeId: string;
  title: string;
  date: string;
  excerpt?: string;
  thumbnailSrc?: string;
}

/**
 * Compact lazy-loaded YouTube Cinema / Tape Modal.
 * Only mounts the youtube-nocookie iframe when clicked (0ms initial page load).
 */
export function YouTubeVlogModal({
  vlog,
  onClose,
}: {
  vlog: YouTubeVlogEntry | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!vlog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [vlog, onClose]);

  if (!vlog) return null;

  const embedUrl = `https://www.youtube-nocookie.com/embed/${vlog.youtubeId}?autoplay=1&rel=0`;
  const watchUrl = `https://www.youtube.com/watch?v=${vlog.youtubeId}`;

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/55 backdrop-blur-[2px] p-3 sm:p-6 flex items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl bg-[#18181b] text-white border-[3px] border-[#141413] shadow-[10px_10px_0_#dc2626] overflow-hidden">
        {/* Top Tape Header */}
        <div className="px-4 sm:px-5 py-3 bg-[#141413] border-b border-white/15 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="font-mono text-[9.5px] text-rose-400 font-bold uppercase tracking-wider">
              ▶ YT · @kkavikehnachahtehai · {vlog.date}
            </div>
            <h2 className="font-marker text-2xl sm:text-3xl leading-tight truncate text-white">
              {vlog.title}
            </h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex px-2.5 py-1.5 bg-[#fef08a] text-[#141413] border border-[#141413] font-mono text-[10px] font-bold items-center gap-1 hover:bg-white transition"
            >
              Open on YouTube <ExternalLink className="w-3 h-3" />
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close video modal"
              title="Close (Esc)"
              className="w-8 h-8 border border-white/40 hover:bg-white hover:text-black flex items-center justify-center transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 16:9 Privacy-Enhanced Embed */}
        <div className="relative w-full aspect-video bg-black overflow-hidden">
          <iframe
            src={embedUrl}
            title={vlog.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0 block"
          />
        </div>

        {/* Description + Mobile YouTube link */}
        <div className="px-4 sm:px-5 py-3 bg-[#1c1c20] border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-white/75 leading-relaxed max-w-xl line-clamp-3">
            {vlog.excerpt || "Real vlog from @kkavikehnachahtehai."}
          </p>
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="sm:hidden px-3 py-1.5 bg-[#fef08a] text-[#141413] font-mono text-[10px] font-bold inline-flex items-center gap-1"
          >
            Open on YouTube <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
