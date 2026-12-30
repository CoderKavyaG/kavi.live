"use client";

import { useEffect, useMemo, useState } from "react";
import { TapeStrip } from "./BoardProps";
import { RoughBox } from "./RoughPrimitives";

interface ContribDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

/**
 * Vintage torn graph-paper GitHub Marker Tally Wall.
 * Never a standard SVG chart: every day is drawn like a real whiteboard marker stroke!
 */
export function MarkerTallyGraph({
  username = "CoderKavyaG",
  peakLabel = "↑ didn't sleep this week",
  blankTooltip = "0 public commits — working for company, couldn't ship public stuff",
}: {
  username?: string;
  peakLabel?: string;
  blankTooltip?: string;
} = {}) {
  const [days, setDays] = useState<ContribDay[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [hovered, setHovered] = useState<{ date: string; count: number; col: number; row: number } | null>(null);

  useEffect(() => {
    fetch("/api/github-contributions")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.days?.length) {
          setDays(d.days);
          setTotal(d.total || d.days.reduce((s: number, x: ContribDay) => s + x.count, 0));
        }
      })
      .catch(() => {});
  }, []);

  // Group into 24 columns (weeks) × 7 rows (days)
  const { weeks, peakWeekIdx } = useMemo(() => {
    const padded = days.length > 0 ? days : [];
    const cols: ContribDay[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      cols.push(padded.slice(i, i + 7));
    }
    let bestIdx = Math.max(0, cols.length - 6);
    let bestSum = -1;
    cols.forEach((week, idx) => {
      const sum = week.reduce((s, d) => s + d.count, 0);
      if (sum > bestSum) {
        bestSum = sum;
        bestIdx = idx;
      }
    });
    return { weeks: cols, peakWeekIdx: bestIdx };
  }, [days]);

  const CELL = 17;
  const GAP = 4;
  const W = Math.max(24, weeks.length) * (CELL + GAP) + 40;
  const H = 7 * (CELL + GAP) + 112;

  const fmtDate = (iso: string) => {
    try {
      return new Date(iso + "T00:00:00").toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    } catch {
      return iso;
    }
  };

  return (
    <div
      className="relative p-5 bg-[#fdfcf4] studio-widget"
      style={{
        width: W,
        minHeight: H,
        transform: "rotate(-3.2deg)",
        backgroundImage:
          "linear-gradient(rgba(37,99,235,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.08) 1px, transparent 1px)",
        backgroundSize: "14px 14px",
        boxShadow: "0 14px 32px -14px rgba(20,20,19,0.28)",
      }}
    >
      <TapeStrip rotate={-8} width={68} className="absolute -top-3 left-6 z-20" />
      <TapeStrip rotate={11} width={62} className="absolute -top-3 right-8 z-20" />
      <RoughBox width={W} height={H} seed={912} stroke="#141413" strokeWidth={2} className="absolute inset-0" />

      <div className="relative z-10 flex items-baseline justify-between gap-4 mb-3 px-1">
        <div className="font-marker text-2xl sm:text-3xl leading-none text-[#16a34a]">
          {total !== null ? `${total.toLocaleString()}+ commits in green ink` : "loading commits..."}
        </div>
        <div className="font-mono text-[9px] text-[#141413]/50 uppercase tracking-wider">
          @{username} · last 24w
        </div>
      </div>

      <div className="relative z-10 flex gap-[4px] px-1">
        {weeks.map((week, ci) => {
          const isPeak = ci === peakWeekIdx && weeks.length > 0;
          return (
            <div key={ci} className="relative flex flex-col gap-[4px]">
              {/* Red marker oval circling busiest streak week */}
              {isPeak && (
                <>
                  <div
                    className="pointer-events-none absolute -inset-1.5 rounded-[50%/40%] border-2 border-[#dc2626] -rotate-2 z-20"
                    style={{ borderStyle: "solid" }}
                  />
                  <div className="pointer-events-none absolute -bottom-11 left-1/2 -translate-x-1/2 whitespace-nowrap font-marker text-lg text-[#dc2626] rotate-1">
                    {peakLabel}
                  </div>
                </>
              )}

              {week.map((day, ri) => (
                <div
                  key={day.date}
                  data-clickable="true"
                  onMouseEnter={() => setHovered({ date: day.date, count: day.count, col: ci, row: ri })}
                  onMouseLeave={() => setHovered(null)}
                  className="w-[17px] h-[17px] flex items-center justify-center cursor-crosshair relative"
                >
                  <svg width="17" height="17" viewBox="0 0 17 17" className="overflow-visible">
                    {day.count === 0 && (
                      <circle cx="8.5" cy="8.5" r="1.1" fill="rgba(20,20,19,0.2)" />
                    )}
                    {day.count >= 1 && day.count <= 2 && (
                      <path d="M3 14 L14 3" stroke="#22c55e" strokeWidth="1.9" strokeLinecap="round" opacity="0.82" />
                    )}
                    {day.count >= 3 && day.count <= 5 && (
                      <g stroke="#16a34a" strokeWidth="2.1" strokeLinecap="round">
                        <path d="M2.5 14 L14 3" />
                        <path d="M3 3.5 L13.5 14" opacity="0.8" />
                      </g>
                    )}
                    {day.count >= 6 && (
                      <g>
                        <rect x="1.5" y="1.5" width="14" height="14" rx="2" fill="#16a34a" fillOpacity={day.count >= 9 ? 0.92 : 0.72} />
                        <path d="M2 13 L14 2.5 M4 15 L15 5" stroke="#141413" strokeWidth="1.1" strokeOpacity="0.45" strokeLinecap="round" />
                      </g>
                    )}
                  </svg>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {/* Tiny scribbled hover tooltip */}
      {hovered && (
        <div
          className={`absolute z-30 pointer-events-none px-2.5 py-1 bg-[#141413] text-white font-mono text-[10px] shadow-md ${
            hovered.count === 0 ? "max-w-[235px] leading-snug" : "whitespace-nowrap"
          }`}
          style={{
            left: Math.min(W - (hovered.count === 0 ? 245 : 140), Math.max(12, hovered.col * (CELL + GAP) + 12)),
            top: Math.max(2, hovered.row * (CELL + GAP) + 12),
            transform: "rotate(1.5deg)",
          }}
        >
          {hovered.count === 0
            ? `${fmtDate(hovered.date)} · ${blankTooltip}`
            : `${fmtDate(hovered.date)} · ${hovered.count} commit${hovered.count === 1 ? "" : "s"}`}
        </div>
      )}

      {/* Legend + blank-spots company note */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pt-11 px-1">
        <div className="flex items-center gap-4 font-mono text-[9px] text-[#141413]/55">
          <span className="inline-flex items-center gap-1">
            <svg width="10" height="10"><circle cx="5" cy="5" r="1.2" fill="#141413" opacity="0.3" /></svg> 0
          </span>
          <span className="inline-flex items-center gap-1">
            <svg width="10" height="10"><path d="M2 9 L9 2" stroke="#22c55e" strokeWidth="1.8" strokeLinecap="round" /></svg> 1–2
          </span>
          <span className="inline-flex items-center gap-1">
            <svg width="10" height="10"><path d="M1 9 L9 1 M1 1 L9 9" stroke="#16a34a" strokeWidth="1.6" strokeLinecap="round" /></svg> 3–5
          </span>
          <span className="inline-flex items-center gap-1">
            <svg width="10" height="10"><rect x="1" y="1" width="8" height="8" rx="1" fill="#16a34a" /></svg> 6+
          </span>
        </div>
        <div className="font-marker text-base text-[#2563eb]/90 -rotate-1">
          ↖ blank spots = locked in at company repo
        </div>
      </div>
    </div>
  );
}
