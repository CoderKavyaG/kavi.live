"use client";

import { useRef, useState } from "react";
import {
  Bold,
  Code,
  Heading2,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  List,
  Quote,
  Strikethrough,
} from "lucide-react";

/**
 * Discord-style Markdown / Rich-Text editor:
 * - Select any text to pop up the floating formatting bar right above it!
 * - Toolbar also includes 1-click inline Image upload (Vercel Blob / local).
 * - Renders **bold**, *italic*, ~~strike~~, ==highlight==, `code`, ## headings,
 *   > quotes, - lists, links, and ![alt](url) inline images cleanly.
 */
export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write here... (select any text for quick formatting!)",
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
  const [hasSelection, setHasSelection] = useState(false);
  const [uploading, setUploading] = useState(false);

  const checkSelection = () => {
    const el = ref.current;
    if (!el) return;
    setHasSelection(el.selectionEnd > el.selectionStart);
  };

  const wrap = (before: string, after = before, fallback = "text") => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallback;
    const next = value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);
    setHasSelection(false);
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
    setHasSelection(false);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length);
    }, 0);
  };

  const insertImageFile = async (file: File) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok && json.url) {
        const el = ref.current;
        const pos = el ? el.selectionStart : value.length;
        const snippet = `\n![image](${json.url})\n`;
        onChange(value.slice(0, pos) + snippet + value.slice(pos));
      } else {
        alert(json?.error || `Image upload failed (HTTP ${res.status}).`);
      }
    } finally {
      setUploading(false);
    }
  };

  const buttons = (
    <>
      <button type="button" onClick={() => wrap("**", "**", "bold")} title="Bold" className="p-1.5 hover:bg-black/10 rounded">
        <Bold className="w-3.5 h-3.5" />
      </button>
      <button type="button" onClick={() => wrap("*", "*", "italic")} title="Italic" className="p-1.5 hover:bg-black/10 rounded">
        <Italic className="w-3.5 h-3.5" />
      </button>
      <button type="button" onClick={() => wrap("~~", "~~", "strike")} title="Strikethrough" className="p-1.5 hover:bg-black/10 rounded">
        <Strikethrough className="w-3.5 h-3.5" />
      </button>
      <button type="button" onClick={() => wrap("==", "==", "highlighted")} title="Highlight" className="p-1.5 hover:bg-[#fef08a] rounded">
        <Highlighter className="w-3.5 h-3.5" />
      </button>
      <button type="button" onClick={() => wrap("`", "`", "code")} title="Inline Code" className="p-1.5 hover:bg-black/10 rounded">
        <Code className="w-3.5 h-3.5" />
      </button>
      <button type="button" onClick={() => wrap("[", "](https://)", "link text")} title="Link" className="p-1.5 hover:bg-black/10 rounded">
        <Link2 className="w-3.5 h-3.5" />
      </button>
      <button type="button" onClick={() => prefixLine("## ")} title="Heading" className="p-1.5 hover:bg-black/10 rounded">
        <Heading2 className="w-3.5 h-3.5" />
      </button>
      <button type="button" onClick={() => prefixLine("- ")} title="Bullet list" className="p-1.5 hover:bg-black/10 rounded">
        <List className="w-3.5 h-3.5" />
      </button>
      <button type="button" onClick={() => prefixLine("> ")} title="Blockquote" className="p-1.5 hover:bg-black/10 rounded">
        <Quote className="w-3.5 h-3.5" />
      </button>
    </>
  );

  return (
    <div className="relative border-2 border-[#141413] bg-white overflow-visible">
      {/* Static compact toolbar + Image Upload */}
      <div className="px-2 py-1.5 bg-[#f4f4f0] border-b border-[#141413]/25 flex flex-wrap items-center justify-between gap-1">
        {label && (
          <span className="font-mono text-[10px] font-bold uppercase text-[#141413]/65 px-1">
            {label}
          </span>
        )}
        <div className="flex items-center gap-0.5 flex-wrap">
          {buttons}
          <label
            title="Insert Image"
            className="ml-1 px-2 py-1 bg-[#fef9c3] border border-[#141413] font-mono text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer hover:bg-[#fde047] rounded-sm"
          >
            <ImagePlus className="w-3 h-3" />
            {uploading ? "..." : "Image"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) insertImageFile(f);
                e.target.value = "";
              }}
            />
          </label>
        </div>
      </div>

      {/* Floating Discord-style selection popup when text is highlighted */}
      {hasSelection && (
        <div
          onMouseDown={(e) => e.preventDefault()}
          className="absolute -top-11 left-3 z-40 flex items-center gap-0.5 px-2 py-1 bg-[#18181b] text-white border-2 border-[#141413] shadow-[3px_4px_0_rgba(0,0,0,0.3)] rounded-md"
        >
          {buttons}
        </div>
      )}

      <textarea
        ref={ref}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onSelect={checkSelection}
        onMouseUp={checkSelection}
        onKeyUp={checkSelection}
        onBlur={() => setTimeout(() => setHasSelection(false), 180)}
        placeholder={placeholder}
        className="w-full px-3.5 py-3 text-sm leading-relaxed bg-white focus:outline-none resize-y font-sans"
      />
    </div>
  );
}

/**
 * Safe inline markdown renderer for **bold**, *italic*, ~~strike~~, ==highlight==,
 * `code`, [text](url), ![alt](url) inline images, headings (##), quotes (>), and lists (-).
 */
export function FormattedMarkdown({ text }: { text: string }) {
  const inline = (line: string) => {
    const parts = line.split(
      /(\*\*[^*]+\*\*|~~[^~]+~~|==[^=]+==|`[^`]+`|\*[^*]+\*|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|https?:\/\/[^\s)]+)/g
    );
    return parts.map((p, i) => {
      if (p.startsWith("**") && p.endsWith("**"))
        return <strong key={i} className="font-bold text-[#141413]">{p.slice(2, -2)}</strong>;
      if (p.startsWith("~~") && p.endsWith("~~"))
        return <del key={i} className="line-through opacity-70">{p.slice(2, -2)}</del>;
      if (p.startsWith("==") && p.endsWith("=="))
        return <mark key={i} className="bg-[#fef08a] px-1 rounded-sm">{p.slice(2, -2)}</mark>;
      if (p.startsWith("`") && p.endsWith("`"))
        return <code key={i} className="font-mono text-[0.86em] px-1.5 py-0.5 bg-[#f1f1ec] border border-[#141413]/15 rounded break-words">{p.slice(1, -1)}</code>;
      if (p.startsWith("*") && p.endsWith("*"))
        return <em key={i} className="italic">{p.slice(1, -1)}</em>;
      const mdLink = p.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (mdLink) {
        return (
          <a key={i} href={mdLink[2]} target="_blank" rel="noreferrer" className="text-[#2563eb] underline underline-offset-2 hover:text-[#dc2626] break-words">
            {mdLink[1]} ↗
          </a>
        );
      }
      if (/^https?:\/\/[^\s)]+$/.test(p)) {
        return (
          <a key={i} href={p} target="_blank" rel="noreferrer" className="text-[#2563eb] underline underline-offset-2 hover:text-[#dc2626] break-all">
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
        const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
        if (imgMatch) {
          return (
            <figure key={i} className="my-3 bg-white p-2 border-2 border-[#141413] shadow-[4px_4px_0_rgba(20,20,19,0.12)]">
              <img src={imgMatch[2]} alt={imgMatch[1] || "blog image"} className="w-full max-h-[420px] object-contain" />
              {imgMatch[1] && imgMatch[1] !== "image" && (
                <figcaption className="font-marker text-base text-center pt-1.5 opacity-75">
                  {imgMatch[1]}
                </figcaption>
              )}
            </figure>
          );
        }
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
