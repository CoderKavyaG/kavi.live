"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Heart, MessageSquare, Send, X } from "lucide-react";
import { FormattedMarkdown } from "./RichTextEditor";

interface PermanentIdentity {
  visitorId: string;
  handle: string;
  avatar: string;
  color: string;
}

const ADJECTIVES = ["Midnight", "Sketchy", "Curious", "Caffeine", "Pixel", "Quantum", "Paper", "Cobalt", "Indigo", "Wild"];
const NOUNS = ["Architect", "Fox", "Builder", "Scribbler", "Otter", "Compiler", "Hawk", "Tinkerer", "Nomad", "Maker"];
const COLORS = ["#dc2626", "#2563eb", "#16a34a", "#ea580c", "#9333ea", "#0d9488"];

function buildAvatarUrl(seed: string): string {
  return `https://api.dicebear.com/9.x/notionists-neutral/svg?seed=${encodeURIComponent(
    seed
  )}&backgroundColor=fef9c3,dbeafe,dcfce7,fce7f3,ede9fe`;
}

function generateIdentity(): PermanentIdentity {
  const a = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const n = NOUNS[Math.floor(Math.random() * NOUNS.length)];
  const num = String(Math.floor(10 + Math.random() * 89));
  const color = COLORS[Math.floor(Math.random() * COLORS.length)];
  const handle = `${a}${n}_${num}`;
  const visitorId = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
  return { visitorId, handle, avatar: buildAvatarUrl(handle), color };
}

function CharacterAvatar({ src, alt, size = 28 }: { src?: string; alt: string; size?: number }) {
  const url = src || buildAvatarUrl(alt);
  return (
    <img
      src={url}
      alt={alt}
      width={size}
      height={size}
      className="rounded-full border-[1.6px] border-[#141413] bg-[#fef9c3] object-cover shrink-0"
      style={{ width: size, height: size }}
    />
  );
}

/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Floating Open Chapter Book Reader:
 * - Hovering over subtly dimmed whiteboard (backdrop-blur-[2px] bg-black/25)
 * - Desktop: 2-page spread (max-w-[1020px] h-[82vh]), center spine shadow, stacked edges, red ribbon bookmark
 * - Mobile: clean floating pocket-notebook with top chapter-switcher pill
 */
export function FieldNotebookReader({
  entry,
  onClose,
  onLikesChange,
}: {
  entry: any | null;
  onClose: () => void;
  onLikesChange?: (entryId: string, likes: number) => void;
}) {
  const [chapterIdx, setChapterIdx] = useState(0);
  const [showCommentsMobile, setShowCommentsMobile] = useState(false);
  const [identity, setIdentity] = useState<PermanentIdentity | null>(null);
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState<any[]>([]);
  const [commentText, setCommentText] = useState("");
  const [videoFailed, setVideoFailed] = useState(false);
  const rightPageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    rightPageRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  }, [chapterIdx]);

  const chapters = useMemo(() => {
    if (!entry) return [];
    if (Array.isArray(entry.chapters) && entry.chapters.length > 0) {
      return entry.chapters;
    }
    const paragraphs = Array.isArray(entry.body) ? entry.body : [String(entry.body || "")];
    return [{ id: "ch-1", title: "Full Story", content: paragraphs.join("\n\n") }];
  }, [entry]);

  useEffect(() => {
    if (!entry) return;
    setChapterIdx(0);
    setShowCommentsMobile(false);
    setVideoFailed(false);

    let currentId: PermanentIdentity;
    const savedId = localStorage.getItem("kavi_reader_identity");
    if (savedId) {
      try {
        const parsed = JSON.parse(savedId);
        currentId = {
          visitorId: parsed.visitorId || `v_${parsed.handle || Date.now()}`,
          handle: parsed.handle || "Reader_01",
          avatar: parsed.avatar || buildAvatarUrl(parsed.handle || "Reader_01"),
          color: parsed.color || "#2563eb",
        };
      } catch {
        currentId = generateIdentity();
      }
    } else {
      currentId = generateIdentity();
    }
    localStorage.setItem("kavi_reader_identity", JSON.stringify(currentId));
    setIdentity(currentId);

    setLikes(0);
    setLiked(false);
    setComments(entry.initialComments ?? []);

    fetch(`/api/blogs/${entry.id}/comments?visitorId=${encodeURIComponent(currentId.visitorId)}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        setLikes(data.likes ?? 0);
        setLiked(Boolean(data.liked));
        setComments(data.comments ?? []);
        onLikesChange?.(entry.id, data.likes ?? 0);
      })
      .catch(() => {});
  }, [entry]);

  useEffect(() => {
    if (!entry) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setChapterIdx((i) => Math.min(chapters.length - 1, i + 1));
      if (e.key === "ArrowLeft") setChapterIdx((i) => Math.max(0, i - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [entry, onClose, chapters.length]);

  if (!entry) return null;

  const activeChapter = chapters[chapterIdx] || chapters[0];

  const handleLike = async () => {
    if (!identity) return;
    const res = await fetch(`/api/blogs/${entry.id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "like", visitorId: identity.visitorId }),
    }).catch(() => null);
    if (res && res.ok) {
      const j = await res.json();
      setLikes(j.likes ?? 0);
      setLiked(Boolean(j.liked));
      onLikesChange?.(entry.id, j.likes ?? 0);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !identity) return;
    const res = await fetch(`/api/blogs/${entry.id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        author: identity.handle,
        avatar: identity.avatar,
        text: commentText.trim(),
      }),
    });
    if (res.ok) {
      const json = await res.json();
      setComments(json.comments);
      setCommentText("");
    }
  };

  const commentsBlock = (
    <div className="space-y-3 pt-3 border-t border-dashed border-[#141413]/20">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleLike}
          className={`px-3 py-1.5 border-[1.8px] border-[#141413] font-mono text-[10px] font-bold inline-flex items-center gap-1.5 transition ${
            liked ? "bg-[#dc2626] text-white" : "bg-white hover:bg-[#fde047]"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${liked ? "fill-current" : ""}`} />
          {liked ? "LIKED" : "LIKE"} · {likes}
        </button>
        <span className="font-mono text-[10px] text-[#141413]/55 inline-flex items-center gap-1">
          <MessageSquare className="w-3 h-3" /> {comments.length}
        </span>
      </div>

      {identity && (
        <div className="px-2.5 py-1.5 bg-white/85 border border-[#141413]/20 flex items-center gap-2 font-mono text-[9.5px] min-w-0">
          <CharacterAvatar src={identity.avatar} alt={identity.handle} size={26} />
          <span className="truncate">
            posting as <strong>{identity.handle}</strong>
          </span>
        </div>
      )}

      <form onSubmit={handleComment} className="flex gap-1.5">
        <input
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          required
          placeholder="margin note (no login)..."
          className="flex-1 min-w-0 px-2.5 py-1.5 bg-white border-[1.6px] border-[#141413] text-xs focus:outline-none"
        />
        <button
          type="submit"
          className="px-3 py-1.5 bg-[#141413] text-white font-mono text-[10px] font-bold inline-flex items-center gap-1 hover:opacity-90 shrink-0"
        >
          <Send className="w-3 h-3" />
        </button>
      </form>

      <div className="space-y-2 max-h-[150px] overflow-y-auto sleek-scroll pr-1">
        {comments.length === 0 ? (
          <p className="font-marker text-base text-[#141413]/45">no margin notes yet — be the first!</p>
        ) : (
          comments.map((c: any) => (
            <div key={c.id} className="p-2.5 bg-white/90 border border-[#141413]/25 flex gap-2.5 items-start">
              <CharacterAvatar src={c.avatar} alt={c.author} size={24} />
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center justify-between font-mono text-[9px]">
                  <span className="font-bold truncate">{c.author}</span>
                  <span className="text-[#141413]/45 shrink-0">{c.date}</span>
                </div>
                <p className="text-xs leading-snug text-[#141413]/85 break-words">{c.text}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[85] backdrop-blur-[2px] bg-black/25 p-3 sm:p-6 flex items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* ── Physical Hardcover Book Frame ── */}
      <div
        className="relative w-full max-w-[1020px] h-[86vh] md:h-[82vh] flex flex-col md:flex-row bg-[#FAF8F3] text-[#141413] border-[3px] border-[#141413] rounded-[4px]"
        style={{
          boxShadow:
            "0 26px 65px -16px rgba(0,0,0,0.45), -4px 4px 0 #ebe5d8, -7px 7px 0 #141413, 4px 4px 0 #ebe5d8, 7px 7px 0 #141413",
        }}
      >
        {/* Close button perched top-right */}
        <button
          type="button"
          onClick={onClose}
          title="Close (Esc)"
          className="absolute -top-3.5 -right-3 z-40 w-9 h-9 rounded-full bg-white border-2 border-[#141413] shadow-[2px_2px_0_#141413] flex items-center justify-center hover:bg-[#141413] hover:text-white transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Red Ribbon Bookmark draping down from center spine (desktop) */}
        <div className="hidden md:block pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 z-30">
          <svg width="20" height="58" viewBox="0 0 20 58">
            <path d="M2 0 H18 V56 L10 46 L2 56 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1" />
          </svg>
        </div>

        {/* Center book-spine crease shadow (desktop) */}
        <div
          className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 z-20"
          style={{
            background:
              "linear-gradient(90deg, rgba(20,20,19,0) 0%, rgba(20,20,19,0.12) 48%, rgba(20,20,19,0.22) 50%, rgba(20,20,19,0.09) 54%, rgba(20,20,19,0) 100%)",
          }}
        />

        {/* ── MOBILE POCKET-NOTEBOOK HEADER (< md) ── */}
        <div className="md:hidden px-4 py-2.5 bg-[#f2ede0] border-b-2 border-[#141413] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <div className="font-mono text-[9px] text-[#ea580c] font-bold uppercase truncate">
              {entry.kind} · {entry.date} · {entry.readTime}
            </div>
            <div className="font-bold text-sm leading-tight truncate">{entry.title}</div>
          </div>
          <button
            type="button"
            onClick={() => setShowCommentsMobile((v) => !v)}
            className="px-2 py-1 border border-[#141413] bg-white font-mono text-[10px] font-bold shrink-0 inline-flex items-center gap-1"
          >
            <Heart className={`w-3 h-3 ${liked ? "fill-[#dc2626] text-[#dc2626]" : ""}`} />
            {likes} · <MessageSquare className="w-3 h-3" /> {comments.length}
          </button>
        </div>

        {/* Mobile Chapter-Switcher Pill Bar */}
        {chapters.length > 1 && (
          <div className="md:hidden px-3 py-2 bg-[#FAF8F3] border-b border-dashed border-[#141413]/20 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {chapters.map((ch: any, i: number) => (
              <button
                key={ch.id || i}
                type="button"
                onClick={() => {
                  setShowCommentsMobile(false);
                  setChapterIdx(i);
                }}
                className={`px-2.5 py-1 rounded-full font-mono text-[10px] whitespace-nowrap border ${
                  i === chapterIdx && !showCommentsMobile
                    ? "bg-[#141413] text-white border-[#141413]"
                    : "bg-white text-[#141413]/75 border-[#141413]/30"
                }`}
              >
                {i + 1}. {ch.title}
              </button>
            ))}
          </div>
        )}

        {/* ── LEFT PAGE (Desktop: Cover, Chapter Index, Likes & Comments) ── */}
        <aside className="hidden md:flex md:w-1/2 flex-col justify-between p-7 lg:p-8 pr-9 bg-[#f7f3e8] border-r border-[#141413]/15 overflow-y-auto sleek-scroll">
          <div className="space-y-4">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#141413]/55">
              <span className="font-bold text-[#ea580c]">{entry.kind}</span>
              <span>
                {entry.date} · {entry.readTime}
              </span>
            </div>

            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight leading-[1.08] text-[#141413]">
              {entry.title}
            </h1>

            {entry.subtitle && (
              <p className="text-xs lg:text-[13px] text-[#141413]/65 leading-relaxed">
                {entry.subtitle}
              </p>
            )}

            {entry.coverImage && (
              <div className="border-2 border-[#141413] bg-white p-1.5 shadow-[3px_3px_0_rgba(20,20,19,0.16)] -rotate-[0.6deg]">
                <img
                  src={entry.coverImage}
                  alt={entry.title}
                  loading="lazy"
                  className="w-full h-36 lg:h-40 object-cover"
                />
              </div>
            )}

            {/* Clickable Chapter Index */}
            <div className="space-y-1.5 pt-1">
              <div className="font-marker text-xl text-[#141413]/75 leading-none">
                chapters ⤵
              </div>
              <div className="space-y-1 max-h-[175px] overflow-y-auto sleek-scroll pr-1">
                {chapters.map((ch: any, i: number) => {
                  const isActive = i === chapterIdx;
                  return (
                    <button
                      key={ch.id || i}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setChapterIdx(i);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 font-mono text-[11px] flex items-center justify-between gap-2 border transition cursor-pointer ${
                        isActive
                          ? "bg-[#fef08a] border-[#141413] font-bold shadow-[2px_2px_0_#141413]"
                          : "bg-white/70 border-[#141413]/20 hover:border-[#141413]"
                      }`}
                    >
                      <span className="truncate">
                        {String(i + 1).padStart(2, "0")}. {ch.title}
                      </span>
                      {isActive && <span className="text-[#dc2626] shrink-0">●</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-4">{commentsBlock}</div>
        </aside>

        {/* ── RIGHT PAGE (Active Chapter Text + Corner Page-Turn Buttons) ── */}
        <section className="flex-1 md:w-1/2 flex flex-col bg-[#FAF8F3] min-h-0 min-w-0">
          <div ref={rightPageRef} className="flex-1 overflow-y-auto overflow-x-hidden sleek-scroll p-5 sm:p-7 md:pl-10 md:pr-8 space-y-4">
            {showCommentsMobile ? (
              <div className="md:hidden space-y-3">
                <div className="font-marker text-2xl text-[#ea580c]">likes &amp; margin notes</div>
                {commentsBlock}
              </div>
            ) : (
              <>
                {entry.kind === "VLOG" && (
                  <div className="border-2 border-[#141413] bg-[#141413] overflow-hidden mb-3">
                    {!videoFailed && entry.videoSrc ? (
                      <video
                        src={entry.videoSrc}
                        controls
                        playsInline
                        preload="metadata"
                        onError={() => setVideoFailed(true)}
                        className="w-full max-h-[280px]"
                      />
                    ) : (
                      <div className="aspect-video excalidraw-board flex flex-col items-center justify-center p-4 text-center">
                        <div className="font-marker text-2xl text-[#dc2626]">vlog video slot ready</div>
                        <div className="font-mono text-[10px] text-[#141413]/60 mt-1">
                          Upload MP4 in /admin → Vlogs
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-baseline justify-between gap-2 pb-2 border-b border-dashed border-[#141413]/20">
                  <span className="font-mono text-[10px] uppercase text-[#ea580c] font-bold">
                    Ch. {chapterIdx + 1} / {chapters.length}
                  </span>
                  <span className="font-mono text-[9.5px] text-[#141413]/45">
                    p. {chapterIdx + 1}
                  </span>
                </div>

                {activeChapter && (
                  <div className="space-y-4 text-[15px] leading-[1.78] text-[#141413]/90">
                    <h2 className="font-marker text-3xl text-[#141413] leading-tight">
                      {activeChapter.title}
                    </h2>
                    {activeChapter.imageSrc && (
                      <figure className="space-y-1">
                        <img
                          src={activeChapter.imageSrc}
                          alt={activeChapter.caption || activeChapter.title}
                          loading="lazy"
                          className="w-full border border-[#141413]/30"
                        />
                        {activeChapter.caption && (
                          <figcaption className="font-marker text-lg text-[#141413]/60 text-center">
                            {activeChapter.caption}
                          </figcaption>
                        )}
                      </figure>
                    )}
                    <FormattedMarkdown text={activeChapter.content} />
                  </div>
                )}

                {entry.sourceUrl && (
                  <div className="pt-4 font-mono text-[9.5px] text-[#141413]/45">
                    archived verbatim from{" "}
                    <a href={entry.sourceUrl} target="_blank" rel="noreferrer" className="underline">
                      kavi.live
                    </a>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Corner ← Prev / Next → Page-Turn Bar */}
          <div className="px-5 md:pl-10 md:pr-8 py-3 border-t border-dashed border-[#141413]/20 bg-[#f7f3e8]/70 flex items-center justify-between gap-2 shrink-0">
            <button
              type="button"
              disabled={chapterIdx <= 0}
              onClick={() => {
                setShowCommentsMobile(false);
                setChapterIdx((i) => Math.max(0, i - 1));
              }}
              className="px-3 py-1.5 bg-white border-[1.8px] border-[#141413] font-mono text-[10px] font-bold inline-flex items-center gap-1 hover:bg-[#fef08a] disabled:opacity-35 disabled:hover:bg-white transition"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> PREV
            </button>
            <span className="font-marker text-lg text-[#141413]/55">
              page {chapterIdx + 1} of {chapters.length}
            </span>
            <button
              type="button"
              disabled={chapterIdx >= chapters.length - 1}
              onClick={() => {
                setShowCommentsMobile(false);
                setChapterIdx((i) => Math.min(chapters.length - 1, i + 1));
              }}
              className="px-3 py-1.5 bg-white border-[1.8px] border-[#141413] font-mono text-[10px] font-bold inline-flex items-center gap-1 hover:bg-[#fef08a] disabled:opacity-35 disabled:hover:bg-white transition"
            >
              NEXT <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
