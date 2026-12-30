"use client";

import { useEffect, useState } from "react";
import { ScatteredEntry, ScatteredProject } from "@/data/canvasData";
import { BookOpen, ExternalLink, Github, Heart, Loader2, Monitor, Play, Send, X } from "lucide-react";
import { RichProjectPreview } from "./ProjectPreviews";

type ExtProject = ScatteredProject & {
  screenshotSrc?: string;
  hoverVideoSrc?: string;
  metricBadge?: string;
  relatedBlogId?: string;
  relatedGraveyardId?: string;
};

export function ProjectFullscreenModal({
  project,
  onClose,
  onOpenLabNote,
  onPrevProject,
  onNextProject,
  onJumpBlog,
  onJumpGraveyard,
}: {
  project: ExtProject | null;
  onClose: () => void;
  onOpenLabNote?: (project: ExtProject) => void;
  onPrevProject?: () => void;
  onNextProject?: () => void;
  onJumpBlog?: (blogId: string) => void;
  onJumpGraveyard?: () => void;
}) {
  const [mode, setMode] = useState<"live" | "video">("live");
  const [embedState, setEmbedState] = useState<"checking" | "allowed" | "blocked">("checking");
  const [iframeLoading, setIframeLoading] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    if (!project) return;
    // Prefer video automatically if user uploaded a real MP4, otherwise check live iframe
    setMode(project.videoSrc ? "video" : "live");
    setVideoFailed(false);
    setIframeLoading(true);
    setEmbedState("checking");

    fetch(`/api/check-frame?url=${encodeURIComponent(project.url)}`)
      .then((r) => r.json())
      .then((data) => {
        setEmbedState(data.embeddable ? "allowed" : "blocked");
      })
      .catch(() => setEmbedState("blocked"));
  }, [project?.id, project?.url, project?.videoSrc]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key.toLowerCase() === "n" && onOpenLabNote) {
        onOpenLabNote(project);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [project, onClose, onOpenLabNote]);

  if (!project) return null;

  return (
    <div className="fixed inset-0 z-[80] bg-[#141413]/55 backdrop-blur-sm p-2 sm:p-4 flex items-center justify-center">
      <div className="w-full h-full bg-[#fcfcfa] border-2 border-[#141413] flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="h-14 px-4 sm:px-6 border-b-2 border-[#141413] bg-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="w-3 h-3 rounded-full border border-[#141413] shrink-0"
              style={{ backgroundColor: project.markerColor }}
            />
            <span className="font-marker text-2xl sm:text-3xl leading-none pr-1 truncate">
              {project.title}
            </span>
            <span className="hidden md:inline font-mono text-[10px] text-[#141413]/55 truncate">
              {project.scribbleNote}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={project.url}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex px-3 py-1 font-mono text-[11px] font-bold bg-[#fef08a] border border-[#141413] items-center gap-1 hover:bg-[#fde047]"
            >
              OPEN LIVE APP <ExternalLink className="w-3 h-3" />
            </a>
            {project.videoSrc && (
              <button
                onClick={() => setMode("video")}
                className={`px-3 py-1 font-mono text-[11px] border border-[#141413] inline-flex items-center gap-1.5 ${
                  mode === "video" ? "bg-[#141413] text-white" : "bg-white hover:bg-black/5"
                }`}
              >
                <Play className="w-3 h-3" /> VIDEO
              </button>
            )}
            <button
              onClick={() => setMode("live")}
              className={`px-3 py-1 font-mono text-[11px] border border-[#141413] inline-flex items-center gap-1.5 ${
                mode === "live" ? "bg-[#141413] text-white" : "bg-white hover:bg-black/5"
              }`}
            >
              <Monitor className="w-3 h-3" /> LIVE APP
            </button>
            {onPrevProject && (
              <button
                onClick={onPrevProject}
                title="Previous Build"
                className="hidden md:inline-flex px-2 py-1 font-mono text-[10px] border border-[#141413] bg-white hover:bg-black/5"
              >
                ← Prev
              </button>
            )}
            {onNextProject && (
              <button
                onClick={onNextProject}
                title="Next Build"
                className="hidden md:inline-flex px-2 py-1 font-mono text-[10px] border border-[#141413] bg-white hover:bg-black/5"
              >
                Next →
              </button>
            )}
            {onOpenLabNote && (
              <button
                onClick={() => onOpenLabNote(project)}
                title="Open Architecture / Lab Note (Shortcut: N)"
                className="px-3 py-1 font-mono text-[11px] font-bold border border-[#141413] bg-[#fef9c3] text-[#141413] hover:bg-[#fde047] inline-flex items-center gap-1.5"
              >
                <BookOpen className="w-3 h-3" /> LAB NOTE
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 border border-[#141413] hover:bg-[#141413] hover:text-white flex items-center justify-center transition"
              title="Close (ESC)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0">
          {/* Main Stage */}
          <div className="lg:col-span-9 relative flex flex-col min-h-[280px] border-b-2 lg:border-b-0 lg:border-r-2 border-[#141413] bg-[#141413]">
            {mode === "video" ? (
              !videoFailed && project.videoSrc ? (
                <video
                  src={project.videoSrc}
                  controls
                  autoPlay
                  playsInline
                  onError={() => setVideoFailed(true)}
                  className="w-full h-full object-contain bg-[#141413]"
                />
              ) : (
                <div className="flex-1 excalidraw-board flex flex-col items-center justify-center p-8 text-center">
                  <div className="max-w-md border-2 border-dashed border-[#141413]/45 bg-white p-8 space-y-3">
                    <div className="font-marker text-3xl" style={{ color: project.markerColor }}>
                      no walkthrough video yet!
                    </div>
                    <p className="font-mono text-[11px] text-[#141413]/65">
                      Upload an MP4 inside <span className="marker-highlight">/admin → Projects</span> to play it right here.
                    </p>
                    <button onClick={() => setMode("live")} className="px-4 py-2 bg-[#141413] text-white font-mono text-xs">
                      Switch to Live App →
                    </button>
                  </div>
                </div>
              )
            ) : embedState === "checking" ? (
              <div className="flex-1 bg-[#fcfcfa] flex flex-col items-center justify-center gap-3">
                <Loader2 className="w-6 h-6 animate-spin text-[#141413]" />
                <div className="font-marker text-2xl text-[#141413]">checking live embed...</div>
              </div>
            ) : embedState === "allowed" ? (
              <>
                <div className="px-4 py-1.5 bg-[#f5f5f0] border-b border-[#141413]/15 flex items-center justify-between text-[11px] font-mono">
                  <span className="truncate text-[#141413]/60">{project.url}</span>
                  <a href={project.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#141413] hover:underline shrink-0 ml-3 font-semibold">
                    Open in new tab <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                {iframeLoading && (
                  <div className="absolute inset-0 top-8 bg-[#fcfcfa] flex flex-col items-center justify-center gap-2 z-10 pointer-events-none">
                    <Loader2 className="w-5 h-5 animate-spin text-[#141413]" />
                    <span className="font-marker text-xl text-[#141413]">loading {project.title}...</span>
                  </div>
                )}
                <iframe
                  src={project.url}
                  onLoad={() => setIframeLoading(false)}
                  title={`${project.title} live preview`}
                  className="w-full flex-1 bg-white"
                />
              </>
            ) : (
              /* Rich interactive showcase when app opens best in its own window (never an ugly error!) */
              <div className="flex-1 relative bg-[#fcfcfa] overflow-y-auto sleek-scroll flex flex-col items-center justify-center p-6 sm:p-8">
                <div className="max-w-3xl w-full space-y-5">
                  <div className="relative aspect-[16/9] border-2 border-[#141413] shadow-[8px_8px_0_#141413] overflow-hidden bg-white group">
                    {project.screenshotSrc ? (
                      <img src={project.screenshotSrc} alt={project.title} className="w-full h-full object-cover object-top" />
                    ) : (
                      <RichProjectPreview id={project.id} accent={project.markerColor} />
                    )}
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute bottom-3 right-3 px-4 py-2 bg-[#141413] text-white font-mono text-xs font-bold inline-flex items-center gap-1.5 shadow-[3px_3px_0_#fde047] hover:bg-[#dc2626] transition"
                    >
                      OPEN {project.title.toUpperCase()} LIVE <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  {/* Interactive Feature Highlights */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {project.notes.slice(0, 3).map((n, i) => (
                      <div key={n} className="p-3 bg-white border-[1.8px] border-[#141413] shadow-[3px_3px_0_rgba(20,20,19,0.12)]">
                        <div className="font-mono text-[9px] font-bold text-[#dc2626] mb-1">0{i + 1} · HIGHLIGHT</div>
                        <p className="text-[11px] leading-snug text-[#141413]/85">{n}</p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-6 py-2.5 bg-[#141413] text-white font-mono text-xs font-bold hover:opacity-90 inline-flex items-center gap-2 shadow-[4px_4px_0_#dc2626]"
                    >
                      {project.id === "wakeup" ? "JOIN WAITLIST AT WAKEUP.KAVI.LIVE" : `LAUNCH ${project.title.toUpperCase()}`} <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    {project.videoSrc && (
                      <button
                        onClick={() => setMode("video")}
                        className="px-5 py-2.5 bg-[#fef9c3] border-2 border-[#141413] font-mono text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#fde047]"
                      >
                        <Play className="w-3.5 h-3.5" /> WATCH WALKTHROUGH
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Margin Notes */}
          <aside className="lg:col-span-3 ruled-scrap p-5 overflow-y-auto sleek-scroll flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="font-marker text-3xl leading-none" style={{ color: project.markerColor }}>
                  {project.metric}
                </div>
                <span className="font-mono text-[9px] px-2 py-0.5 bg-[#141413] text-white font-bold uppercase shrink-0">
                  {project.status}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#141413]/85">{project.summary}</p>
              <ul className="space-y-1.5 text-xs list-disc pl-4 text-[#141413]/80">
                {project.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {project.stack.map((s) => (
                  <span key={s} className="font-mono text-[10px] px-1.5 py-0.5 bg-white border border-[#141413]/50">
                    {s}
                  </span>
                ))}
              </div>
              {(project.relatedBlogId || project.relatedGraveyardId) && (
                <div className="pt-2 flex flex-wrap gap-1.5">
                  {project.relatedBlogId && onJumpBlog && (
                    <button
                      type="button"
                      onClick={() => onJumpBlog(project.relatedBlogId!)}
                      className="px-2 py-1 bg-[#ffedd5] border border-[#ea580c] text-[#9a3412] font-mono text-[9.5px] font-bold hover:bg-[#fed7aa]"
                    >
                      Related Essay →
                    </button>
                  )}
                  {project.relatedGraveyardId && onJumpGraveyard && (
                    <button
                      type="button"
                      onClick={onJumpGraveyard}
                      className="px-2 py-1 bg-[#f1f5f9] border border-[#475569] text-[#334155] font-mono text-[9.5px] font-bold hover:bg-[#e2e8f0]"
                    >
                      Related Post-Mortem →
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-3 border-t border-dashed border-[#141413]/30">
              <a
                href={project.url}
                target="_blank"
                rel="noreferrer"
                className="flex-1 py-2.5 bg-[#141413] text-white font-mono text-xs font-bold text-center inline-flex items-center justify-center gap-1.5 hover:opacity-90"
              >
                OPEN LIVE <ExternalLink className="w-3 h-3" />
              </a>
              {project.github && (
                <a
                  href={project.github}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2.5 border border-[#141413] bg-white hover:bg-[#141413] hover:text-white transition"
                  title="GitHub Repo"
                >
                  <Github className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

interface EngState {
  liked: boolean;
  likes: number;
  comments: { id: string; author: string; text: string; date: string }[];
}

export function EntryModal({
  entry,
  onClose,
}: {
  entry: ScatteredEntry | null;
  onClose: () => void;
}) {
  const [eng, setEng] = useState<EngState | null>(null);
  const [author, setAuthor] = useState("");
  const [text, setText] = useState("");

  useEffect(() => {
    if (!entry) return;
    const saved = localStorage.getItem(`kavi_ex_entry_${entry.id}`);
    setEng(
      saved
        ? JSON.parse(saved)
        : { liked: false, likes: entry.initialLikes, comments: entry.initialComments }
    );
  }, [entry]);

  if (!entry || !eng) return null;

  const save = (next: EngState) => {
    setEng(next);
    localStorage.setItem(`kavi_ex_entry_${entry.id}`, JSON.stringify(next));
  };

  return (
    <div className="fixed inset-0 z-[80] bg-[#141413]/55 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="w-full max-w-2xl max-h-[90vh] ruled-scrap border-2 border-[#141413] flex flex-col overflow-hidden">
        <div className="px-5 h-12 bg-white border-b-2 border-[#141413] flex items-center justify-between">
          <span className="font-mono text-[11px]">{entry.kind} · {entry.date}</span>
          <button onClick={onClose} className="w-7 h-7 border border-[#141413] hover:bg-[#141413] hover:text-white flex items-center justify-center"><X className="w-4 h-4" /></button>
        </div>
        <div className="flex-1 overflow-y-auto sleek-scroll p-6 space-y-4">
          <h2 className="font-marker text-4xl">{entry.title}</h2>
          {entry.body.map((p, i) => <p key={i} className="text-sm leading-6">{p}</p>)}
          <button onClick={() => save({ ...eng, liked: !eng.liked, likes: eng.likes + (eng.liked ? -1 : 1) })} className="px-3 py-1 border border-[#141413] font-mono text-xs inline-flex items-center gap-1">
            <Heart className="w-3.5 h-3.5" /> {eng.likes}
          </button>
          <form onSubmit={(e) => { e.preventDefault(); if (!text.trim()) return; save({ ...eng, comments: [...eng.comments, { id: Date.now().toString(), author: author.trim() || "Reader", text: text.trim(), date: "Now" }] }); setText(""); }} className="flex gap-2">
            <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Name" className="w-32 px-2 py-1 border border-[#141413] text-xs" />
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Comment..." className="flex-1 px-2 py-1 border border-[#141413] text-xs" />
            <button type="submit" className="px-3 py-1 bg-[#141413] text-white font-mono text-xs inline-flex items-center gap-1"><Send className="w-3 h-3" /></button>
          </form>
        </div>
      </div>
    </div>
  );
}
