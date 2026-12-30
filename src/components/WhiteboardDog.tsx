"use client";

import { useEffect, useRef, useState } from "react";
import { Send, X } from "lucide-react";

interface MascotAction {
  type: "zone" | "project" | "coffee" | "url";
  target?: "center" | "experience" | "projects" | "graveyard" | "blogs" | "photos" | "socials" | "contact";
  id?: string;
  url?: string;
  label: string;
}

interface ChatMsg {
  role: "dog" | "user";
  text: string;
  action?: MascotAction | null;
}

const QUICK_CHIPS = [
  "Wakeup waitlist",
  "Experience & Double.AI",
  "Top 5 projects",
  "Book a coffee chat",
];

type ByteMood = "idle" | "curious" | "excited" | "sleepy";

/**
 * Byte — Charismatic hand-drawn ink pup + TRUE comic speech balloon UI!
 * Zero rectangular yellow-header box:
 *  - Organic rounded comic cloud/balloon shape (#FFFEF9, thick black ink)
 *  - Actual curved comic pointer tail connecting straight to Byte's snout
 *  - Floating doodle × close button on top-right rim
 *  - Compact mobile balloon (~42vh max) with dim tap-outside backdrop
 */
export function WhiteboardDog({
  webPulse,
  zoomedOut,
  onAction,
}: {
  webPulse: number;
  zoomedOut: boolean;
  onAction: (action: MascotAction) => void;
}) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [excited, setExcited] = useState(false);
  const [sleepy, setSleepy] = useState(false);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: "dog",
      text: "woof! ask about Wakeup, The Double.AI, InTheBox, Top 5 builds — or let me web-pull you anywhere!",
    },
  ]);

  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const mood: ByteMood = excited ? "excited" : hovered ? "curious" : sleepy ? "sleepy" : "idle";

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, busy, open]);

  useEffect(() => {
    const resetIdle = () => {
      setSleepy(false);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => setSleepy(true), 25000);
    };
    const onMove = (e: MouseEvent) => {
      resetIdle();
      const dx = Math.max(-1, Math.min(1, (e.clientX - (window.innerWidth - 65)) / 420));
      const dy = Math.max(-1, Math.min(1, (e.clientY - (window.innerHeight - 150)) / 320));
      setEyeOffset({ x: dx * 1.9, y: dy * 1.6 });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    resetIdle();
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (webPulse === 0) return;
    setExcited(true);
    setSleepy(false);
    const t = setTimeout(() => setExcited(false), 1400);
    return () => clearTimeout(t);
  }, [webPulse]);

  const ask = async (q: string) => {
    if (!q.trim()) return;
    const recentReplies = messages
      .filter((m) => m.role === "dog")
      .slice(-6)
      .map((m) => m.text);
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/mascot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q, recentReplies }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "dog", text: data.reply || "woof!", action: data.action || null },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "dog", text: "dropped my red marker — try asking again!" },
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <style jsx>{`
        @keyframes byteTail {
          0%, 100% { transform: rotate(-12deg); }
          50% { transform: rotate(20deg); }
        }
        @keyframes byteBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-7px); }
        }
        @keyframes zFloat {
          0% { transform: translateY(0); opacity: 0.9; }
          100% { transform: translateY(-22px); opacity: 0; }
        }
        .byte-tail {
          transform-origin: 86px 70px;
          animation: byteTail 0.85s ease-in-out infinite;
        }
        .byte-tail-fast {
          transform-origin: 86px 70px;
          animation: byteTail 0.25s ease-in-out infinite;
        }
        .byte-excited {
          animation: byteBounce 0.35s ease-in-out infinite;
        }
        .z-float {
          animation: zFloat 1.9s ease-out infinite;
        }
      `}</style>

      {/* Transparent dimmed tap-outside-to-close backdrop (mobile) */}
      {open && (
        <div
          className="fixed inset-0 z-[65] bg-black/15 sm:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Organic Comic Speech Balloon (NO rectangular yellow header bar!) */}
      {open && (
        <div
          data-clickable="true"
          className="fixed inset-x-4 bottom-24 sm:inset-x-auto sm:right-[108px] sm:bottom-[102px] z-[70] sm:w-[330px] max-h-[43vh] sm:max-h-[400px] flex flex-col"
        >
          {/* Floating doodle close button on top-right curve */}
          <button
            type="button"
            onClick={() => setOpen(false)}
            title="Close balloon"
            className="absolute -top-3 -right-2 z-30 w-8 h-8 rounded-full bg-white border-[2.5px] border-[#141413] shadow-[2px_2px_0_#141413] flex items-center justify-center hover:bg-[#fde047] transition"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Tiny doodle paws peeking over top rim */}
          <svg
            width="54"
            height="18"
            viewBox="0 0 54 18"
            className="pointer-events-none absolute -top-3 left-8 z-20"
            aria-hidden="true"
          >
            <path d="M4 16 C4 5, 20 5, 20 16" fill="#fff" stroke="#141413" strokeWidth="2.3" />
            <path d="M9 10 V14 M14 9 V14" stroke="#141413" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M32 16 C32 6, 48 6, 48 16" fill="#fff" stroke="#141413" strokeWidth="2.3" />
            <path d="M37 11 V14 M42 10 V14" stroke="#141413" strokeWidth="1.4" strokeLinecap="round" />
          </svg>

          {/* Speech Balloon Body */}
          <div
            className="relative flex flex-col flex-1 min-h-0 bg-[#FFFEF9] border-[2.6px] border-[#141413] px-4 pt-4 pb-3 overflow-hidden"
            style={{
              borderRadius: "32px 28px 26px 34px / 24px 30px 26px 28px",
              boxShadow: "6px 7px 0 rgba(20,20,19,0.88)",
            }}
          >
            {/* Conversation thread */}
            <div className="flex-1 overflow-y-auto sleek-scroll pr-1 space-y-2">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex flex-col gap-1 ${m.role === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[92%] px-3 py-1.5 text-sm leading-snug ${
                      m.role === "dog"
                        ? "font-marker text-[19px] text-[#141413]"
                        : "bg-[#fef08a] border border-[#141413] rounded-2xl font-mono text-[10.5px] text-[#141413]"
                    }`}
                  >
                    {m.text}
                  </div>
                  {m.action && (
                    <button
                      type="button"
                      onClick={() => {
                        onAction(m.action!);
                        if (window.innerWidth < 640) setOpen(false);
                      }}
                      className="max-w-full text-left px-3 py-1 rounded-full bg-[#141413] text-white font-mono text-[9.5px] font-bold hover:bg-[#dc2626] transition"
                    >
                      {m.action.label}
                    </button>
                  )}
                </div>
              ))}
              {busy && (
                <div className="font-marker text-lg text-[#141413]/55 animate-pulse pl-2">
                  *scribbling...*
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Soft yellow-highlighter quick chips */}
            <div className="pt-2 flex flex-wrap gap-1.5 shrink-0" role="group" aria-label="Quick prompts">
              {QUICK_CHIPS.map((c) => (
                <button
                  key={c}
                  type="button"
                  title={`Ask Byte: ${c}`}
                  aria-label={`Ask Byte about ${c}`}
                  onClick={() => ask(c)}
                  className="px-2 py-0.5 rounded-full bg-[#fef9c3] border border-[#141413]/45 hover:bg-[#fde047] hover:border-[#141413] font-mono text-[9px] transition"
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Sketchy underline input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(input);
              }}
              className="mt-2 pt-2 border-t border-dashed border-[#141413]/25 flex items-center gap-2 shrink-0"
            >
              <input
                name="byte-question"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="whisper to byte..."
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-full bg-white border border-[#141413]/60 font-mono text-[10.5px] focus:outline-none focus:border-[#141413]"
              />
              <button
                type="submit"
                className="w-7 h-7 rounded-full bg-[#141413] text-white flex items-center justify-center hover:bg-[#dc2626] transition shrink-0"
                aria-label="Send to Byte"
              >
                <Send className="w-3 h-3" />
              </button>
            </form>
          </div>

          {/* Curved comic pointer tail pointing straight at Byte's snout! */}
          <svg
            width="36"
            height="34"
            viewBox="0 0 36 34"
            className="hidden sm:block pointer-events-none absolute -right-[27px] bottom-5 z-20"
            aria-hidden="true"
          >
            <path
              d="M0 4 C14 8, 22 14, 34 26 C20 22, 8 22, 0 26 Z"
              fill="#FFFEF9"
              stroke="#141413"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M0 6 V24" stroke="#FFFEF9" strokeWidth="4" />
          </svg>
        </div>
      )}

      {/* Side-Peeking Redesigned Ink Pup */}
      <div className="fixed right-0 bottom-20 sm:bottom-20 z-40 pointer-events-none">
        <button
          type="button"
          data-clickable="true"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onClick={() => setOpen((v) => !v)}
          title="Chat with Byte"
          className={`pointer-events-auto relative focus:outline-none transition-transform duration-300 ${
            mood === "excited" ? "byte-excited" : ""
          }`}
          style={{
            transform:
              zoomedOut && !open
                ? "translateX(44px)"
                : mood === "curious" || mood === "excited" || open
                  ? "translateX(-4px)"
                  : "translateX(10px)",
          }}
        >
          {mood === "excited" && (
            <div className="absolute -top-7 left-0 bg-[#fef08a] border-2 border-[#141413] rounded-full px-2.5 py-0.5 font-marker text-xl leading-none -rotate-6 shadow-[2px_2px_0_#141413]">
              woof!
            </div>
          )}
          {mood === "curious" && !open && (
            <div className="absolute -top-6 left-1 bg-white border border-[#141413] rounded-full px-2 py-0.5 font-marker text-base leading-none rotate-3">
              ask me?
            </div>
          )}
          {mood === "sleepy" && !open && (
            <div className="absolute -top-6 left-6 font-marker text-2xl text-[#141413]/60 z-float">
              zZz
            </div>
          )}

          <svg width="102" height="114" viewBox="0 0 102 114" className="overflow-visible">
            <path
              d="M86 70 Q98 55 94 42"
              stroke="#141413"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
              className={mood === "excited" ? "byte-tail-fast" : "byte-tail"}
            />
            <path
              d="M102 52 C78 52, 56 66, 54 106 L102 106 Z"
              fill="#fcfcfa"
              stroke="#141413"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M74 82 L78 88 M82 78 L86 85 M68 92 L72 97" stroke="#141413" strokeWidth="1.2" opacity="0.25" strokeLinecap="round" />
            <path
              d={
                mood === "excited" || mood === "curious"
                  ? "M36 32 Q22 4 46 15 L44 28"
                  : "M34 34 Q14 38 20 58 Q28 56 32 48 L36 42"
              }
              fill="#e4e4e7"
              stroke="#141413"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path d="M66 20 Q78 6 82 28 L72 34" fill="#e4e4e7" stroke="#141413" strokeWidth="2.3" strokeLinejoin="round" />
            <path
              d="M28 42 C24 22, 56 12, 74 26 C84 35, 82 54, 72 62 C62 69, 44 68, 34 61 C24 56, 20 50, 28 42 Z"
              fill="#ffffff"
              stroke="#141413"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M27 50 L22 52 M29 55 L24 58 M76 47 L81 49" stroke="#141413" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M48 18 L52 10 L56 17 L61 11 L62 19" fill="none" stroke="#141413" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            <path d={mood === "curious" ? "M38 29 Q43 26 47 29" : "M38 32 Q43 30 47 32"} stroke="#141413" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <path d={mood === "curious" ? "M57 27 Q62 24 66 28" : "M57 31 Q62 29 66 31"} stroke="#141413" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            <g stroke="#141413" strokeWidth="2" fill="rgba(219,234,254,0.22)">
              <circle cx="43" cy="40" r="8.2" />
              <circle cx="62" cy="39" r="8.2" />
              <path d="M51.2 39.5 H53.8" fill="none" />
              <path d="M69.8 38 L80 35" fill="none" strokeWidth="1.7" />
            </g>
            {mood === "sleepy" ? (
              <>
                <path d="M39 40 Q43 43 47 40" stroke="#141413" strokeWidth="2" fill="none" strokeLinecap="round" />
                <path d="M58 39 Q62 42 66 39" stroke="#141413" strokeWidth="2" fill="none" strokeLinecap="round" />
              </>
            ) : (
              <>
                <circle cx={43 + eyeOffset.x} cy={40 + eyeOffset.y} r="2.7" fill="#141413" />
                <circle cx={62 + eyeOffset.x} cy={39 + eyeOffset.y} r="2.7" fill="#141413" />
                <circle cx={44 + eyeOffset.x} cy={39 + eyeOffset.y} r="0.9" fill="#ffffff" />
                <circle cx={63 + eyeOffset.x} cy={38 + eyeOffset.y} r="0.9" fill="#ffffff" />
              </>
            )}
            <ellipse cx="52" cy="49.5" rx="4.5" ry="3.2" fill="#141413" />
            <path d="M44 54.5 Q52 60 60 54" stroke="#141413" strokeWidth="2" fill="none" strokeLinecap="round" />
            {mood === "excited" && (
              <path d="M49 57 Q52 64 55 57 Z" fill="#f43f5e" stroke="#141413" strokeWidth="1.4" />
            )}
            <path d="M46 66 Q66 71 84 62" stroke="#dc2626" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <circle cx="56" cy="72" r="5" fill="#fde047" stroke="#141413" strokeWidth="1.5" />
            <text x="56" y="74.5" textAnchor="middle" fontSize="5.2" fontFamily="monospace" fontWeight="900" fill="#141413">
              &lt;/&gt;
            </text>
            <g transform="rotate(-14 38 82)">
              <rect x="14" y="74" width="32" height="7.5" rx="2" fill="#ffffff" stroke="#141413" strokeWidth="1.8" />
              <rect x="14" y="74" width="8" height="7.5" rx="1.5" fill="#dc2626" stroke="#141413" strokeWidth="1.5" />
              <path d="M14 76 L9 77.7 L14 79.5 Z" fill="#dc2626" stroke="#141413" strokeWidth="1.2" />
              <rect x="38" y="74" width="8" height="7.5" rx="1" fill="#141413" />
            </g>
            <path d="M48 79 C36 77, 30 85, 38 92 L58 90 C62 84, 58 78, 48 79 Z" fill="#ffffff" stroke="#141413" strokeWidth="2.1" />
            <path d="M42 84 L41 88 M47 84 L47 89" stroke="#141413" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </>
  );
}
