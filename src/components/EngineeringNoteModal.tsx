"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, X } from "lucide-react";
import { FormattedMarkdown } from "./RichTextEditor";

export interface DeepDiveProject {
  id: string;
  title: string;
  markerColor: string;
  architecture: string;
  hardestBug: string;
  tradeoffs: string;
  stack: string[];
}

/**
 * Physical engineer's Lab Blueprint Dossier + Hand-Drawn Cassette Tape / Walkman Deck.
 * - Black binder clip at top edge
 * - Engineering cyan-grey graph paper (#FAF9F5)
 * - Red-pen margin markups & yellow highlighter energy
 * - Two physically spinning tape reels + live bouncing ink waveform while speaking!
 */
export function EngineeringNoteModal({
  project,
  onClose,
}: {
  project: DeepDiveProject | null;
  onClose: () => void;
}) {
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState<1 | 1.25 | 1.5>(1);
  const [activeIdx, setActiveIdx] = useState<number>(-1);
  const [supported, setSupported] = useState(true);
  const cancelRef = useRef(false);

  const sections = project
    ? [
        {
          label: "Architecture",
          margin: "← core spine",
          accent: "#2563eb",
          text: project.architecture,
        },
        {
          label: "Dead Ends / What Broke",
          margin: "← red-pen pain!",
          accent: "#dc2626",
          text: project.hardestBug,
        },
        {
          label: "Trade-offs & Aha Moment",
          margin: "← worth remembering",
          accent: "#16a34a",
          text: project.tradeoffs,
        },
      ]
    : [];

  const stopSpeech = () => {
    cancelRef.current = true;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
    setPaused(false);
    setActiveIdx(-1);
  };

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => stopSpeech();
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        stopSpeech();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose]);

  if (!project) return null;

  const stripMd = (s: string) =>
    (s || "").replace(/\*\*|==|\*|`|##\s?|>\s?|-\s?/g, "");

  const speakFrom = (index: number, useRate: number) => {
    if (!("speechSynthesis" in window)) return;
    if (index >= sections.length) {
      setSpeaking(false);
      setPaused(false);
      setActiveIdx(-1);
      return;
    }
    cancelRef.current = false;
    setSpeaking(true);
    setPaused(false);
    setActiveIdx(index);

    const s = sections[index];
    const utter = new SpeechSynthesisUtterance(`${s.label}. ${stripMd(s.text)}`);
    utter.rate = useRate;
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => /google us english|samantha|daniel|natural/i.test(v.name)) ||
      voices.find((v) => v.lang.startsWith("en"));
    if (preferred) utter.voice = preferred;
    utter.onend = () => {
      if (!cancelRef.current) speakFrom(index + 1, useRate);
    };
    utter.onerror = () => {
      setSpeaking(false);
      setActiveIdx(-1);
    };
    window.speechSynthesis.speak(utter);
  };

  const togglePlay = () => {
    if (!supported) return;
    if (speaking && !paused) {
      window.speechSynthesis.pause();
      setPaused(true);
    } else if (speaking && paused) {
      window.speechSynthesis.resume();
      setPaused(false);
    } else {
      window.speechSynthesis.cancel();
      speakFrom(0, rate);
    }
  };

  const cycleRate = () => {
    const next: 1 | 1.25 | 1.5 = rate === 1 ? 1.25 : rate === 1.25 ? 1.5 : 1;
    setRate(next);
    if (speaking) {
      const resumeIdx = Math.max(0, activeIdx);
      stopSpeech();
      setTimeout(() => speakFrom(resumeIdx, next), 60);
    }
  };

  const isSpinning = speaking && !paused;

  return (
    <div
      className="fixed inset-0 z-[85] bg-[#141413]/55 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopSpeech();
          onClose();
        }
      }}
    >
      <style jsx>{`
        @keyframes reelSpin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes vuBounce {
          0%, 100% { transform: scaleY(0.25); }
          50% { transform: scaleY(1); }
        }
        .reel-spin {
          animation: reelSpin 2.2s linear infinite;
          transform-origin: center;
        }
        .vu-bar {
          transform-origin: bottom;
          animation: vuBounce 0.55s ease-in-out infinite;
        }
      `}</style>

      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col">
        {/* Physical Black Binder Clip at top edge */}
        <svg
          width="74"
          height="32"
          viewBox="0 0 74 32"
          className="absolute -top-5 left-1/2 -translate-x-1/2 z-30 pointer-events-none"
          aria-hidden="true"
        >
          <path d="M22 18 C16 2, 34 2, 31 18" fill="none" stroke="#141413" strokeWidth="2.4" />
          <path d="M52 18 C58 2, 40 2, 43 18" fill="none" stroke="#141413" strokeWidth="2.4" />
          <path d="M12 16 L62 16 L58 31 L16 31 Z" fill="#18181b" stroke="#141413" strokeWidth="2" />
          <path d="M20 20 L54 20" stroke="#71717a" strokeWidth="1.5" strokeLinecap="round" />
        </svg>

        {/* Blueprint Dossier Sheet */}
        <div
          className="w-full max-h-[90vh] border-2 border-[#141413] shadow-[10px_10px_0_#141413] flex flex-col overflow-hidden"
          style={{
            backgroundColor: "#FAF9F5",
            backgroundImage:
              "linear-gradient(rgba(37,99,235,0.065) 1px, transparent 1px), linear-gradient(90deg, rgba(37,99,235,0.065) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          {/* Header */}
          <div className="px-6 pt-5 pb-3 border-b-2 border-[#141413] bg-white/85 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3 min-w-0 pr-2">
              <span
                className="w-3.5 h-3.5 rounded-full border-2 border-[#141413] shrink-0"
                style={{ backgroundColor: project.markerColor }}
              />
              <div className="min-w-0">
                <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#2563eb] font-bold">
                  lab dossier · blueprint file
                </div>
                <div className="font-marker text-2xl sm:text-3xl leading-tight truncate">
                  {project.title} — Engineering Notes
                </div>
              </div>
            </div>
            <button
              onClick={() => {
                stopSpeech();
                onClose();
              }}
              className="w-8 h-8 border-2 border-[#141413] bg-white hover:bg-[#141413] hover:text-white flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Hand-Drawn Cassette Tape / Walkman Recite Deck */}
          <div className="px-5 py-3 bg-[#fef9c3] border-b-2 border-[#141413] flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3">
              {/* Mini Cassette SVG with physically spinning dual reels */}
              <div className="px-2 py-1.5 bg-[#18181b] border-2 border-[#141413] rounded-sm flex items-center gap-2">
                <svg width="20" height="20" viewBox="0 0 20 20" className={isSpinning ? "reel-spin" : ""}>
                  <circle cx="10" cy="10" r="8" fill="#fafafa" stroke="#141413" strokeWidth="1.4" />
                  <circle cx="10" cy="10" r="2.2" fill="#141413" />
                  <path d="M10 2 L10 6 M10 14 L10 18 M2 10 L6 10 M14 10 L18 10" stroke="#141413" strokeWidth="1.4" />
                </svg>
                <div className="w-7 h-2 bg-zinc-700 rounded-sm overflow-hidden flex items-center">
                  <div className={`h-full bg-[#fde047] transition-all ${isSpinning ? "w-2/3" : "w-1/3"}`} />
                </div>
                <svg width="20" height="20" viewBox="0 0 20 20" className={isSpinning ? "reel-spin" : ""}>
                  <circle cx="10" cy="10" r="8" fill="#fafafa" stroke="#141413" strokeWidth="1.4" />
                  <circle cx="10" cy="10" r="2.2" fill="#141413" />
                  <path d="M10 2 L10 6 M10 14 L10 18 M2 10 L6 10 M14 10 L18 10" stroke="#141413" strokeWidth="1.4" />
                </svg>
              </div>

              <button
                onClick={togglePlay}
                disabled={!supported}
                className="px-3.5 py-1.5 bg-[#141413] text-white font-mono text-xs font-bold inline-flex items-center gap-1.5 hover:opacity-90 disabled:opacity-40"
              >
                {isSpinning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" /> PAUSE
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" /> RECITE
                  </>
                )}
              </button>

              <button
                onClick={cycleRate}
                className="px-2.5 py-1.5 bg-white border-2 border-[#141413] font-mono text-xs font-bold hover:bg-black/5"
                title="Cycle speed: 1× / 1.25× / 1.5×"
              >
                {rate}×
              </button>

              {speaking && (
                <button
                  onClick={stopSpeech}
                  className="px-2 py-1 font-mono text-[11px] underline text-[#dc2626]"
                >
                  stop
                </button>
              )}
            </div>

            {/* Live Animated Ink VU Meter / Waveform */}
            <div className="flex items-end gap-[3px] h-6 px-2" aria-hidden="true">
              {[0.1, 0.25, 0.05, 0.35, 0.15, 0.3, 0.08, 0.22].map((delay, idx) => (
                <span
                  key={idx}
                  className={`w-[3px] bg-[#141413] rounded-t ${isSpinning ? "vu-bar" : ""}`}
                  style={{
                    height: isSpinning ? "100%" : `${24 + (idx % 3) * 14}%`,
                    animationDelay: `${delay}s`,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Blueprint Body with Red-Pen Margin Callouts */}
          <div className="flex-1 overflow-y-auto sleek-scroll p-6 sm:p-8 pb-12 space-y-6">
            {sections.map((sec, i) => {
              const isActive = activeIdx === i;
              return (
                <div
                  key={sec.label}
                  onClick={() => {
                    if (!supported) return;
                    stopSpeech();
                    setTimeout(() => speakFrom(i, rate), 40);
                  }}
                  className={`relative p-5 border-2 transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#fef08a]/85 border-[#141413] shadow-[5px_5px_0_#141413]"
                      : "bg-white/90 border-[#141413]/35 hover:border-[#141413]"
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5 pb-1.5 border-b border-dashed border-[#141413]/20">
                    <div
                      className={`font-marker text-2xl sm:text-3xl leading-none ${
                        i === 1 ? "decoration-[#dc2626] decoration-2" : ""
                      }`}
                      style={{ color: isActive ? "#141413" : sec.accent }}
                    >
                      {i === 1 ? (
                        <>
                          <span className="line-through opacity-55 mr-2 text-xl">it worked first try</span>
                          {sec.label}
                        </>
                      ) : (
                        sec.label
                      )}
                      {isActive ? " 🔊" : ""}
                    </div>
                    <span
                      className="font-marker text-lg -rotate-2"
                      style={{ color: sec.accent }}
                    >
                      {sec.margin}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm leading-relaxed text-[#141413]/85">
                    <FormattedMarkdown text={sec.text} />
                  </div>
                </div>
              );
            })}

            <div className="pt-2 flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[10px] uppercase text-[#141413]/50 mr-1">
                stack:
              </span>
              {project.stack.map((t) => (
                <span
                  key={t}
                  className="font-mono text-[10px] px-2 py-0.5 bg-white border border-[#141413]/65"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
