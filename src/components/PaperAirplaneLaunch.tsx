"use client";

import { useEffect } from "react";

/**
 * Fullscreen sketchy paper-airplane flight animation launched when a visitor
 * sends a private note via "Fold & Toss ✈".
 */
export function PaperAirplaneLaunch({
  active,
  onDone,
}: {
  active: boolean;
  onDone: () => void;
}) {
  useEffect(() => {
    if (!active) return;
    const t = setTimeout(onDone, 1300);
    return () => clearTimeout(t);
  }, [active, onDone]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 z-[95] pointer-events-none overflow-hidden">
      <style jsx>{`
        @keyframes planeFly {
          0% {
            transform: translate(18vw, 72vh) rotate(-18deg) scale(1);
            opacity: 1;
          }
          45% {
            transform: translate(52vw, 34vh) rotate(-26deg) scale(1.15);
            opacity: 1;
          }
          100% {
            transform: translate(106vw, -12vh) rotate(-32deg) scale(0.75);
            opacity: 0;
          }
        }
        @keyframes trailDraw {
          0% { stroke-dashoffset: 1200; opacity: 0.9; }
          80% { stroke-dashoffset: 0; opacity: 0.85; }
          100% { stroke-dashoffset: 0; opacity: 0; }
        }
        .plane-go {
          animation: planeFly 1.25s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .trail-go {
          stroke-dasharray: 10 10;
          animation: trailDraw 1.2s ease-out forwards;
        }
      `}</style>

      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1000 700" preserveAspectRatio="none">
        <path
          d="M 180 510 Q 480 280 1020 -40"
          fill="none"
          stroke="#dc2626"
          strokeWidth="2.5"
          className="trail-go"
        />
      </svg>

      <div className="plane-go absolute top-0 left-0">
        <svg width="78" height="58" viewBox="0 0 78 58">
          <path d="M4 28 L74 4 L48 54 L36 34 Z" fill="#fef9c3" stroke="#141413" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M74 4 L36 34 L38 50 L48 39" fill="#fde047" stroke="#141413" strokeWidth="2" strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
