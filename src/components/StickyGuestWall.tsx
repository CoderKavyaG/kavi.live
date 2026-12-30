"use client";

import { useEffect, useState } from "react";
import { PushPin } from "./BoardProps";
import { BOARD_STICKERS, StickerId, StickerSvg } from "./WhiteboardStickers";

const STICKY_COLORS = [
  { name: "Yellow", hex: "#fef08a" },
  { name: "Pink", hex: "#fce7f3" },
  { name: "Mint", hex: "#dcfce7" },
  { name: "Blue", hex: "#dbeafe" },
];

const STAMPS = ["HIRING", "COLLAB", "FEEDBACK", "JUST SAYING HI"];
const MAX_PINS = 2;

export interface GuestNoteItem {
  id: string;
  author: string;
  text: string;
  stamp: string;
  color: string;
  stickerId?: StickerId | string;
  approved?: boolean;
  x: number;
  y: number;
  rotate: number;
}

interface PollView {
  id: string;
  question: string;
  accent: string;
  options: { id: string; label: string; votes: number }[];
  myVote: string | null;
  totalVotes: number;
}

type BoardTab = "pin" | "polls" | "song" | "dm";

function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("kavi_visitor_id");
  if (!id) {
    id = `v_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36)}`;
    localStorage.setItem("kavi_visitor_id", id);
  }
  return id;
}

/**
 * Live Interactive Community Board (#contact):
 * - 4 rough-underline mode tabs:
 *   1. Pin a Note / Sticker (2/2 limit + moderation)
 *   2. Live Board Polls (/api/polls, persisted hand-scribbled tally bars)
 *   3. Suggest a DHH / Coding Track (/api/messages tagged SONG REC)
 *   4. Direct DM / Coffee Date Receipt
 * - Live explorer mark tally counting real pins + poll votes
 */
export function StickyGuestWall({
  onLaunchPlane,
  onPinnedPublic,
  onOpenCoffee,
  publicPinCount = 0,
}: {
  onLaunchPlane: () => void;
  onPinnedPublic: (notes: GuestNoteItem[]) => void;
  onOpenCoffee?: () => void;
  publicPinCount?: number;
}) {
  const [mode, setMode] = useState<BoardTab>("pin");
  const [color, setColor] = useState(STICKY_COLORS[0].hex);
  const [stamp, setStamp] = useState(STAMPS[0]);
  const [stickerId, setStickerId] = useState<StickerId | null>(null);
  const [author, setAuthor] = useState("");
  const [contact, setContact] = useState("");
  const [text, setText] = useState("");
  const [songTitle, setSongTitle] = useState("");
  const [songArtist, setSongArtist] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ msg: string; isError?: boolean } | null>(null);
  const [remaining, setRemaining] = useState<number>(MAX_PINS);
  const [visitorId, setVisitorId] = useState("");
  const [polls, setPolls] = useState<PollView[]>([]);
  const [totalVotes, setTotalVotes] = useState(0);

  useEffect(() => {
    const vid = getOrCreateVisitorId();
    setVisitorId(vid);
    fetch(`/api/guest-notes?visitorId=${encodeURIComponent(vid)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (typeof d?.remainingPins === "number") setRemaining(d.remainingPins);
      })
      .catch(() => {});
    fetch(`/api/polls?visitorId=${encodeURIComponent(vid)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (Array.isArray(d?.polls)) setPolls(d.polls);
        if (typeof d?.totalVotes === "number") setTotalVotes(d.totalVotes);
      })
      .catch(() => {});
  }, []);

  const sendPrivate = async () => {
    if (!text.trim()) {
      setFeedback({ msg: "write a quick note first!", isError: true });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: author.trim() || "anon",
          contact: contact.trim() || "no reply handle",
          message: text.trim(),
          tag: stamp,
        }),
      });
      if (res.ok) {
        onLaunchPlane();
        setText("");
        setAuthor("");
        setContact("");
        setFeedback({ msg: "landed in kavya's inbox! ✈" });
      } else {
        setFeedback({ msg: "couldn't fold & send — try again.", isError: true });
      }
    } finally {
      setBusy(false);
    }
  };

  const sendSongRec = async () => {
    if (!songTitle.trim()) {
      setFeedback({ msg: "drop a track name first!", isError: true });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: author.trim() || "anon",
          contact: contact.trim() || "turntable queue",
          message: `🎵 ${songTitle.trim()}${songArtist.trim() ? ` — ${songArtist.trim()}` : ""}`,
          tag: "SONG REC",
        }),
      });
      if (res.ok) {
        setSongTitle("");
        setSongArtist("");
        setFeedback({ msg: "queued for kavya's vinyl rack! 🎵" });
      } else {
        setFeedback({ msg: "couldn't send track rec.", isError: true });
      }
    } finally {
      setBusy(false);
    }
  };

  const votePoll = async (pollId: string, optionId: string) => {
    if (!visitorId) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/polls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pollId, optionId, visitorId }),
      });
      const json = await res.json();
      if (Array.isArray(json.polls)) setPolls(json.polls);
      if (typeof json.totalVotes === "number") setTotalVotes(json.totalVotes);
      if (res.ok) {
        setFeedback({ msg: "vote tallied in marker! ✓" });
      } else {
        setFeedback({ msg: json.error || "already voted!", isError: true });
      }
    } finally {
      setBusy(false);
    }
  };

  const pinPublic = async (soloSticker?: StickerId) => {
    const chosenSticker = soloSticker || stickerId || undefined;
    const noteText = soloSticker ? "" : text.trim();
    if (!noteText && !chosenSticker) {
      setFeedback({ msg: "write a note or pick a sticker!", isError: true });
      return;
    }
    if (remaining <= 0) {
      setFeedback({
        msg: "2/2 public pins used! send a private plane instead ✈",
        isError: true,
      });
      return;
    }
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/guest-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author: author.trim() || "anon",
          text: noteText,
          stamp,
          color,
          stickerId: chosenSticker,
          visitorId,
        }),
      });
      const json = await res.json();
      if (typeof json.remainingPins === "number") setRemaining(json.remainingPins);
      if (res.ok && json.guestNotes) {
        onPinnedPublic(json.guestNotes);
        if (!soloSticker) {
          setText("");
          setStickerId(null);
        }
        setFeedback({
          msg: soloSticker
            ? `slapped! visible to you now — awaits kavya's approval for everyone`
            : "pinned! visible on your screen — awaits approval for everyone else",
        });
      } else {
        setFeedback({ msg: json.error || "blocked by board check!", isError: true });
      }
    } finally {
      setBusy(false);
    }
  };

  const totalMarks = publicPinCount + totalVotes;

  return (
    <div
      className="relative w-[440px] max-w-[92vw] p-5 pb-6 border-2 border-[#141413] transition-colors duration-200 sticky-ink community-board"
      style={{
        backgroundColor: color,
        transform: "rotate(-1.8deg)",
        boxShadow: "10px 10px 0 rgba(20,20,19,0.16), 5px 5px 0 rgba(20,20,19,0.12)",
      }}
    >
      {/* Stack of blank sheets underneath */}
      <div className="pointer-events-none absolute -bottom-2 -right-2 inset-x-2 top-2 -z-10 border border-[#141413]/40 bg-white community-sheet-1 rotate-2" />
      <div className="pointer-events-none absolute -bottom-3.5 -right-3.5 inset-x-3 top-3 -z-20 border border-[#141413]/25 bg-[#fef9c3] community-sheet-2 -rotate-1" />

      <PushPin color="#b45309" className="absolute -top-4 left-1/2 -translate-x-1/2 z-20" />

      <div className="relative z-10 space-y-2.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="font-marker text-3xl leading-none text-[#141413]">
              community board
            </div>
            <div className="font-mono text-[9px] text-[#141413]/65 mt-1 flex flex-wrap items-center gap-1.5">
              <span className="px-1.5 py-0.5 bg-white/85 border border-[#141413]/50 font-bold text-[#141413]">
                {totalMarks} {totalMarks === 1 ? "explorer" : "explorers"} left a mark
              </span>
              {mode === "pin" && (
                <span
                  className={`px-1.5 py-0.5 border font-bold ${
                    remaining > 0
                      ? "bg-white border-[#141413] text-[#16a34a]"
                      : "bg-[#fee2e2] border-[#dc2626] text-[#dc2626]"
                  }`}
                >
                  {remaining}/{MAX_PINS} pins
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-1.5 pt-1 shrink-0">
            {STICKY_COLORS.map((c) => (
              <button
                key={c.name}
                type="button"
                data-clickable="true"
                onClick={() => setColor(c.hex)}
                title={c.name}
                className={`w-4 h-4 rounded-full border-2 transition ${
                  color === c.hex ? "border-[#141413] scale-125" : "border-[#141413]/40"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>

        {/* Rough Marker-Underlined Mode Tabs */}
        <div className="flex items-center gap-1 border-b-2 border-dashed border-[#141413]/35 pb-1.5">
          {([
            { id: "pin", label: "📌 Pin" },
            { id: "polls", label: "📊 Polls" },
            { id: "song", label: "🎵 Track" },
            { id: "dm", label: "☕ DM" },
          ] as { id: BoardTab; label: string }[]).map((t) => (
            <button
              key={t.id}
              type="button"
              data-clickable="true"
              onClick={() => {
                setMode(t.id);
                setFeedback(null);
              }}
              className={`px-2 py-1 font-mono text-[10px] font-bold transition ${
                mode === t.id
                  ? "bg-[#141413] text-white -rotate-1"
                  : "bg-white/60 text-[#141413]/75 hover:bg-white"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: Pin a Note / Sticker */}
        {mode === "pin" && (
          <div className="space-y-2">
            <div className="bg-white/60 border border-dashed border-[#141413]/45 p-2 space-y-1">
              <div className="flex items-center justify-between font-mono text-[8.5px] text-[#141413]/60">
                <span>pick a sticker (attach or slap solo)</span>
                {stickerId && (
                  <button
                    type="button"
                    data-clickable="true"
                    onClick={() => pinPublic(stickerId)}
                    disabled={busy || remaining <= 0}
                    className="underline text-[#dc2626] font-bold disabled:opacity-40"
                  >
                    slap solo →
                  </button>
                )}
              </div>
              <div className="grid grid-cols-8 gap-1">
                {BOARD_STICKERS.map((st) => {
                  const active = stickerId === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      data-clickable="true"
                      title={`${st.label} sticker`}
                      onClick={() => setStickerId((prev) => (prev === st.id ? null : st.id))}
                      className={`aspect-square rounded-sm flex items-center justify-center border transition hover:scale-110 ${
                        active ? "border-2 border-[#dc2626] scale-110 shadow-sm" : "border-[#141413]/25"
                      }`}
                      style={{ backgroundColor: st.bg }}
                    >
                      <StickerSvg id={st.id} size={24} />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {STAMPS.map((s) => (
                <button
                  key={s}
                  type="button"
                  data-clickable="true"
                  onClick={() => setStamp(s)}
                  className={`px-2 py-0.5 font-mono text-[8.5px] font-bold border transition ${
                    stamp === s
                      ? "border-2 border-[#dc2626] text-[#dc2626] bg-white -rotate-1"
                      : "border-[#141413]/35 text-[#141413]/65 bg-white/50 hover:border-[#141413]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className="relative">
              <textarea
                data-clickable="true"
                rows={3}
                maxLength={240}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="write straight onto this sticky note..."
                className="w-full px-3 py-2 bg-white/75 border border-dashed border-[#141413]/60 font-marker text-2xl leading-snug text-[#141413] focus:outline-none resize-none placeholder:text-[#141413]/40"
              />
              {stickerId && (
                <div className="absolute -bottom-2 -right-2 rotate-12 pointer-events-none drop-shadow">
                  <StickerSvg id={stickerId} size={34} />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                data-clickable="true"
                maxLength={48}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="your name"
                className="px-2.5 py-1.5 bg-white/85 border border-[#141413]/60 font-mono text-[11px] text-[#141413] focus:outline-none"
              />
              <input
                data-clickable="true"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="email / @handle (opt)"
                className="px-2.5 py-1.5 bg-white/85 border border-[#141413]/60 font-mono text-[11px] text-[#141413] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <button
                type="button"
                data-clickable="true"
                disabled={busy}
                onClick={sendPrivate}
                className="py-2 px-2 bg-[#141413] text-white font-mono text-[10px] font-bold hover:opacity-90 disabled:opacity-50"
              >
                FOLD &amp; TOSS ✈
              </button>
              <button
                type="button"
                data-clickable="true"
                disabled={busy || remaining <= 0}
                onClick={() => pinPublic()}
                className="py-2 px-2 bg-white border-2 border-[#141413] text-[#141413] font-mono text-[10px] font-bold hover:bg-[#141413] hover:text-white transition disabled:opacity-40"
              >
                PIN PUBLICLY ({remaining})
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: Live Board Polls */}
        {mode === "polls" && (
          <div className="space-y-3 max-h-[345px] overflow-y-auto sleek-scroll pr-1">
            {polls.map((poll) => (
              <div key={poll.id} className="bg-white/85 border border-[#141413]/60 p-2.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-marker text-xl leading-none text-[#141413]">{poll.question}</div>
                  <span className="font-mono text-[8.5px] text-[#141413]/55 shrink-0">{poll.totalVotes} votes</span>
                </div>
                <div className="space-y-1">
                  {poll.options.map((opt) => {
                    const pct = poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                    const chosen = poll.myVote === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-clickable="true"
                        disabled={busy || Boolean(poll.myVote)}
                        onClick={() => votePoll(poll.id, opt.id)}
                        className={`relative w-full text-left px-2 py-1 border font-mono text-[10px] overflow-hidden transition ${
                          chosen
                            ? "border-[#141413] font-bold"
                            : "border-[#141413]/30 hover:border-[#141413]"
                        }`}
                      >
                        <span
                          className="absolute inset-y-0 left-0 opacity-30 transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: poll.accent }}
                        />
                        <span className="relative z-10 flex items-center justify-between gap-2 text-[#141413]">
                          <span>{chosen ? "✓ " : ""}{opt.label}</span>
                          <span className="text-[9px] text-[#141413]/65">
                            {poll.myVote ? `${opt.votes} (${pct}%)` : "vote"}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: Suggest a DHH / Coding Track */}
        {mode === "song" && (
          <div className="space-y-2.5 bg-white/75 border border-dashed border-[#141413]/55 p-3">
            <div className="font-marker text-2xl leading-none text-[#141413]">
              suggest a DHH or coding track 🎵
            </div>
            <p className="font-mono text-[10px] text-[#141413]/65">
              Drops straight into my inbox tagged <span className="font-bold text-[#dc2626]">SONG REC</span> for the vinyl turntable queue.
            </p>
            <input
              data-clickable="true"
              value={songTitle}
              onChange={(e) => setSongTitle(e.target.value)}
              placeholder="Track name (e.g. Nanchaku)"
              className="w-full px-2.5 py-2 bg-white border border-[#141413]/60 font-mono text-[11px] text-[#141413] focus:outline-none"
            />
            <input
              data-clickable="true"
              value={songArtist}
              onChange={(e) => setSongArtist(e.target.value)}
              placeholder="Artist (e.g. Seedhe Maut)"
              className="w-full px-2.5 py-2 bg-white border border-[#141413]/60 font-mono text-[11px] text-[#141413] focus:outline-none"
            />
            <input
              data-clickable="true"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Your name / @handle (opt)"
              className="w-full px-2.5 py-1.5 bg-white border border-[#141413]/50 font-mono text-[11px] text-[#141413] focus:outline-none"
            />
            <button
              type="button"
              data-clickable="true"
              disabled={busy}
              onClick={sendSongRec}
              className="w-full py-2.5 bg-[#141413] text-white font-mono text-[10.5px] font-bold hover:opacity-90 disabled:opacity-50"
            >
              QUEUE TRACK REC 🎵
            </button>
          </div>
        )}

        {/* TAB 4: Direct DM / Coffee Date Receipt */}
        {mode === "dm" && (
          <div className="space-y-3 bg-white/80 border border-dashed border-[#141413]/55 p-3">
            <div className="font-marker text-2xl leading-none text-[#141413]">
              grab a coffee or send a private note ☕
            </div>
            <p className="font-mono text-[10px] text-[#141413]/70">
              15-min virtual chat, Chandigarh coffee, or pitching a role — lands directly in my inbox.
            </p>
            <button
              type="button"
              data-clickable="true"
              onClick={() => onOpenCoffee?.()}
              className="w-full py-2.5 bg-[#fef08a] border-2 border-[#141413] text-[#141413] font-mono text-[10.5px] font-bold hover:bg-[#fde047] shadow-[3px_3px_0_#141413]"
            >
              OPEN COFFEE DATE RECEIPT ☕
            </button>
            <div className="border-t border-dashed border-[#141413]/30 pt-2.5 space-y-2">
              <textarea
                data-clickable="true"
                rows={2}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="or fold & toss a quick private DM..."
                className="w-full px-2.5 py-1.5 bg-white border border-[#141413]/60 font-marker text-xl text-[#141413] focus:outline-none resize-none"
              />
              <button
                type="button"
                data-clickable="true"
                disabled={busy}
                onClick={sendPrivate}
                className="w-full py-2 bg-[#141413] text-white font-mono text-[10px] font-bold hover:opacity-90"
              >
                FOLD &amp; TOSS PRIVATE PLANE ✈
              </button>
            </div>
          </div>
        )}

        {feedback && (
          <div
            className={`font-marker text-xl text-center leading-tight pt-0.5 ${
              feedback.isError ? "text-[#dc2626]" : "text-[#16a34a]"
            }`}
          >
            {feedback.msg}
          </div>
        )}
      </div>
    </div>
  );
}
