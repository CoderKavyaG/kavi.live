"use client";

import { useRef } from "react";
import { Bold, Code, Heading2, Highlighter, Italic, List, Quote } from "lucide-react";

/**
 * Clean, spacious Markdown/Rich-Text formatting editor with toolbar.
 * Used for both Project Engineering Notes and Blog Chapters in /admin.
 */
export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write here...",
  rows = 7,
  label,
}: {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  rows?: number;
  label?: string;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  const wrap = (before: string, after = before, fallback = "text") => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallback;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    }, 0);
  };

  const prefixLine = (prefix: string) => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart;
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const next = value.slice(0, lineStart) + prefix + value.slice(lineStart);
    onChange(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length);
    }, 0);
  };

  return (
    <div className="border-2 border-[#141413] bg-white overflow-hidden">
      <div className="px-2 py-1.5 bg-[#f4f4f0] border-b border-[#141413]/25 flex flex-wrap items-center justify-between gap-1">
        {label && (
          <span className="font-mono text-[10px] font-bold uppercase text-[#141413]/65 px-1">
            {label}
          </span>
        )}
        <div className="flex items-center gap-0.5 flex-wrap">
          <button type="button" onClick={() => wrap("**", "**", "bold")} title="Bold" className="p-1.5 hover:bg-white border border-transparent hover:border-[#141413]/30 rounded">
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => wrap("*", "*", "italic")} title="Italic" className="p-1.5 hover:bg-white border border-transparent hover:border-[#141413]/30 rounded">
            <Italic className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => wrap("==", "==", "highlighted")} title="Highlight" className="p-1.5 hover:bg-[#fef08a] border border-transparent hover:border-[#141413]/30 rounded">
            <Highlighter className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => wrap("`", "`", "code")} title="Inline Code" className="p-1.5 hover:bg-white border border-transparent hover:border-[#141413]/30 rounded">
            <Code className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => prefixLine("## ")} title="Heading" className="p-1.5 hover:bg-white border border-transparent hover:border-[#141413]/30 rounded">
            <Heading2 className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => prefixLine("- ")} title="Bullet list" className="p-1.5 hover:bg-white border border-transparent hover:border-[#141413]/30 rounded">
            <List className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => prefixLine("> ")} title="Blockquote" className="p-1.5 hover:bg-white border border-transparent hover:border-[#141413]/30 rounded">
            <Quote className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <textarea
        ref={ref}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3.5 py-3 text-sm leading-relaxed bg-white focus:outline-none resize-y font-sans"
      />
    </div>
  );
}

/**
 * Lightweight safe inline markdown renderer for **bold**, *italic*, ==highlight==,
 * `code`, headings (##), quotes (>), and bullet lists (-).
 */
export function FormattedMarkdown({ text }: { text: string }) {
  const inline = (line: string) => {
    // Match markdown formatting, label(https://url) patterns, AND raw https:// URLs
    const parts = line.split(
      /(\*\*[^*]+\*\*|==[^=]+==|`[^`]+`|\*[^*]+\*|[^\s()]+\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s)]+)/g
    );
    return parts.map((p, i) => {
      if (p.startsWith("**") && p.endsWith("**"))
        return <strong key={i} className="font-bold text-[#141413]">{p.slice(2, -2)}</strong>;
      if (p.startsWith("==") && p.endsWith("=="))
        return <mark key={i} className="bg-[#fef08a] px-1 rounded-sm">{p.slice(2, -2)}</mark>;
      if (p.startsWith("`") && p.endsWith("`"))
        return <code key={i} className="font-mono text-[0.86em] px-1.5 py-0.5 bg-[#f1f1ec] border border-[#141413]/15 rounded break-words">{p.slice(1, -1)}</code>;
      if (p.startsWith("*") && p.endsWith("*"))
        return <em key={i} className="italic">{p.slice(1, -1)}</em>;
      const parenLink = p.match(/^([^\s()]+)\((https?:\/\/[^\s)]+)\)$/);
      if (parenLink) {
        return (
          <a
            key={i}
            href={parenLink[2]}
            target="_blank"
            rel="noreferrer"
            className="text-[#2563eb] underline underline-offset-2 hover:text-[#dc2626] break-words"
          >
            {parenLink[1]} ↗
          </a>
        );
      }
      if (/^https?:\/\/[^\s)]+$/.test(p)) {
        return (
          <a
            key={i}
            href={p}
            target="_blank"
            rel="noreferrer"
            className="text-[#2563eb] underline underline-offset-2 hover:text-[#dc2626] break-all"
          >
            {p.replace(/^https?:\/\//, "").replace(/\/$/, "")} ↗
          </a>
        );
      }
      return <span key={i}>{p}</span>;
    });
  };

  const blocks = (text || "").split(/\n+/);
  return (
    <div className="space-y-3 break-words [overflow-wrap:anywhere]">
      {blocks.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith("## ")) {
          return (
            <h3 key={i} className="font-marker text-2xl sm:text-3xl leading-tight pt-2 text-[#141413]">
              {inline(trimmed.slice(3))}
            </h3>
          );
        }
        if (trimmed.startsWith("> ")) {
          return (
            <blockquote key={i} className="border-l-4 border-[#ea580c] pl-4 py-1 italic text-[#141413]/80 bg-[#fffaf0]">
              {inline(trimmed.slice(2))}
            </blockquote>
          );
        }
        if (trimmed.startsWith("- ")) {
          return (
            <div key={i} className="flex gap-2 pl-2">
              <span className="font-bold text-[#dc2626] shrink-0">•</span>
              <span className="min-w-0">{inline(trimmed.slice(2))}</span>
            </div>
          );
        }
        return <p key={i}>{inline(trimmed)}</p>;
      })}
    </div>
  );
}
