"use client";

import { useState } from "react";
import { BookOpen, X } from "lucide-react";
import { TapeStrip } from "./BoardProps";
import { BookItem, DEFAULT_BOOKSHELF } from "@/data/studioObjects";
export type { BookItem };
export { DEFAULT_BOOKSHELF };

/** Cute hand-drawn cactus bookend (left side) */
function CactusBookend() {
  return (
    <svg width="26" height="44" viewBox="0 0 26 44" className="shrink-0 pointer-events-none select-none" aria-hidden="true">
      <path d="M13 32 V14 C13 9 9 9 9 14 V24" fill="#86efac" stroke="#141413" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M13 22 C13 17 18 17 18 22 V25 H13" fill="#4ade80" stroke="#141413" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M6 25 C6 21 9 21 9 25 V27 H12" fill="#4ade80" stroke="#141413" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M6 31 H20 L18 42 H8 Z" fill="#fed7aa" stroke="#141413" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M5 29 H21 V32 H5 Z" fill="#fdba74" stroke="#141413" strokeWidth="1.4" />
    </svg>
  );
}

/** Cute hand-drawn sleeping cat silhouette bookend (right side) */
function CatBookend() {
  return (
    <svg width="30" height="36" viewBox="0 0 30 36" className="shrink-0 pointer-events-none select-none" aria-hidden="true">
      <path d="M6 34 C4 26 7 18 14 18 C20 18 24 22 24 34 Z" fill="#27272a" stroke="#141413" strokeWidth="1.6" />
      <circle cx="14" cy="14" r="6" fill="#27272a" stroke="#141413" strokeWidth="1.6" />
      <path d="M9 10 L10 4 L13 9 M15 9 L18 4 L19 10" fill="#27272a" stroke="#141413" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M23 32 C28 32 29 24 25 22" fill="none" stroke="#141413" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Interactive dynamic-width bookshelf — "The Reading Queue".
 * - Auto-sizes snugly for 1–2 books with cute cactus & cat bookends.
 * - Expands smoothly for 3–8 books; caps & scrolls smoothly for 9+.
 * - Fixed singular/plural grammar ("1 spine" vs "5 spines").
 */
export function InteractiveBookshelf({ books }: { books?: BookItem[] }) {
  const list = Array.isArray(books) ? books : DEFAULT_BOOKSHELF;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [failedCovers, setFailedCovers] = useState<Record<string, boolean>>({});
  const [loadedCovers, setLoadedCovers] = useState<Record<string, boolean>>({});

  const activeBook = list.find((b) => b.id === (selectedId || hoveredId)) || null;
  const count = list.length;
  const isMini = count <= 2;
  const isWideTitle = count <= 4;

  // Dynamic shelf width based on book count (never a giant empty chasm for 1 book!)
  const maxWidthClass =
    count <= 2 ? "w-fit min-w-[235px]" : count <= 5 ? "w-fit max-w-[440px]" : "w-[540px] max-w-[92vw]";

  return (
    <div
      data-clickable="true"
      className={`relative ${maxWidthClass} bg-[#fffef9] border-2 border-[#141413] p-4 pt-5 pb-3 studio-widget transition-all duration-300`}
      style={{
        transform: "rotate(-1.4deg)",
        boxShadow: "6px 8px 0 rgba(20,20,19,0.2)",
      }}
    >
      <TapeStrip rotate={-7} width={58} className="absolute -top-3 left-6 z-20" />
      <TapeStrip rotate={9} width={52} className="absolute -top-3 right-6 z-20" />

      <div className="relative z-10 flex items-baseline justify-between gap-3 mb-2 px-0.5">
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <BookOpen className="w-4 h-4 text-[#2563eb] shrink-0" />
          <span className="font-marker text-2xl sm:text-3xl leading-none text-[#141413]">
            the reading queue
          </span>
        </div>
      </div>

      {/* Dynamic Horizontal Shelf of Standing Book Spines + Cute Bookends */}
      <div
        className={`relative z-10 flex items-end gap-[6px] overflow-x-auto no-scrollbar px-2 pt-4 pb-1 min-h-[168px] ${
          isMini ? "justify-center" : ""
        }`}
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        {count === 0 ? (
          <div className="font-marker text-xl text-[#141413]/45 py-10 px-4">
            shelf is empty — add a book in /admin
          </div>
        ) : (
          <>
            {isMini && <CactusBookend />}
            {list.map((book, idx) => {
              const isOpen = (selectedId || hoveredId) === book.id;
              const coverFailed = Boolean(failedCovers[book.id]);
              const coverLoaded = Boolean(loadedCovers[book.id]);
              const hasCover = Boolean(book.coverUrl) && !coverFailed;
              const h = hasCover
                ? 152
                : isWideTitle
                  ? Math.max(162, book.height || 162)
                  : book.height || 132 + ((idx * 13) % 30);
              const w = hasCover
                ? 98
                : isWideTitle
                  ? Math.max(38, book.thickness || 38)
                  : book.thickness || 25 + ((idx * 7) % 10);
              const tilt = count === 1 ? -1.5 : idx === 3 ? -3.5 : ((idx % 5) - 2) * 0.8;
              const fallbackBg =
                book.color ||
                (["#1e3a8a", "#fef3c7", "#ea580c", "#14532d"][idx % 4]);
              const fallbackText =
                book.textColor ||
                (fallbackBg.toLowerCase().startsWith("#fe") ||
                fallbackBg.toLowerCase().startsWith("#ff") ||
                fallbackBg.toLowerCase().startsWith("#db")
                  ? "#141413"
                  : "#fffef9");

              return (
                <button
                  key={book.id}
                  type="button"
                  data-clickable="true"
                  onMouseEnter={() => setHoveredId(book.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => setSelectedId((prev) => (prev === book.id ? null : book.id))}
                  title={`${book.title} — ${book.author}`}
                  className={`shrink-0 relative flex flex-col items-center justify-between border-[1.8px] border-[#141413] rounded-[2px] overflow-hidden transition-all duration-200 cursor-pointer focus:outline-none ${
                    hasCover ? "p-0" : "py-2.5 px-1"
                  }`}
                  style={{
                    width: w,
                    height: h,
                    backgroundColor: fallbackBg,
                    color: fallbackText,
                    transform: isOpen
                      ? "translateY(-14px) rotate(0deg) scale(1.06)"
                      : `rotate(${tilt}deg)`,
                    boxShadow: isOpen
                      ? "4px 8px 0 rgba(20,20,19,0.28)"
                      : "2px 2px 0 rgba(20,20,19,0.18)",
                    zIndex: isOpen ? 20 : 1,
                  }}
                >
                  {hasCover && (
                    <img
                      src={book.coverUrl}
                      alt={book.title}
                      loading="eager"
                      decoding="async"
                      onLoad={() =>
                        setLoadedCovers((prev) =>
                          prev[book.id] ? prev : { ...prev, [book.id]: true }
                        )
                      }
                      onError={() =>
                        setFailedCovers((prev) =>
                          prev[book.id] ? prev : { ...prev, [book.id]: true }
                        )
                      }
                      className={`w-full h-full object-cover transition-opacity duration-200 ${
                        coverLoaded ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  )}
                  {(!hasCover || !coverLoaded) && (
                    <div
                      className={`flex flex-col items-center justify-between w-full h-full ${
                        hasCover ? "absolute inset-0 p-2 text-center justify-center gap-1" : ""
                      }`}
                    >
                      {hasCover ? (
                        <>
                          <span className="font-mono text-[9.5px] font-bold leading-tight line-clamp-4">
                            {book.title}
                          </span>
                          <span className="font-mono text-[7.5px] opacity-80 leading-tight line-clamp-2">
                            {book.author}
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="w-3/4 h-[1.5px] bg-current opacity-35 shrink-0" />
                          <span
                            className={`font-mono font-bold tracking-tight leading-none whitespace-nowrap ${
                              isWideTitle ? "text-[9.5px]" : "text-[8.5px] overflow-hidden text-ellipsis max-h-[112px]"
                            }`}
                            style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
                          >
                            {isWideTitle
                              ? book.title
                              : book.title.length > 22
                                ? book.title.slice(0, 21) + "…"
                                : book.title}
                          </span>
                          <span className="w-3/4 h-[1.5px] bg-current opacity-35 shrink-0" />
                        </>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
            {isMini && <CatBookend />}
          </>
        )}
      </div>

      {/* Physical wooden shelf ledge */}
      <div className="relative z-10 h-3 bg-[#d6b384] border-2 border-[#141413] rounded-[1px] shadow-[0_3px_0_rgba(20,20,19,0.2)]" />

      {/* Pulled-out book cover / handwritten takeaway popover */}
      {activeBook && (
        <div
          data-clickable="true"
          className="absolute bottom-[calc(100%+14px)] left-1/2 -translate-x-1/2 w-[290px] max-w-[85vw] z-40 bg-[#fef9c3] text-[#141413] border-2 border-[#141413] p-3.5 shadow-[5px_5px_0_#141413] rotate-[0.8deg]"
        >
          <div className="flex items-start justify-between gap-2.5">
            {activeBook.coverUrl && (
              <img
                src={activeBook.coverUrl}
                alt={activeBook.title}
                className="w-12 h-[72px] object-cover border border-[#141413] shrink-0 shadow-[2px_2px_0_rgba(20,20,19,0.25)]"
              />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="inline-block px-1.5 py-0.5 bg-[#141413] text-white font-mono text-[8px] font-bold">
                  {activeBook.category}
                </span>
                {activeBook.status && (
                  <span className="inline-block px-1.5 py-0.5 bg-white border border-[#141413] text-[#141413] font-mono text-[8px] font-bold">
                    {activeBook.status}
                  </span>
                )}
              </div>
              <div className="font-bold text-sm leading-tight text-[#141413]">
                {activeBook.title}
              </div>
              <div className="font-mono text-[10px] text-[#141413]/65">
                by {activeBook.author}
              </div>
            </div>
            {selectedId && (
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                className="w-5 h-5 border border-[#141413] bg-white flex items-center justify-center hover:bg-[#141413] hover:text-white shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
          <p className="font-sans text-[12px] sm:text-[12.5px] leading-snug text-[#141413]/90 mt-2 pt-2 border-t border-dashed border-[#141413]/25 line-clamp-3">
            &ldquo;{activeBook.takeaway}&rdquo;
          </p>
        </div>
      )}
    </div>
  );
}
