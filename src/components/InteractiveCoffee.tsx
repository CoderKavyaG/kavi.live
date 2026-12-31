"use client";

import { useState } from "react";
import { Calendar, X } from "lucide-react";

const WHERE_OPTIONS = [
  "☕ 15-min virtual (GMeet)",
  "📍 Chandigarh IRL",
];

const ABOUT_OPTIONS = [
  "Hire / Role",
  "Collab",
  "Tech Chat",
  "Just Saying Hi",
];

const TIME_SLOTS = [
  "Weekday Eve IST",
  "Weekend Morning",
  "Flexible — email me",
];

function ReceiptEdge({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 360 12"
      preserveAspectRatio="none"
      className={`w-full h-3 block ${flip ? "rotate-180" : ""}`}
      aria-hidden="true"
    >
      <path
        d="M0 12 L0 4 L12 10 L24 2 L36 9 L48 1 L60 10 L72 3 L84 9 L96 1 L108 10 L120 2 L132 9 L144 2 L156 10 L168 1 L180 9 L192 3 L204 10 L216 2 L228 9 L240 1 L252 10 L264 3 L276 9 L288 1 L300 10 L312 2 L324 9 L336 2 L348 10 L360 4 L360 12 Z"
        fill="#fffdf5"
      />
      <path
        d="M0 4 L12 10 L24 2 L36 9 L48 1 L60 10 L72 3 L84 9 L96 1 L108 10 L120 2 L132 9 L144 2 L156 10 L168 1 L180 9 L192 3 L204 10 L216 2 L228 9 L240 1 L252 10 L264 3 L276 9 L288 1 L300 10 L312 2 L324 9 L336 2 L348 10 L360 4"
        fill="none"
        stroke="#141413"
        strokeWidth="1.8"
      />
    </svg>
  );
}

/**
 * Living Iced Coffee micro-interaction + Torn Thermal Café Receipt Modal.
 * Separate independent chip groups:
 *  - Row 1: Where (15-min virtual GMeet / Chandigarh IRL)
 *  - Row 2: About (Hire / Role, Collab, Tech Chat, Just Saying Hi)
 *  - Row 3: Quick Time Slot Preference + optional Cal.com booking URL
 */
export function InteractiveCoffee({
  externalOpen,
  onExternalClose,
  calUrl,
  timeSlots,
  venueLabel,
}: {
  externalOpen?: boolean;
  onExternalClose?: () => void;
  calUrl?: string;
  timeSlots?: string[];
  venueLabel?: string;
}) {
  const activeSlots = Array.isArray(timeSlots) && timeSlots.length > 0 ? timeSlots : TIME_SLOTS;
  const activeWhere = venueLabel ? [venueLabel, ...WHERE_OPTIONS.filter((w) => w !== venueLabel)] : WHERE_OPTIONS;
  const [hovered, setHovered] = useState(false);
  const [promptVisible, setPromptVisible] = useState(false);
  const [napkinOpen, setNapkinOpen] = useState(false);

  const [where, setWhere] = useState(activeWhere[0]);
  const [about, setAbout] = useState(ABOUT_OPTIONS[0]);
  const [timeSlot, setTimeSlot] = useState(activeSlots[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [ordered, setOrdered] = useState(false);

  const bookingUrl = calUrl || process.env.NEXT_PUBLIC_CAL_URL || "";
  const showNapkin = napkinOpen || Boolean(externalOpen);

  const closeNapkin = () => {
    setNapkinOpen(false);
    setOrdered(false);
    onExternalClose?.();
  };

  const submitCoffee = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const vibeSummary = `${where} · ${about} · ${timeSlot}`;
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          contact: email,
          message: note || `Coffee chat request: ${vibeSummary}`,
          tag: "COFFEE DATE",
          vibe: vibeSummary,
        }),
      });
      if (res.ok) {
        setOrdered(true);
        setName("");
        setEmail("");
        setNote("");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => {
        setHovered(true);
        setPromptVisible(true);
      }}
      onMouseLeave={() => setHovered(false)}
    >
      <style jsx>{`
        @keyframes dripFall {
          0% { transform: translateY(0) scale(0.6); opacity: 0; }
          25% { transform: translateY(2px) scale(1); opacity: 0.95; }
          85% { transform: translateY(50px) scale(0.9, 1.3); opacity: 0.85; }
          100% { transform: translateY(56px) scale(1.6, 0.3); opacity: 0; }
        }
        @keyframes stainSpread {
          0% { transform: scale(0.75); opacity: 0.16; }
          50% { transform: scale(1.18); opacity: 0.36; }
          100% { transform: scale(1.0); opacity: 0.24; }
        }
        .drip-anim {
          animation: dripFall 1.45s cubic-bezier(0.55, 0.085, 0.68, 0.53) infinite;
        }
        .stain-anim {
          transform-origin: 44px 76px;
          animation: stainSpread 1.45s ease-out infinite;
        }
      `}</style>

      {/* Interactive Iced Coffee Cup */}
      <button
        type="button"
        data-clickable="true"
        onClick={() => setNapkinOpen(true)}
        className="relative cursor-pointer focus:outline-none group"
        title="Grab a coffee?"
      >
        <svg width="92" height="112" viewBox="0 0 92 112" className="overflow-visible">
          <ellipse
            cx="44"
            cy="88"
            rx="28"
            ry="9"
            fill="rgba(120, 53, 15, 0.09)"
            stroke="rgba(120, 53, 15, 0.32)"
            strokeWidth="2.5"
            strokeDasharray="10 4 14 3"
            className={hovered ? "stain-anim" : ""}
          />
          <g
            style={{
              transformOrigin: "44px 48px",
              transform: hovered ? "rotate(-12deg)" : "rotate(0deg)",
              transition: "transform 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          >
            <path d="M40 24 L48 4" stroke="#16a34a" strokeWidth="3.4" strokeLinecap="round" />
            <path d="M18 28 Q38 19 58 28" fill="#ffffff" stroke="#141413" strokeWidth="2" />
            <rect x="16" y="27" width="44" height="6" rx="2" fill="#fcfcfa" stroke="#141413" strokeWidth="2" />
            <path d="M21 33 L26 74 Q38 79 50 74 L55 33 Z" fill="#fffbeb" stroke="#141413" strokeWidth="2" />
            <path d="M24 44 L27 72 Q38 76 49 72 L52 44 Q38 47 24 44 Z" fill="rgba(120, 53, 15, 0.28)" />
            <rect x="29" y="46" width="9" height="8" rx="1.5" transform="rotate(-12 33 50)" fill="#ffffff" stroke="#141413" strokeWidth="1.4" />
            <rect x="40" y="50" width="8" height="8" rx="1.5" transform="rotate(14 44 54)" fill="#ffffff" stroke="#141413" strokeWidth="1.4" />
          </g>
          {hovered && (
            <path
              d="M22 36 C25 40 27 43 27 46 C27 49 24.8 51 22 51 C19.2 51 17 49 17 46 C17 43 19 40 22 36 Z"
              fill="#78350f"
              className="drip-anim"
            />
          )}
        </svg>
        <span className="pointer-events-none block font-mono text-[8.5px] -mt-3 text-center opacity-55 group-hover:opacity-100 transition-opacity whitespace-nowrap text-[var(--ink)]">
          coffee?
        </span>
      </button>

      {/* Casual Coaster Prompt */}
      {promptVisible && !showNapkin && (
        <div
          data-clickable="true"
          className="absolute left-[-215px] top-[-6px] w-[210px] bg-[#fffef7] border-2 border-[#141413] p-3 shadow-[4px_4px_0_#78350f] z-30 -rotate-2"
        >
          <div className="font-marker text-xl leading-snug text-[#141413]">
            iced latte? grab a 15-min coffee chat.
          </div>
          <div className="flex items-center gap-2 mt-2 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => {
                setPromptVisible(false);
                setNapkinOpen(true);
              }}
              className="px-2 py-1 bg-[#141413] text-white font-bold hover:opacity-90"
            >
              sure, let&apos;s talk →
            </button>
            <button
              type="button"
              onClick={() => setPromptVisible(false)}
              className="underline text-[#141413]/55 hover:text-[#141413]"
            >
              later
            </button>
          </div>
        </div>
      )}

      {/* Torn Thermal Café Receipt / Creased Paper Napkin Modal */}
      {showNapkin && (
        <div
          data-clickable="true"
          className="fixed inset-0 z-[90] bg-[#141413]/45 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeNapkin();
          }}
        >
          <div className="relative max-w-[420px] w-full max-h-[92vh] overflow-y-auto sleek-scroll -rotate-[0.6deg] drop-shadow-[0_18px_36px_rgba(0,0,0,0.32)]">
            <ReceiptEdge />

            <div
              className="relative bg-[#fffdf5] border-x-2 border-[#141413] px-5 sm:px-6 py-4 space-y-3"
              style={{
                backgroundImage:
                  "linear-gradient(180deg, rgba(120,53,15,0.03) 0%, transparent 48%, rgba(120,53,15,0.06) 49.5%, transparent 51%), radial-gradient(rgba(120,53,15,0.06) 1px, transparent 1px)",
                backgroundSize: "100% 100%, 10px 10px",
              }}
            >
              {/* Faint corner coffee-ring stamp */}
              <svg width="70" height="70" viewBox="0 0 70 70" className="pointer-events-none absolute -top-2 right-10 opacity-20">
                <circle cx="35" cy="35" r="24" fill="none" stroke="#78350f" strokeWidth="3.5" strokeDasharray="18 5 12 4" />
              </svg>

              <button
                type="button"
                onClick={closeNapkin}
                title="Close"
                className="absolute top-2.5 right-3 w-7 h-7 rounded-full border border-[#141413] bg-white hover:bg-[#141413] hover:text-white flex items-center justify-center z-10"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              {/* Ticket Header */}
              <div className="border-b-2 border-dashed border-[#141413]/30 pb-2.5 pr-8">
                <div className="flex items-center justify-between font-mono text-[9.5px] uppercase tracking-widest text-[#78350f]">
                  <span>ticket #042 · kavya&apos;s café</span>
                  <span>ist / remote</span>
                </div>
                <h3 className="font-marker text-3xl sm:text-4xl leading-none mt-1 text-[#141413]">
                  coffee date receipt
                </h3>
              </div>

              {ordered ? (
                <div className="py-7 text-center space-y-4">
                  <div className="inline-block border-4 border-[#dc2626] text-[#dc2626] px-4 py-2 font-mono text-xs sm:text-sm font-black tracking-wider -rotate-3">
                    ORDER SENT · REPLY FROM codecraftkavya@gmail.com
                  </div>
                  <div className="font-mono text-[10px] text-[#141413]/65 space-y-0.5">
                    <div>{where}</div>
                    <div>{about} · {timeSlot}</div>
                  </div>
                  <button
                    type="button"
                    onClick={closeNapkin}
                    className="px-5 py-2 bg-[#141413] text-white font-mono text-xs font-bold"
                  >
                    back to whiteboard
                  </button>
                </div>
              ) : (
                <form onSubmit={submitCoffee} className="space-y-3">
                  {/* ROW 1 — WHERE */}
                  <div className="space-y-1">
                    <div className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#78350f]">
                      01 · Where
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {WHERE_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setWhere(opt)}
                          className={`px-2 py-1.5 border-[1.6px] border-[#141413] font-mono text-[10px] transition ${
                            where === opt ? "bg-[#fef08a] font-bold shadow-[2px_2px_0_#141413]" : "bg-white hover:bg-black/5"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ROW 2 — ABOUT */}
                  <div className="space-y-1">
                    <div className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#78350f]">
                      02 · About
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {ABOUT_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAbout(opt)}
                          className={`px-2.5 py-1 border-[1.6px] border-[#141413] font-mono text-[10px] transition ${
                            about === opt ? "bg-[#dcfce7] font-bold shadow-[2px_2px_0_#16a34a]" : "bg-white hover:bg-black/5"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* ROW 3 — TIME SLOT */}
                  <div className="space-y-1">
                    <div className="font-mono text-[9px] font-bold uppercase tracking-wider text-[#78350f]">
                      03 · Time Slot (opt)
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setTimeSlot(slot)}
                          className={`px-2 py-1 border border-[#141413]/70 font-mono text-[9.5px] transition ${
                            timeSlot === slot ? "bg-[#dbeafe] border-[#141413] font-bold" : "bg-white/80 hover:bg-black/5"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-dashed border-[#141413]/25 pt-2.5 space-y-2">
                    <input
                      required
                      name="coffee-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="your name"
                      className="w-full px-3 py-2 bg-white border border-[#141413] font-mono text-xs focus:outline-none"
                    />
                    <input
                      required
                      type="email"
                      name="coffee-email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your email (so i can reply)"
                      className="w-full px-3 py-2 bg-white border border-[#141413] font-mono text-xs focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      name="coffee-note"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="2 lines on what we should chat about..."
                      className="w-full px-3 py-2 bg-white border border-[#141413] font-mono text-xs focus:outline-none resize-none"
                    />
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <button
                      type="submit"
                      disabled={sending}
                      className="w-full py-2.5 bg-[#141413] text-white font-mono text-xs font-bold hover:bg-[#78350f] transition disabled:opacity-50"
                    >
                      {sending ? "PRINTING TICKET..." : "SEND RECEIPT ORDER →"}
                    </button>
                    {bookingUrl && (
                      <a
                        href={bookingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2 bg-white border-2 border-[#141413] font-mono text-[10px] font-bold flex items-center justify-center gap-1.5 hover:bg-[#fef08a] transition"
                      >
                        <Calendar className="w-3.5 h-3.5" /> OR BOOK ON CAL.COM ↗
                      </a>
                    )}
                  </div>
                </form>
              )}

              <div className="border-t border-dashed border-[#141413]/25 pt-2 flex justify-between font-mono text-[8.5px] text-[#141413]/45 uppercase">
                <span>total: 1× coffee chat</span>
                <span>cost: $0.00</span>
              </div>
            </div>

            <ReceiptEdge flip />
          </div>
        </div>
      )}
    </div>
  );
}
