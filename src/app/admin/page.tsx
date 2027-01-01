"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signIn, signOut } from "next-auth/react";
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Layers,
  Link2,
  LogOut,
  Mail,
  MapPin,
  Plus,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  Volume2,
} from "lucide-react";
import { StickerSvg } from "@/components/WhiteboardStickers";
import { FormattedMarkdown, RichTextEditor } from "@/components/RichTextEditor";
import { GraveyardJourneyCard, GraveyardMarkerPreview } from "@/components/ProjectGraveyard";
import { InteractiveBookshelf } from "@/components/InteractiveBookshelf";
import { VintageTurntable } from "@/components/VintageTurntable";

type TabId =
  | "profile"
  | "projects"
  | "graveyard"
  | "blogs"
  | "vlogs"
  | "photos"
  | "experience"
  | "socials"
  | "armory"
  | "polls"
  | "desk"
  | "widgets"
  | "sponsors"
  | "settings"
  | "inbox";

const ZONE_COORDS: Record<string, { x: number; y: number; color: string; label: string }> = {
  home: { x: 3180, y: 2380, color: "#141413", label: "Home" },
  experience: { x: 1310, y: 2300, color: "#16a34a", label: "Experience" },
  projects: { x: 4960, y: 2100, color: "#dc2626", label: "Projects" },
  blogs: { x: 3190, y: 770, color: "#ea580c", label: "Blogs/Vlogs" },
  life: { x: 1380, y: 950, color: "#9333ea", label: "Life" },
  socials: { x: 1580, y: 3740, color: "#2563eb", label: "Socials" },
  note: { x: 3480, y: 3720, color: "#dc2626", label: "Drop a Note" },
};

function UploadButton({
  accept,
  label,
  onUploaded,
  onError,
}: {
  accept: string;
  label: string;
  onUploaded: (url: string) => void;
  onError?: (msg: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok && json.url) {
        onUploaded(json.url);
      } else {
        const msg = json?.error || `Upload failed (HTTP ${res.status}).`;
        onError ? onError(msg) : alert(msg);
      }
    } catch {
      const msg = "Network error while uploading file.";
      onError ? onError(msg) : alert(msg);
    } finally {
      setBusy(false);
      e.target.value = "";
    }
  };
  return (
    <label className="px-2.5 py-1.5 bg-[#fef9c3] border border-[#141413] font-mono text-[10px] font-bold hover:bg-[#fde047] cursor-pointer inline-flex items-center gap-1 shrink-0 transition">
      <Upload className="w-3 h-3" />
      {busy ? "Uploading..." : label}
      <input type="file" accept={accept} onChange={handleFile} className="hidden" />
    </label>
  );
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function AdminStudioPage() {
  const [store, setStore] = useState<any>(null);
  const [authStatus, setAuthStatus] = useState<{
    checked: boolean;
    authenticated: boolean;
    email: string | null;
    devBypass: boolean;
    authConfigured: boolean;
  }>({
    checked: false,
    authenticated: false,
    email: null,
    devBypass: false,
    authConfigured: false,
  });
  const [tab, setTab] = useState<TabId>("projects");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [projIdx, setProjIdx] = useState(0);
  const [graveIdx, setGraveIdx] = useState(0);
  const [blogIdx, setBlogIdx] = useState(0);
  const [vlogIdx, setVlogIdx] = useState(0);
  const [snapIdx, setSnapIdx] = useState(0);
  const [folderIdx, setFolderIdx] = useState(0);
  const [widgetIdx, setWidgetIdx] = useState(0);
  const [socialUrlInput, setSocialUrlInput] = useState("");
  const [unfurling, setUnfurling] = useState(false);
  const [ytFetchUrl, setYtFetchUrl] = useState("");
  const [ytFetching, setYtFetching] = useState(false);
  const [deskSubTab, setDeskSubTab] = useState<"books" | "vinyl">("books");
  const [bookQuery, setBookQuery] = useState("");
  const [bookFetching, setBookFetching] = useState(false);
  const [songQuery, setSongQuery] = useState("");
  const [songFetching, setSongFetching] = useState(false);

  const loadStore = async () => {
    const res = await fetch("/api/admin/data", { cache: "no-store" });
    if (res.ok) setStore(await res.json());
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((s) => {
        if (!active) return;
        const next = {
          checked: true,
          authenticated: Boolean(s?.authenticated),
          email: s?.email || null,
          devBypass: Boolean(s?.devBypass),
          authConfigured: Boolean(s?.authConfigured),
        };
        setAuthStatus(next);
        if (next.authenticated) {
          loadStore();
        }
      })
      .catch(() => {
        if (!active) return;
        setAuthStatus({
          checked: true,
          authenticated: false,
          email: null,
          devBypass: false,
          authConfigured: false,
        });
      });
    return () => {
      active = false;
    };
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2800);
  };

  const saveAll = async (nextStore = store) => {
    setSaving(true);
    try {
      const cleaned = {
        ...nextStore,
        readingList: (nextStore.readingList || []).map((s: string) => s.trim()).filter(Boolean),
        obsessedLately: (nextStore.obsessedLately || []).map((s: string) => s.trim()).filter(Boolean),
      };
      const res = await fetch("/api/board", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleaned),
      });
      if (res.ok) {
        setStore((await res.json()).store);
        flash("Saved live to kavi.live!");
      }
    } finally {
      setSaving(false);
    }
  };

  const testRecite = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\*\*|==|\*|`|##\s?|>\s?|-\s?/g, ""));
    window.speechSynthesis.speak(u);
  };

  if (!authStatus.checked) {
    return (
      <main className="min-h-screen excalidraw-board flex items-center justify-center font-mono text-xs">
        Checking admin session...
      </main>
    );
  }

  if (!authStatus.authenticated) {
    const rejectedEmail = authStatus.email;
    return (
      <main className="min-h-screen excalidraw-board flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border-2 border-[#141413] shadow-[6px_6px_0_#141413] p-6 space-y-5 text-center">
          <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#fef9c3] border-2 border-[#141413] mx-auto">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h1 className="font-marker text-4xl leading-none">Whiteboard Studio</h1>
            <p className="font-mono text-[11px] text-[#141413]/65">
              restricted to Kavya&apos;s verified Google account
            </p>
          </div>

          {rejectedEmail && (
            <div className="p-3 bg-[#fef2f2] border border-[#dc2626] font-mono text-[11px] text-[#991b1b] space-y-2">
              <div>
                <strong>{rejectedEmail}</strong> is not authorized for /admin.
              </div>
              <button
                type="button"
                onClick={() => signOut({ redirectTo: "/admin" })}
                className="underline font-bold"
              >
                Sign out &amp; switch account
              </button>
            </div>
          )}

          {authStatus.authConfigured ? (
            <button
              type="button"
              onClick={() => signIn("google", { redirectTo: "/admin" })}
              className="w-full py-2.5 px-4 bg-[#141413] text-white font-mono text-xs font-bold hover:opacity-90 transition inline-flex items-center justify-center gap-2"
            >
              Sign in with Google
            </button>
          ) : (
            <div className="p-3 bg-[#fffbeb] border border-[#ca8a04] font-mono text-[10.5px] text-[#78350f] text-left">
              Google OAuth is not configured yet on this deployment. Set{" "}
              <code>AUTH_SECRET</code>, <code>GOOGLE_CLIENT_ID</code>, and{" "}
              <code>GOOGLE_CLIENT_SECRET</code> in your host environment.
            </div>
          )}

          <Link
            href="/"
            className="inline-flex items-center gap-1 font-mono text-[10.5px] underline text-[#141413]/70 hover:text-[#141413]"
          >
            <ArrowLeft className="w-3 h-3" /> Back to kavi.live
          </Link>
        </div>
      </main>
    );
  }

  if (!store) {
    return (
      <main className="min-h-screen excalidraw-board flex items-center justify-center font-mono text-xs">
        Loading Whiteboard Studio...
      </main>
    );
  }

  const blogs = (store.entries || []).filter((e: any) => e.kind === "BLOG");
  const vlogs = (store.entries || []).filter((e: any) => e.kind === "VLOG");
  const activeProj = store.projects[projIdx] || null;
  const activeBlog = blogs[blogIdx] || null;
  const activeVlog = vlogs[vlogIdx] || null;
  const activeSnap = store.polaroids[snapIdx] || null;
  const activeWidget = store.widgets[widgetIdx] || null;
  const unread = (store.messages || []).filter((m: any) => !m.read).length;

  const updateEntryById = (id: string, patch: Record<string, any>) => {
    setStore({
      ...store,
      entries: store.entries.map((e: any) => (e.id === id ? { ...e, ...patch } : e)),
    });
  };

  const unfurlAndAddSocial = async () => {
    if (!socialUrlInput.trim()) return;
    setUnfurling(true);
    try {
      const res = await fetch("/api/unfurl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: socialUrlInput.trim() }),
      });
      const data = await res.json();
      if (data.ok) {
        const kind =
          data.platform === "INSTAGRAM"
            ? "IG REEL"
            : data.platform === "LINKEDIN"
              ? "LINKEDIN"
              : data.platform === "X"
                ? "X"
                : data.url?.includes("youtu")
                  ? "YOUTUBE"
                  : "LOG";
        setStore({
          ...store,
          socials: [
            ...store.socials,
            {
              id: `soc-${Date.now()}`,
              kind,
              title: data.title,
              meta: data.description?.slice(0, 48) || data.platform,
              image: data.image || "",
              embedUrl: data.embedUrl || "",
              x: 1120 + Math.floor(Math.random() * 520),
              y: 3540 + Math.floor(Math.random() * 240),
              w: kind === "IG REEL" ? 205 : 265,
              h: kind === "IG REEL" ? 280 : 160,
              rotate: Math.round((Math.random() - 0.5) * 6),
              seed: Math.floor(Math.random() * 900) + 100,
              url: data.url,
            },
          ],
        });
        setSocialUrlInput("");
        flash(`Auto-loaded ${data.platform} post!`);
      }
    } finally {
      setUnfurling(false);
    }
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: "profile", label: "Home" },
    { id: "projects", label: `Projects (${store.projects.length})` },
    { id: "graveyard", label: `Graveyard (${(store.graveyard || []).length})` },
    { id: "blogs", label: `Blogs (${blogs.length})` },
    { id: "vlogs", label: `Vlogs (${vlogs.length})` },
    { id: "photos", label: `Life Board (${store.polaroids.length}/${(store.lifeFolders || []).length})` },
    { id: "experience", label: `Experience (${store.experience.length})` },
    { id: "socials", label: `Socials (${store.socials.length})` },
    { id: "polls", label: `Board & Polls (${(store.polls || []).length})` },
    { id: "desk", label: `Books & Vinyl (${(store.bookshelf || []).length}/${(store.tracks || []).length})` },
    { id: "widgets", label: `Widgets (${store.widgets.length})` },
    {
      id: "sponsors",
      label: `Sponsors (${(store.sponsors || []).length})`,
    },
    { id: "settings", label: "Settings" },
    { id: "inbox", label: `Inbox${unread ? ` (${unread})` : ""}` },
  ];

  const calcReadTime = (chList: any[]) => {
    const words = chList.map((c) => c.content || "").join(" ").trim().split(/\s+/).filter(Boolean).length;
    return `${Math.max(1, Math.ceil(words / 200))} min`;
  };

  return (
    <main className="h-screen overflow-y-auto excalidraw-board p-3 sm:p-5">
      <div className="max-w-7xl mx-auto space-y-4 pb-20">
        {/* Top Bar */}
        <header className="bg-white border-2 border-[#141413] shadow-[4px_4px_0_#141413] p-3.5 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <Link href="/" className="px-2.5 py-1 border border-[#141413] font-mono text-xs hover:bg-black/5 inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Board
            </Link>
            <h1 className="font-marker text-3xl leading-none">Whiteboard Studio</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {toast && <span className="font-mono text-xs text-[#16a34a] font-bold">✓ {toast}</span>}
            {authStatus.devBypass ? (
              <span className="px-2 py-1 bg-[#fef9c3] border border-[#ca8a04] font-mono text-[9.5px] font-bold text-[#78350f]">
                local dev bypass active
              </span>
            ) : (
              authStatus.email && (
                <div className="inline-flex items-center gap-2 px-2 py-1 bg-[#f0fdf4] border border-[#16a34a] font-mono text-[9.5px] text-[#14532d]">
                  <span>{authStatus.email}</span>
                  <button
                    type="button"
                    onClick={() => signOut({ redirectTo: "/admin" })}
                    className="inline-flex items-center gap-0.5 underline font-bold hover:opacity-80"
                    title="Sign out"
                  >
                    <LogOut className="w-3 h-3" /> Sign out
                  </button>
                </div>
              )
            )}
            <button onClick={() => saveAll()} disabled={saving} className="px-4 py-2 bg-[#141413] text-white font-mono text-xs font-bold hover:opacity-90 inline-flex items-center gap-1.5">
              <Save className="w-3.5 h-3.5" /> {saving ? "SAVING..." : "SAVE ALL CHANGES"}
            </button>
          </div>
        </header>

        {/* Tabs */}
        <div className="flex flex-wrap gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 border-2 font-mono text-xs transition ${
                tab === t.id ? "bg-[#141413] border-[#141413] text-white font-bold" : "bg-white border-[#141413]/35 hover:border-[#141413]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 1. HOME & PROFILE */}
        {tab === "profile" && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white border-2 border-[#141413] p-5 space-y-3">
              <div className="font-marker text-2xl">home cluster &amp; sketch</div>
              <div className="flex items-center gap-4">
                <img src={store.profile.avatarSrc} alt="avatar" className="w-20 h-20 object-cover object-top border border-[#141413] bg-[#fcfcfa] mix-blend-multiply" />
                <div className="space-y-2 flex-1">
                  <input value={store.profile.avatarSrc} onChange={(e) => setStore({ ...store, profile: { ...store.profile, avatarSrc: e.target.value } })} className="w-full px-2.5 py-1.5 border border-[#141413] font-mono text-xs" />
                  <UploadButton accept="image/*" label="Upload Sketch / Photo" onUploaded={(url) => setStore({ ...store, profile: { ...store.profile, avatarSrc: url } })} />
                </div>
              </div>
              <textarea rows={3} value={store.profile.introNote} onChange={(e) => setStore({ ...store, profile: { ...store.profile, introNote: e.target.value } })} className="w-full px-3 py-2 border border-[#141413] text-xs" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="space-y-0.5">
                  <label className="font-mono text-[10px] uppercase text-[#141413]/55">availability / status tag</label>
                  <input value={store.profile.statusTag || ""} onChange={(e) => setStore({ ...store, profile: { ...store.profile, statusTag: e.target.value } })} placeholder="open to founding eng roles" className="w-full px-2.5 py-1.5 border border-[#16a34a] bg-[#f0fdf4] font-mono text-xs" />
                </div>
                <div className="space-y-0.5">
                  <label className="font-mono text-[10px] uppercase text-[#141413]/55">confession sticky text</label>
                  <input value={store.profile.confessionText || ""} onChange={(e) => setStore({ ...store, profile: { ...store.profile, confessionText: e.target.value } })} className="w-full px-2.5 py-1.5 border border-[#141413] bg-[#fef9c3] font-mono text-xs" />
                </div>
              </div>
              <div className="space-y-0.5">
                <label className="font-mono text-[10px] uppercase text-[#141413]/55">seo / og title</label>
                <input value={store.profile.seoTitle || ""} onChange={(e) => setStore({ ...store, profile: { ...store.profile, seoTitle: e.target.value } })} className="w-full px-2.5 py-1.5 border border-[#141413] font-mono text-xs" />
              </div>
              <div className="space-y-0.5">
                <label className="font-mono text-[10px] uppercase text-[#141413]/55">seo / og description</label>
                <input value={store.profile.seoDescription || ""} onChange={(e) => setStore({ ...store, profile: { ...store.profile, seoDescription: e.target.value } })} className="w-full px-2.5 py-1.5 border border-[#141413] font-mono text-xs" />
              </div>
              {(["github", "linkedin", "resumeUrl", "x", "email"] as const).map((f) => (
                <div key={f} className="space-y-0.5">
                  <label className="font-mono text-[10px] uppercase text-[#141413]/55">{f}</label>
                  <input value={store.profile[f] || ""} onChange={(e) => setStore({ ...store, profile: { ...store.profile, [f]: e.target.value } })} className="w-full px-2.5 py-1.5 border border-[#141413] font-mono text-xs" />
                </div>
              ))}
            </div>
            <div className="bg-white border-2 border-[#141413] p-5 space-y-4">
              <div>
                <div className="font-marker text-2xl text-[#2563eb] mb-1">reading lately (one per line)</div>
                <textarea rows={5} value={(store.readingList || []).join("\n")} onChange={(e) => setStore({ ...store, readingList: e.target.value.split("\n") })} className="w-full px-3 py-2 border border-[#141413] font-mono text-xs" />
              </div>
              <div>
                <div className="font-marker text-2xl text-[#16a34a] mb-1">obsessed with (one per line)</div>
                <textarea rows={4} value={(store.obsessedLately || []).join("\n")} onChange={(e) => setStore({ ...store, obsessedLately: e.target.value.split("\n") })} className="w-full px-3 py-2 border border-[#141413] font-mono text-xs" />
              </div>
              <div>
                <div className="font-marker text-2xl text-[#dc2626] mb-1">tools i reach for</div>
                <div className="space-y-2">
                  {(store.techMindmap || []).map((row: any, i: number) => (
                    <div key={i} className="flex gap-2">
                      <input
                        value={row.group}
                        onChange={(e) => {
                          const l = [...store.techMindmap];
                          l[i] = { ...row, group: e.target.value };
                          setStore({ ...store, techMindmap: l });
                        }}
                        className="w-24 px-2 py-1 border border-[#141413] font-mono text-[11px] font-bold"
                      />
                      <input
                        value={row.items}
                        onChange={(e) => {
                          const l = [...store.techMindmap];
                          l[i] = { ...row, items: e.target.value };
                          setStore({ ...store, techMindmap: l });
                        }}
                        className="flex-1 px-2 py-1 border border-[#141413] font-mono text-[11px]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* 2. PROJECTS — Split-Screen Live Preview (Left) + Rich Editor (Right) */}
        {tab === "projects" && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => {
                  const newP = {
                    id: `proj-${Date.now()}`,
                    title: "New Build",
                    scribbleNote: "just shipped!",
                    markerColor: "#dc2626",
                    status: "BUILDING",
                    x: 4700, y: 2680, w: 360, h: 220, rotate: -2, seed: Math.floor(Math.random() * 900) + 100,
                    url: "https://github.com/CoderKavyaG", github: "https://github.com/CoderKavyaG",
                    metric: "NEW", summary: "What it does.", notes: [], stack: ["TypeScript"],
                    architecture: "## Why I built it\nDescribe the **architecture** here.",
                    hardestBug: "Describe the **hardest bug**.",
                    tradeoffs: "Describe key ==trade-offs==.",
                  };
                  setStore({ ...store, projects: [...store.projects, newP] });
                  setProjIdx(store.projects.length);
                }}
                className="px-3 py-1.5 bg-[#dc2626] text-white font-mono text-xs font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> ADD PROJECT
              </button>
              {store.projects.map((p: any, idx: number) => (
                <button
                  key={p.id}
                  onClick={() => setProjIdx(idx)}
                  className={`px-3 py-1.5 border-2 font-mono text-xs ${idx === projIdx ? "bg-[#fef9c3] border-[#141413] font-bold" : "bg-white border-[#141413]/30"}`}
                >
                  {p.title} <span className="opacity-50">({p.status})</span>
                </button>
              ))}
            </div>

            {activeProj && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LEFT: LIVE PREVIEW */}
                <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-20">
                  <div className="bg-white border-2 border-[#141413] p-4 space-y-3">
                    <div className="flex items-center justify-between font-mono text-[10px] uppercase text-[#141413]/55">
                      <span>Live Card Preview</span>
                      <span className="px-2 py-0.5 bg-[#141413] text-white font-bold">{activeProj.status}</span>
                    </div>
                    <div className="relative aspect-[16/10] bg-[#141413] border-2 overflow-hidden" style={{ borderColor: activeProj.markerColor }}>
                      {activeProj.screenshotSrc && <img src={activeProj.screenshotSrc} alt="" className="w-full h-full object-cover" />}
                    </div>
                    <div className="font-marker text-2xl leading-none" style={{ color: activeProj.markerColor }}>
                      {activeProj.title} — {activeProj.scribbleNote}
                    </div>
                  </div>

                  {/* Live EngineeringNoteModal Preview */}
                  <div className="ruled-scrap border-2 border-[#141413] p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-marker text-2xl">Live Note Preview</span>
                      <button
                        type="button"
                        onClick={() => testRecite(`${activeProj.architecture}. ${activeProj.hardestBug}. ${activeProj.tradeoffs}`)}
                        className="px-2.5 py-1 bg-[#fef08a] border border-[#141413] font-mono text-[10px] font-bold inline-flex items-center gap-1"
                      >
                        <Volume2 className="w-3 h-3" /> TEST RECITE
                      </button>
                    </div>
                    <div className="text-xs leading-relaxed bg-white/80 p-3 border border-[#141413]/20 space-y-3 max-h-[380px] overflow-y-auto sleek-scroll">
                      <div>
                        <div className="font-marker text-xl text-[#dc2626]">Architecture</div>
                        <FormattedMarkdown text={activeProj.architecture} />
                      </div>
                      <div>
                        <div className="font-marker text-xl text-[#ea580c]">Hardest Bug</div>
                        <FormattedMarkdown text={activeProj.hardestBug} />
                      </div>
                      <div>
                        <div className="font-marker text-xl text-[#16a34a]">Trade-offs</div>
                        <FormattedMarkdown text={activeProj.tradeoffs} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* RIGHT: SPACIOUS RICH EDITOR */}
                <div className="lg:col-span-7 bg-white border-2 border-[#141413] p-5 space-y-4">
                  <div className="flex flex-wrap justify-between items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      {(["BUILDING", "LIVE", "BETA", "ARCHIVED"] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => {
                            const list = [...store.projects];
                            list[projIdx] = { ...activeProj, status: st };
                            setStore({ ...store, projects: list });
                          }}
                          className={`px-2.5 py-1 font-mono text-[10px] font-bold border border-[#141413] ${
                            activeProj.status === st ? "bg-[#141413] text-white" : "bg-white hover:bg-black/5"
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                    <button
                      onClick={() => {
                        setStore({ ...store, projects: store.projects.filter((_: any, i: number) => i !== projIdx) });
                        setProjIdx(0);
                      }}
                      className="px-2.5 py-1 border border-[#dc2626] text-[#dc2626] font-mono text-[10px] inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" /> Delete Project
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <input value={activeProj.title} onChange={(e) => { const l = [...store.projects]; l[projIdx] = { ...activeProj, title: e.target.value }; setStore({ ...store, projects: l }); }} placeholder="Title" className="px-3 py-2 border border-[#141413]" />
                    <input value={activeProj.metric} onChange={(e) => { const l = [...store.projects]; l[projIdx] = { ...activeProj, metric: e.target.value }; setStore({ ...store, projects: l }); }} placeholder="Metric" className="px-3 py-2 border border-[#141413]" />
                    <input value={activeProj.url} onChange={(e) => { const l = [...store.projects]; l[projIdx] = { ...activeProj, url: e.target.value }; setStore({ ...store, projects: l }); }} placeholder="Live URL" className="px-3 py-2 border border-[#141413] font-mono" />
                    <input value={activeProj.github || ""} onChange={(e) => { const l = [...store.projects]; l[projIdx] = { ...activeProj, github: e.target.value }; setStore({ ...store, projects: l }); }} placeholder="GitHub URL" className="px-3 py-2 border border-[#141413] font-mono" />
                    <input value={activeProj.scribbleNote} onChange={(e) => { const l = [...store.projects]; l[projIdx] = { ...activeProj, scribbleNote: e.target.value }; setStore({ ...store, projects: l }); }} placeholder="Scribble note" className="px-3 py-2 border border-[#141413] sm:col-span-2" />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex gap-2">
                      <input value={activeProj.screenshotSrc || ""} onChange={(e) => { const l = [...store.projects]; l[projIdx] = { ...activeProj, screenshotSrc: e.target.value }; setStore({ ...store, projects: l }); }} placeholder="Screenshot URL" className="flex-1 px-2.5 py-1.5 border border-[#141413] font-mono text-[11px]" />
                      <UploadButton accept="image/*" label="Screenshot" onUploaded={(url) => { const l = [...store.projects]; l[projIdx] = { ...activeProj, screenshotSrc: url }; setStore({ ...store, projects: l }); }} />
                    </div>
                    <div className="flex gap-2">
                      <input value={activeProj.videoSrc || ""} onChange={(e) => { const l = [...store.projects]; l[projIdx] = { ...activeProj, videoSrc: e.target.value }; setStore({ ...store, projects: l }); }} placeholder="Video MP4 URL" className="flex-1 px-2.5 py-1.5 border border-[#141413] font-mono text-[11px]" />
                      <UploadButton accept="video/*" label="Video" onUploaded={(url) => { const l = [...store.projects]; l[projIdx] = { ...activeProj, videoSrc: url }; setStore({ ...store, projects: l }); }} />
                    </div>
                  </div>

                  <div className="grid grid-cols-5 gap-2 font-mono text-[10px]">
                    {(["x", "y", "w", "h", "rotate"] as const).map((k) => (
                      <label key={k} className="space-y-0.5">
                        <span className="uppercase opacity-55">{k}</span>
                        <input type="number" value={activeProj[k]} onChange={(e) => { const l = [...store.projects]; l[projIdx] = { ...activeProj, [k]: Number(e.target.value) }; setStore({ ...store, projects: l }); }} className="w-full px-2 py-1 border border-[#141413]" />
                      </label>
                    ))}
                  </div>

                  {/* Spacious Rich Text Editors */}
                  <RichTextEditor label="Architecture" rows={6} value={activeProj.architecture || ""} onChange={(val) => { const l = [...store.projects]; l[projIdx] = { ...activeProj, architecture: val }; setStore({ ...store, projects: l }); }} />
                  <RichTextEditor label="Hardest Bug" rows={6} value={activeProj.hardestBug || ""} onChange={(val) => { const l = [...store.projects]; l[projIdx] = { ...activeProj, hardestBug: val }; setStore({ ...store, projects: l }); }} />
                  <RichTextEditor label="Trade-offs" rows={6} value={activeProj.tradeoffs || ""} onChange={(val) => { const l = [...store.projects]; l[projIdx] = { ...activeProj, tradeoffs: val }; setStore({ ...store, projects: l }); }} />
                </div>
              </div>
            )}
          </section>
        )}

        {/* 3. BLOGS (Split-Screen Documentary Studio with Chapters) */}
        {tab === "blogs" && (
          <section className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  const newB = {
                    id: `blog-${Date.now()}`, kind: "BLOG", aspect: "paper",
                    title: "Untitled Essay", subtitle: "", coverImage: "",
                    date: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }).toUpperCase(),
                    readTime: "3 min", published: true,
                    x: 2500 + Math.floor(Math.random() * 500), y: 650, w: 285, h: 195, rotate: -2, seed: Math.floor(Math.random() * 900) + 100,
                    excerpt: "Short intro line...",
                    chapters: [{ id: `ch-${Date.now()}`, title: "Opening", content: "Start writing your documentary here..." }],
                    body: ["Start writing your documentary here..."],
                    initialLikes: 0, initialComments: [],
                  };
                  setStore({ ...store, entries: [...store.entries, newB] });
                  setBlogIdx(blogs.length);
                }}
                className="px-3 py-1.5 bg-[#ea580c] text-white font-mono text-xs font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> NEW BLOG
              </button>
              {blogs.map((b: any, i: number) => (
                <button key={b.id} onClick={() => setBlogIdx(i)} className={`px-3 py-1.5 border-2 font-mono text-xs ${i === blogIdx ? "bg-[#ffedd5] border-[#141413] font-bold" : "bg-white border-[#141413]/30"}`}>
                  {b.title}
                </button>
              ))}
            </div>

            {activeBlog && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* LEFT: Live Field-Notebook Preview */}
                <div className="lg:col-span-5 bg-[#FAF9F6] border-2 border-[#141413] p-6 space-y-4 lg:sticky lg:top-20 max-h-[80vh] overflow-y-auto sleek-scroll">
                  <div className="font-mono text-[10px] text-[#ea580c] uppercase">{activeBlog.date} · {activeBlog.readTime}</div>
                  {activeBlog.coverImage && <img src={activeBlog.coverImage} alt="" className="w-full h-40 object-cover border border-[#141413]" />}
                  <h2 className="text-3xl font-bold leading-tight">{activeBlog.title}</h2>
                  {activeBlog.subtitle && <p className="text-sm text-[#141413]/65">{activeBlog.subtitle}</p>}
                  <div className="pt-3 border-t border-dashed border-[#141413]/25 space-y-5 text-sm leading-relaxed">
                    {(activeBlog.chapters || [{ id: "c0", title: "Story", content: (activeBlog.body || []).join("\n\n") }]).map((ch: any) => (
                      <div key={ch.id} className="space-y-2">
                        <div className="font-marker text-2xl text-[#ea580c]">{ch.title}</div>
                        {ch.imageSrc && <img src={ch.imageSrc} alt="" className="w-full border border-[#141413]/30" />}
                        <FormattedMarkdown text={ch.content} />
                      </div>
                    ))}
                  </div>
                </div>

                {/* RIGHT: Chapters Editor */}
                <div className="lg:col-span-7 bg-white border-2 border-[#141413] p-5 space-y-4">
                  <div className="flex justify-between">
                    <div className="flex gap-2 items-center">
                      <button
                        onClick={() => updateEntryById(activeBlog.id, { published: !(activeBlog.published ?? true) })}
                        className={`px-2.5 py-1 font-mono text-[10px] font-bold border border-[#141413] ${(activeBlog.published ?? true) ? "bg-[#16a34a] text-white" : "bg-white"}`}
                      >
                        {(activeBlog.published ?? true) ? "PUBLISHED" : "DRAFT"}
                      </button>
                      <span className="font-mono text-[10px] text-[#141413]/55">auto read time: {activeBlog.readTime}</span>
                    </div>
                    <button onClick={() => { setStore({ ...store, entries: store.entries.filter((e: any) => e.id !== activeBlog.id) }); setBlogIdx(0); }} className="text-[#dc2626] font-mono text-[10px] underline">
                      Delete Blog
                    </button>
                  </div>

                  <input value={activeBlog.title} onChange={(e) => updateEntryById(activeBlog.id, { title: e.target.value })} placeholder="Blog Title" className="w-full px-3 py-2 border border-[#141413] text-sm font-bold" />
                  <input value={activeBlog.subtitle || ""} onChange={(e) => updateEntryById(activeBlog.id, { subtitle: e.target.value })} placeholder="Subtitle (shown on opening cover spread)" className="w-full px-3 py-2 border border-[#141413] text-xs" />
                  <div className="flex gap-2">
                    <input value={activeBlog.coverImage || ""} onChange={(e) => updateEntryById(activeBlog.id, { coverImage: e.target.value })} placeholder="Cover image URL" className="flex-1 px-2.5 py-1.5 border border-[#141413] font-mono text-xs" />
                    <UploadButton accept="image/*" label="Cover Image" onUploaded={(url) => updateEntryById(activeBlog.id, { coverImage: url })} />
                  </div>

                  <div className="space-y-4 pt-2 border-t border-dashed border-[#141413]/25">
                    <div className="flex justify-between items-center">
                      <span className="font-marker text-2xl">Chapters</span>
                      <button
                        type="button"
                        onClick={() => {
                          const curr = activeBlog.chapters || [{ id: "c0", title: "Chapter 1", content: (activeBlog.body || []).join("\n\n") }];
                          const nextCh = [...curr, { id: `ch-${Date.now()}`, title: `Chapter ${curr.length + 1}`, content: "" }];
                          updateEntryById(activeBlog.id, { chapters: nextCh, readTime: calcReadTime(nextCh) });
                        }}
                        className="px-2.5 py-1 bg-[#141413] text-white font-mono text-[10px]"
                      >
                        + Add Chapter
                      </button>
                    </div>
                    {(activeBlog.chapters || [{ id: "c0", title: "Chapter 1", content: (activeBlog.body || []).join("\n\n") }]).map((ch: any, ci: number, arr: any[]) => (
                      <div key={ch.id} className="p-3 border border-[#141413]/40 bg-[#fafafa] space-y-2">
                        <div className="flex gap-2 items-center">
                          <input
                            value={ch.title}
                            onChange={(e) => {
                              const nextCh = arr.map((x, idx) => (idx === ci ? { ...x, title: e.target.value } : x));
                              updateEntryById(activeBlog.id, { chapters: nextCh });
                            }}
                            className="flex-1 px-2.5 py-1 border border-[#141413] bg-white font-bold text-xs"
                          />
                          <UploadButton
                            accept="image/*"
                            label="Inline Img"
                            onUploaded={(url) => {
                              const nextCh = arr.map((x, idx) => (idx === ci ? { ...x, imageSrc: url } : x));
                              updateEntryById(activeBlog.id, { chapters: nextCh });
                            }}
                          />
                        </div>
                        <RichTextEditor
                          rows={6}
                          value={ch.content}
                          onChange={(val) => {
                            const nextCh = arr.map((x, idx) => (idx === ci ? { ...x, content: val } : x));
                            updateEntryById(activeBlog.id, { chapters: nextCh, readTime: calcReadTime(nextCh) });
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Blog-to-Blog & Blog-to-Project Spider-Web Connections */}
                  <div className="p-3.5 border-2 border-dashed border-[#ea580c]/50 bg-[#fff7ed] space-y-2.5 text-xs">
                    <div className="font-mono text-[10px] font-bold uppercase text-[#ea580c]">
                      Spider-Web Connections (drawn as dashed yarn on whiteboard)
                    </div>
                    <div className="space-y-1">
                      <div className="font-mono text-[9.5px] opacity-65">Connected Blogs:</div>
                      <div className="flex flex-wrap gap-2">
                        {blogs.filter((b: any) => b.id !== activeBlog.id).map((b: any) => {
                          const checked = (activeBlog.relatedBlogIds || []).includes(b.id);
                          return (
                            <label key={b.id} className="inline-flex items-center gap-1.5 px-2 py-1 bg-white border border-[#141413]/40 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => {
                                  const prev = activeBlog.relatedBlogIds || [];
                                  const next = checked ? prev.filter((x: string) => x !== b.id) : [...prev, b.id];
                                  updateEntryById(activeBlog.id, { relatedBlogIds: next });
                                }}
                              />
                              <span className="font-mono text-[10px]">{b.title}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="font-mono text-[9.5px] opacity-65">Connected Projects:</div>
                      <div className="flex flex-wrap gap-2">
                        {(store.projects || []).map((pr: any) => {
                          const checked = (activeBlog.relatedProjectIds || []).includes(pr.id);
                          return (
                            <label key={pr.id} className="inline-flex items-center gap-1.5 px-2 py-1 bg-white border border-[#141413]/40 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => {
                                  const prev = activeBlog.relatedProjectIds || [];
                                  const next = checked ? prev.filter((x: string) => x !== pr.id) : [...prev, pr.id];
                                  updateEntryById(activeBlog.id, { relatedProjectIds: next });
                                }}
                              />
                              <span className="font-mono text-[10px]">{pr.title}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* 4. VLOGS (Dedicated Tab with YouTube Auto-Fetch & Real Thumbnail Preview) */}
        {tab === "vlogs" && (
          <section className="space-y-4">
            <div className="bg-white border-2 border-[#dc2626] p-3.5 flex flex-col sm:flex-row gap-2">
              <input
                value={ytFetchUrl}
                onChange={(e) => setYtFetchUrl(e.target.value)}
                placeholder="Paste any YouTube URL (watch / youtu.be / shorts) to auto-fetch thumbnail & title..."
                className="flex-1 px-3 py-2 border border-[#141413] font-mono text-xs"
              />
              <button
                disabled={ytFetching || !ytFetchUrl.trim()}
                onClick={async () => {
                  setYtFetching(true);
                  try {
                    const r = await fetch("/api/youtube-meta", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ url: ytFetchUrl.trim() }),
                    });
                    const d = await r.json();
                    if (r.ok && d.ok) {
                      if (activeVlog) {
                        updateEntryById(activeVlog.id, {
                          youtubeId: d.youtubeId,
                          thumbnailSrc: d.thumbnailSrc,
                          title: d.title || activeVlog.title,
                          aspect: d.aspect || activeVlog.aspect,
                          videoSrc: d.watchUrl,
                        });
                        flash(`Loaded YouTube thumbnail & title for ${d.youtubeId}!`);
                      } else {
                        const newV = {
                          id: `yt-${d.youtubeId}`,
                          kind: "VLOG",
                          aspect: d.aspect || "16:9",
                          youtubeId: d.youtubeId,
                          thumbnailSrc: d.thumbnailSrc,
                          videoSrc: d.watchUrl,
                          title: d.title,
                          date: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }).toUpperCase(),
                          readTime: "YOUTUBE",
                          x: 3180,
                          y: 800,
                          w: d.aspect === "9:16" ? 195 : 355,
                          h: d.aspect === "9:16" ? 310 : 240,
                          rotate: 2,
                          seed: Math.floor(Math.random() * 900) + 100,
                          excerpt: d.author || "YouTube vlog",
                          body: [d.title],
                          initialLikes: 0,
                          initialComments: [],
                        };
                        setStore({ ...store, entries: [...store.entries, newV] });
                        setVlogIdx(vlogs.length);
                        flash("Added new YouTube vlog — click Save!");
                      }
                      setYtFetchUrl("");
                    } else {
                      flash(d.error || "Invalid YouTube URL");
                    }
                  } finally {
                    setYtFetching(false);
                  }
                }}
                className="px-4 py-2 bg-[#dc2626] text-white font-mono text-xs font-bold disabled:opacity-50 shrink-0"
              >
                {ytFetching ? "FETCHING..." : "AUTO-FETCH YT"}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => {
                  const newV = {
                    id: `vlog-${Date.now()}`, kind: "VLOG", aspect: "16:9",
                    title: "New Vlog", date: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }).toUpperCase(),
                    readTime: "YOUTUBE", x: 3180, y: 800, w: 355, h: 240, rotate: 2, seed: Math.floor(Math.random() * 900) + 100,
                    excerpt: "Video walkthrough", body: ["Notes about this vlog."], initialLikes: 0, initialComments: [],
                  };
                  setStore({ ...store, entries: [...store.entries, newV] });
                  setVlogIdx(vlogs.length);
                }}
                className="px-3 py-1.5 bg-[#141413] text-white font-mono text-xs font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> NEW VLOG
              </button>
              {vlogs.map((v: any, i: number) => (
                <button key={v.id} onClick={() => setVlogIdx(i)} className={`px-3 py-1.5 border-2 font-mono text-xs ${i === vlogIdx ? "bg-[#fee2e2] border-[#141413] font-bold" : "bg-white border-[#141413]/30"}`}>
                  {v.title} ({v.aspect})
                </button>
              ))}
            </div>
            {activeVlog && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                <div className="md:col-span-5 bg-[#18181b] border-2 border-[#dc2626] p-4 text-white space-y-2">
                  <div className="font-mono text-[10px] text-rose-400">
                    VLOG · {activeVlog.aspect} · {activeVlog.readTime} {activeVlog.youtubeId ? `· YT:${activeVlog.youtubeId}` : ""}
                  </div>
                  {activeVlog.youtubeId ? (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${activeVlog.youtubeId}`}
                      title={activeVlog.title}
                      className="w-full aspect-video bg-black border border-white/15"
                      allowFullScreen
                    />
                  ) : activeVlog.thumbnailSrc ? (
                    <img src={activeVlog.thumbnailSrc} alt={activeVlog.title} className="w-full aspect-video object-cover bg-black" />
                  ) : activeVlog.videoSrc ? (
                    <video src={activeVlog.videoSrc} controls className="w-full aspect-video bg-black" />
                  ) : (
                    <div className="aspect-video bg-zinc-900 flex items-center justify-center font-mono text-xs text-white/45">No video or YouTube URL yet</div>
                  )}
                  <div className="font-marker text-2xl">{activeVlog.title}</div>
                </div>
                <div className="md:col-span-7 bg-white border-2 border-[#141413] p-5 space-y-3 min-w-0">
                  <input value={activeVlog.title} onChange={(e) => updateEntryById(activeVlog.id, { title: e.target.value })} placeholder="Vlog title" className="w-full px-3 py-2 border border-[#141413] text-sm font-bold" />
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <select value={activeVlog.aspect || "16:9"} onChange={(e) => updateEntryById(activeVlog.id, { aspect: e.target.value, w: e.target.value === "9:16" ? 195 : 355, h: e.target.value === "9:16" ? 310 : 240 })} className="px-2.5 py-2 border border-[#141413] bg-white font-mono text-xs">
                      <option value="16:9">16:9 Landscape</option>
                      <option value="9:16">9:16 Vertical</option>
                    </select>
                    <input value={activeVlog.readTime || ""} onChange={(e) => updateEntryById(activeVlog.id, { readTime: e.target.value })} placeholder="Label / Duration" className="px-2.5 py-2 border border-[#141413] font-mono text-xs" />
                    <input value={activeVlog.date || ""} onChange={(e) => updateEntryById(activeVlog.id, { date: e.target.value })} placeholder="Date (e.g. DEC 2026)" className="px-2.5 py-2 border border-[#141413] font-mono text-xs" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input value={activeVlog.youtubeId || ""} onChange={(e) => updateEntryById(activeVlog.id, { youtubeId: e.target.value.trim(), thumbnailSrc: e.target.value.trim().length === 11 ? `https://i.ytimg.com/vi/${e.target.value.trim()}/hqdefault.jpg` : activeVlog.thumbnailSrc })} placeholder="YouTube ID (11 chars)" className="px-2.5 py-1.5 border border-[#141413] font-mono text-xs" />
                    <div className="flex gap-1.5">
                      <input value={activeVlog.thumbnailSrc || ""} onChange={(e) => updateEntryById(activeVlog.id, { thumbnailSrc: e.target.value })} placeholder="Thumbnail URL" className="flex-1 min-w-0 px-2.5 py-1.5 border border-[#141413] font-mono text-xs" />
                      <UploadButton accept="image/*" label="Thumb" onUploaded={(url) => updateEntryById(activeVlog.id, { thumbnailSrc: url })} />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <input value={activeVlog.videoSrc || ""} onChange={(e) => updateEntryById(activeVlog.id, { videoSrc: e.target.value })} placeholder="YouTube URL or MP4 URL" className="flex-1 min-w-0 px-2.5 py-1.5 border border-[#141413] font-mono text-xs" />
                    <UploadButton accept="video/*" label="Upload MP4" onUploaded={(url) => updateEntryById(activeVlog.id, { videoSrc: url })} />
                  </div>
                  <textarea rows={2} value={activeVlog.excerpt || ""} onChange={(e) => updateEntryById(activeVlog.id, { excerpt: e.target.value })} placeholder="Short description / note" className="w-full px-3 py-2 border border-[#141413] font-mono text-xs" />
                  <button
                    onClick={() => {
                      const remaining = store.entries.filter((e: any) => e.id !== activeVlog.id);
                      const nextVlogsLen = remaining.filter((e: any) => e.kind === "VLOG").length;
                      setStore({ ...store, entries: remaining });
                      setVlogIdx(Math.max(0, Math.min(vlogIdx, nextVlogsLen - 1)));
                      flash("Removed vlog — click Save All Changes!");
                    }}
                    className="px-3 py-1.5 border border-[#dc2626] text-[#dc2626] font-mono text-xs font-bold hover:bg-[#fef2f2] inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete Vlog
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {/* 5. LIFE BOARD STUDIO (Polaroids + Multi-Image Folders) */}
        {tab === "photos" && (() => {
          const folders = store.lifeFolders || [];
          const activeFolder = folders[folderIdx] || null;
          return (
            <section className="space-y-5">
              {/* Folders Manager */}
              <div className="bg-white border-2 border-[#141413] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-marker text-2xl text-[#9333ea]">Life Board Folders ({folders.length})</span>
                  <button
                    onClick={() => {
                      const next = [
                        ...folders,
                        {
                          id: `lf-${Date.now()}`,
                          name: "New Folder",
                          tag: "LIFE",
                          color: "#fef3c7",
                          images: [],
                          x: 960 + (folders.length % 3) * 265,
                          y: 1290 + Math.floor(folders.length / 3) * 210,
                          rotate: ((folders.length % 3) - 1) * 2.5,
                        },
                      ];
                      setStore({ ...store, lifeFolders: next });
                      setFolderIdx(next.length - 1);
                    }}
                    className="px-3 py-1.5 bg-[#9333ea] text-white font-mono text-xs font-bold inline-flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> New Folder
                  </button>
                </div>

                {folders.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {folders.map((f: any, i: number) => (
                      <button
                        key={f.id}
                        onClick={() => setFolderIdx(i)}
                        className={`px-3 py-1 border-2 font-mono text-xs ${
                          i === folderIdx ? "bg-[#f3e8ff] border-[#9333ea] font-bold" : "bg-white border-[#141413]/30"
                        }`}
                      >
                        📁 {f.name} ({(f.images || []).length})
                      </button>
                    ))}
                  </div>
                )}

                {activeFolder && (
                  <div className="p-4 border border-dashed border-[#9333ea]/60 bg-[#faf5ff] space-y-3">
                    <div className="flex flex-wrap gap-2 items-center">
                      <input
                        value={activeFolder.name}
                        onChange={(e) => {
                          const next = [...folders];
                          next[folderIdx] = { ...activeFolder, name: e.target.value };
                          setStore({ ...store, lifeFolders: next });
                        }}
                        placeholder="Folder name"
                        className="flex-1 min-w-[160px] px-2.5 py-1.5 border border-[#141413] bg-white font-marker text-2xl"
                      />
                      <UploadButton
                        accept="image/*"
                        label="+ Add Image to Folder"
                        onError={(msg) => flash(`✗ ${msg}`)}
                        onUploaded={(url) => {
                          setStore((prev: any) => {
                            const prevFolders = prev.lifeFolders || [];
                            const next = [...prevFolders];
                            const cur = next[folderIdx];
                            if (!cur) return prev;
                            next[folderIdx] = {
                              ...cur,
                              images: [...(cur.images || []), { id: `img-${Date.now()}`, src: url, caption: "" }],
                            };
                            return { ...prev, lifeFolders: next };
                          });
                          flash("Image added — click SAVE ALL CHANGES to publish!");
                        }}
                      />
                      <button
                        onClick={() => {
                          const next = folders.filter((_: any, i: number) => i !== folderIdx);
                          setStore({ ...store, lifeFolders: next });
                          setFolderIdx(0);
                        }}
                        className="px-2.5 py-1.5 border border-[#dc2626] text-[#dc2626] font-mono text-xs"
                      >
                        Delete Folder
                      </button>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {(activeFolder.images || []).map((img: any, ii: number) => (
                        <div key={img.id} className="bg-white p-1.5 border border-[#141413] space-y-1">
                          <img src={img.src} alt="" className="w-full h-24 object-cover" />
                          <input
                            value={img.caption || ""}
                            onChange={(e) => {
                              const next = [...folders];
                              const imgs = [...activeFolder.images];
                              imgs[ii] = { ...img, caption: e.target.value };
                              next[folderIdx] = { ...activeFolder, images: imgs };
                              setStore({ ...store, lifeFolders: next });
                            }}
                            placeholder="Caption (optional)"
                            className="w-full px-1.5 py-0.5 border border-[#141413]/40 font-mono text-[10px]"
                          />
                          <button
                            onClick={() => {
                              const next = [...folders];
                              next[folderIdx] = {
                                ...activeFolder,
                                images: activeFolder.images.filter((_: any, j: number) => j !== ii),
                              };
                              setStore({ ...store, lifeFolders: next });
                            }}
                            className="text-[#dc2626] font-mono text-[9px] underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Standalone Polaroids (responsive non-clipping grid) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 bg-[#fcfcfa] border-2 border-[#141413] p-4 space-y-2 min-w-0">
                  <div className="flex justify-between items-center">
                    <span className="font-marker text-2xl text-[#9333ea]">Life Board Polaroids Preview</span>
                    <UploadButton
                      accept="image/*"
                      label="+ Upload Polaroid"
                      onError={(msg) => flash(`✗ ${msg}`)}
                      onUploaded={(url) => {
                        setStore((prev: any) => {
                          const next = [
                            ...(prev.polaroids || []),
                            {
                              id: `snap-${Date.now()}`,
                              caption: "",
                              imageSrc: url,
                              x: 1120 + Math.floor(Math.random() * 420),
                              y: 700 + Math.floor(Math.random() * 320),
                              w: 245,
                              h: 270,
                              rotate: Math.round((Math.random() - 0.5) * 8),
                              seed: Math.floor(Math.random() * 900) + 100,
                              tint: "#fcfcfa",
                            },
                          ];
                          setSnapIdx(next.length - 1);
                          return { ...prev, polaroids: next };
                        });
                        flash("Polaroid added — drag to place & click SAVE ALL CHANGES!");
                      }}
                    />
                  </div>
                  <div className="font-mono text-[9.5px] text-[#141413]/55">
                    drag any polaroid to place it · drag the purple ↻ handle to rotate
                  </div>
                  <div
                    id="lifeboard-drag-stage"
                    className="relative h-[380px] border border-dashed border-[#9333ea]/50 excalidraw-board overflow-hidden select-none"
                  >
                    {store.polaroids.map((snap: any, i: number) => (
                      <div
                        key={snap.id}
                        role="button"
                        tabIndex={0}
                        onPointerDown={(e) => {
                          if ((e.target as HTMLElement).dataset.rotateHandle === "1") return;
                          e.preventDefault();
                          setSnapIdx(i);
                          const stage = document.getElementById("lifeboard-drag-stage");
                          if (!stage) return;
                          const rect = stage.getBoundingClientRect();
                          const startClientX = e.clientX;
                          const startClientY = e.clientY;
                          const startX = Number(snap.x) || 1040;
                          const startY = Number(snap.y) || 740;
                          const onMove = (ev: PointerEvent) => {
                            const dxPx = ev.clientX - startClientX;
                            const dyPx = ev.clientY - startClientY;
                            const nx = Math.round(Math.max(860, Math.min(1820, startX + (dxPx / rect.width) * 1000)));
                            const ny = Math.round(Math.max(600, Math.min(1320, startY + (dyPx / rect.height) * 760)));
                            setStore((prev: any) => {
                              const next = [...prev.polaroids];
                              if (next[i]) next[i] = { ...next[i], x: nx, y: ny };
                              return { ...prev, polaroids: next };
                            });
                          };
                          const onUp = () => {
                            window.removeEventListener("pointermove", onMove);
                            window.removeEventListener("pointerup", onUp);
                          };
                          window.addEventListener("pointermove", onMove);
                          window.addEventListener("pointerup", onUp);
                        }}
                        className={`absolute bg-white p-1.5 pb-6 border-2 cursor-grab active:cursor-grabbing ${i === snapIdx ? "border-[#9333ea] z-20 shadow-[4px_6px_0_rgba(147,51,234,0.3)]" : "border-[#141413]/70"}`}
                        style={{
                          left: `${Math.max(2, Math.min(72, ((snap.x - 860) / 1000) * 100))}%`,
                          top: `${Math.max(2, Math.min(68, ((snap.y - 600) / 760) * 100))}%`,
                          width: `${Math.max(16, (snap.w / 1000) * 100)}%`,
                          height: `${Math.max(26, (snap.h / 760) * 100)}%`,
                          transform: `rotate(${snap.rotate}deg)`,
                          touchAction: "none",
                        }}
                      >
                        {i === snapIdx && (
                          <div
                            data-rotate-handle="1"
                            title="Drag to rotate"
                            onPointerDown={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              const card = e.currentTarget.parentElement;
                              if (!card) return;
                              const rect = card.getBoundingClientRect();
                              const cx = rect.left + rect.width / 2;
                              const cy = rect.top + rect.height / 2;
                              const startAngle = Math.atan2(e.clientY - cy, e.clientX - cx);
                              const startRot = Number(snap.rotate) || 0;
                              const onMove = (ev: PointerEvent) => {
                                const curAngle = Math.atan2(ev.clientY - cy, ev.clientX - cx);
                                const deltaDeg = ((curAngle - startAngle) * 180) / Math.PI;
                                const nextRot = Math.round((startRot + deltaDeg) * 10) / 10;
                                setStore((prev: any) => {
                                  const next = [...prev.polaroids];
                                  if (next[i]) next[i] = { ...next[i], rotate: nextRot };
                                  return { ...prev, polaroids: next };
                                });
                              };
                              const onUp = () => {
                                window.removeEventListener("pointermove", onMove);
                                window.removeEventListener("pointerup", onUp);
                              };
                              window.addEventListener("pointermove", onMove);
                              window.addEventListener("pointerup", onUp);
                            }}
                            className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-[#9333ea] text-white border-2 border-white shadow flex items-center justify-center font-mono text-xs cursor-ew-resize z-30"
                          >
                            ↻
                          </div>
                        )}
                        {snap.imageSrc ? (
                          <img src={snap.imageSrc} alt="" draggable={false} className="w-full h-full object-cover pointer-events-none" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: snap.tint }}>
                            <ImageIcon className="w-4 h-4 opacity-30" />
                          </div>
                        )}
                        <div className="font-marker text-[11px] truncate leading-none pt-1 pointer-events-none">{snap.caption}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {activeSnap && (
                  <div className="lg:col-span-5 bg-white border-2 border-[#141413] p-5 space-y-3 h-fit min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="font-marker text-2xl">Edit Photo</span>
                      <button onClick={() => { setStore({ ...store, polaroids: store.polaroids.filter((_: any, i: number) => i !== snapIdx) }); setSnapIdx(0); }} className="text-[#dc2626] font-mono text-[10px] underline">Remove</button>
                    </div>
                    <input value={activeSnap.caption} onChange={(e) => { const l = [...store.polaroids]; l[snapIdx] = { ...activeSnap, caption: e.target.value }; setStore({ ...store, polaroids: l }); }} placeholder="Handwritten caption (optional)" className="w-full px-3 py-2 border border-[#141413] text-xs" />
                    <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                      {[
                        { label: "Small", w: 185, h: 210 },
                        { label: "Medium", w: 255, h: 280 },
                        { label: "Big Hero", w: 340, h: 360 },
                      ].map((sz) => (
                        <button
                          key={sz.label}
                          onClick={() => {
                            const l = [...store.polaroids];
                            l[snapIdx] = { ...activeSnap, w: sz.w, h: sz.h };
                            setStore({ ...store, polaroids: l });
                          }}
                          className={`px-2.5 py-1 border border-[#141413] ${activeSnap.w === sz.w ? "bg-[#9333ea] text-white font-bold" : "bg-white"}`}
                        >
                          {sz.label}
                        </button>
                      ))}
                    </div>
                    <p className="font-mono text-[10px] text-[#141413]/55">
                      Drag directly on the preview canvas to move, or drag the purple ↻ handle to rotate.
                    </p>
                  </div>
                )}
              </div>
            </section>
          );
        })()}

        {/* 6. EXPERIENCE — Grouped by Company / Title with Spacious Editors & Live Preview */}
        {tab === "experience" && (() => {
          const inferGroup = (ex: any) => {
            if (ex.group) return ex.group;
            const hay = `${ex.id} ${ex.when} ${ex.label}`.toLowerCase();
            if (hay.includes("double")) return "The Double (thedouble.ai)";
            if (hay.includes("inthebox") || hay.includes("ordermind") || hay.includes("3d")) return "InTheBox (inthebox.co.in)";
            if (hay.includes("devlearn") || hay.includes("hackquest")) return "Community & Leadership";
            return "Education & Learning";
          };
          const groups = new Map<string, { ex: any; i: number }[]>();
          (store.experience || []).forEach((ex: any, i: number) => {
            const g = inferGroup(ex);
            groups.set(g, [...(groups.get(g) || []), { ex, i }]);
          });
          return (
            <section className="space-y-5">
              <button onClick={() => setStore({ ...store, experience: [...store.experience, { id: `exp-${Date.now()}`, group: "The Double (thedouble.ai)", when: "2027", label: "new role", note: "short note", color: "#dcfce7", border: "#16a34a", x: 1180, y: 2760, w: 280, h: 120, rotate: -2, seed: Math.floor(Math.random() * 900) + 100, detail: "Impact details..." }] })} className="px-4 py-2 bg-[#16a34a] text-white font-mono text-xs font-bold inline-flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> ADD EXPERIENCE
              </button>

              {Array.from(groups.entries()).map(([groupTitle, items]) => (
                <div key={groupTitle} className="space-y-3">
                  <div className="font-marker text-3xl text-[#16a34a] border-b-2 border-dashed border-[#16a34a]/40 pb-1">
                    {groupTitle} <span className="font-mono text-xs text-[#141413]/50">({items.length})</span>
                  </div>
                  <div className="space-y-4">
                    {items.map(({ ex, i }) => (
                      <div key={ex.id} className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-white border-2 border-[#141413] p-4">
                        <div className="lg:col-span-8 space-y-2.5 text-xs min-w-0">
                          <div className="flex flex-wrap justify-between gap-2 items-center">
                            <input
                              value={ex.group || groupTitle}
                              onChange={(e) => { const l = [...store.experience]; l[i] = { ...ex, group: e.target.value }; setStore({ ...store, experience: l }); }}
                              placeholder="Group title (e.g. The Double)"
                              className="px-2 py-1 border border-[#16a34a]/60 bg-[#f0fdf4] font-mono text-[10px] font-bold"
                            />
                            <button onClick={() => setStore({ ...store, experience: store.experience.filter((_: any, idx: number) => idx !== i) })} className="text-[#dc2626] font-mono text-[10px] underline">Delete</button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input value={ex.label} onChange={(e) => { const l = [...store.experience]; l[i] = { ...ex, label: e.target.value }; setStore({ ...store, experience: l }); }} placeholder="Card title" className="px-2.5 py-1.5 border border-[#141413] font-bold" />
                            <input value={ex.when} onChange={(e) => { const l = [...store.experience]; l[i] = { ...ex, when: e.target.value }; setStore({ ...store, experience: l }); }} placeholder="Dates / subtitle" className="px-2.5 py-1.5 border border-[#141413]/70 font-mono text-[11px]" />
                          </div>
                          <textarea rows={5} value={ex.detail} onChange={(e) => { const l = [...store.experience]; l[i] = { ...ex, detail: e.target.value }; setStore({ ...store, experience: l }); }} placeholder="Detailed impact bullets..." className="w-full px-3 py-2 border border-[#141413] resize-y leading-relaxed" />
                          <div className="flex gap-2">
                            <input value={ex.url || ex.postUrl || ""} onChange={(e) => { const l = [...store.experience]; l[i] = { ...ex, url: e.target.value, postUrl: e.target.value }; setStore({ ...store, experience: l }); }} placeholder="Website / LinkedIn / X URL" className="flex-1 min-w-0 px-2.5 py-1.5 border border-[#141413] font-mono text-[10px]" />
                            <UploadButton accept="image/*" label="+ Img" onUploaded={(url) => { const l = [...store.experience]; l[i] = { ...ex, images: [...(ex.images || []), url] }; setStore({ ...store, experience: l }); }} />
                          </div>
                        </div>

                        {/* Live Card Preview */}
                        <div className="lg:col-span-4 flex items-center justify-center p-3 bg-[#fcfcfa] border border-dashed border-[#141413]/25">
                          <div
                            className="w-full p-3.5 border-2 shadow-[4px_4px_0_rgba(20,20,19,0.16)] space-y-1.5 -rotate-1"
                            style={{ backgroundColor: ex.color || "#dcfce7", borderColor: ex.border || "#16a34a" }}
                          >
                            <div className="font-mono text-[9px] uppercase text-[#141413]/60">{ex.when}</div>
                            <div className="font-marker text-2xl leading-tight text-[#141413]">{ex.label}</div>
                            <div className="font-sans text-[10.5px] leading-snug text-[#141413]/80 whitespace-pre-line line-clamp-4">{ex.detail}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          );
        })()}

        {/* 7. SOCIALS — Auto-Load from URL via /api/unfurl */}
        {tab === "socials" && (
          <section className="space-y-4">
            <div className="bg-white border-2 border-[#2563eb] p-4 flex flex-col sm:flex-row gap-2">
              <div className="flex-1 flex items-center gap-2 border border-[#141413] px-3 bg-[#fcfcfa]">
                <Link2 className="w-4 h-4 text-[#2563eb] shrink-0" />
                <input
                  value={socialUrlInput}
                  onChange={(e) => setSocialUrlInput(e.target.value)}
                  placeholder="Paste Instagram Reel, X / Twitter, or LinkedIn URL..."
                  className="flex-1 py-2 text-xs font-mono bg-transparent focus:outline-none"
                />
              </div>
              <button
                onClick={unfurlAndAddSocial}
                disabled={unfurling}
                className="px-4 py-2 bg-[#2563eb] text-white font-mono text-xs font-bold hover:opacity-90 disabled:opacity-50"
              >
                {unfurling ? "FETCHING..." : "AUTO-LOAD & PIN"}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {store.socials.map((s: any, i: number) => (
                <div key={s.id} className="bg-white border-2 border-[#141413] p-4 space-y-2 text-xs">
                  <div className="flex justify-between font-mono text-[10px]">
                    <span className="font-bold text-[#2563eb]">{s.kind}</span>
                    <button onClick={() => setStore({ ...store, socials: store.socials.filter((_: any, idx: number) => idx !== i) })} className="text-[#dc2626]">Delete</button>
                  </div>
                  {s.image && <img src={s.image} alt="" className="w-full h-28 object-cover border border-[#141413]/20" />}
                  <div className="font-bold text-sm">{s.title}</div>
                  <div className="font-mono text-[10px] text-[#141413]/55 truncate">{s.url}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 7b. BOOKS & VINYL — Split-Screen Sub-Tabs */}
        {tab === "desk" && (() => {
          const books = store.bookshelf || [];
          const tracks = store.tracks || [];
          const moveItem = (arr: any[], idx: number, dir: -1 | 1) => {
            const target = idx + dir;
            if (target < 0 || target >= arr.length) return arr;
            const copy = [...arr];
            const [item] = copy.splice(idx, 1);
            copy.splice(target, 0, item);
            return copy;
          };
          const SPINE_COLORS = ["#1e3a8a", "#dc2626", "#16a34a", "#ea580c", "#18181b", "#fef08a", "#9333ea", "#0d9488"];
          return (
            <section className="space-y-4">
              {/* Sub-Tab Switcher */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setDeskSubTab("books")}
                  className={`px-4 py-2 border-2 font-mono text-xs font-bold ${
                    deskSubTab === "books" ? "bg-[#2563eb] text-white border-[#141413]" : "bg-white border-[#141413]/40"
                  }`}
                >
                  📚 Bookshelf ({books.length})
                </button>
                <button
                  onClick={() => setDeskSubTab("vinyl")}
                  className={`px-4 py-2 border-2 font-mono text-xs font-bold ${
                    deskSubTab === "vinyl" ? "bg-[#dc2626] text-white border-[#141413]" : "bg-white border-[#141413]/40"
                  }`}
                >
                  🎧 Vinyl Records ({tracks.length})
                </button>
              </div>

              {deskSubTab === "books" ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Live Dynamic-Width Bookshelf Preview */}
                  <div className="lg:col-span-5 bg-[#f7f6f0] border-2 border-[#141413] p-6 flex flex-col items-center justify-center min-h-[300px] overflow-x-auto h-fit lg:sticky lg:top-24">
                    <div className="w-full font-mono text-[9.5px] uppercase tracking-wider text-[#141413]/50 mb-4">
                      live shelf preview ({books.length} {books.length === 1 ? "spine" : "spines"})
                    </div>
                    <InteractiveBookshelf books={books} />
                  </div>

                  {/* Book Editor Cards */}
                  <div className="lg:col-span-7 bg-white border-2 border-[#141413] p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-marker text-2xl text-[#2563eb]">Manage Books &amp; Real Covers</span>
                      <span className="font-mono text-[9.5px] text-[#141413]/55">powered by Open Library &amp; Google Books</span>
                    </div>

                    {/* Auto-Fetch Book by Name */}
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const q = bookQuery.trim();
                        if (!q) return;
                        setBookFetching(true);
                        try {
                          const r = await fetch(`/api/book-lookup?q=${encodeURIComponent(q)}`);
                          const j = await r.json();
                          if (r.ok && j.ok && j.book) {
                            setStore((prev: any) => ({
                              ...prev,
                              bookshelf: [
                                ...(prev.bookshelf || []),
                                {
                                  id: `bk-${Date.now()}`,
                                  title: j.book.title,
                                  author: j.book.author,
                                  category: j.book.category,
                                  status: "Reading",
                                  takeaway: j.book.takeaway || "one-line takeaway...",
                                  coverUrl: j.book.coverUrl || "",
                                  color: "#1e3a8a",
                                  textColor: "#ffffff",
                                  height: 152,
                                  thickness: 36,
                                },
                              ],
                            }));
                            setBookQuery("");
                            flash(`Fetched "${j.book.title}" with real cover — click SAVE ALL CHANGES!`);
                          } else {
                            flash(`✗ ${j?.error || "Book not found."}`);
                          }
                        } catch {
                          flash("✗ Network error fetching book.");
                        } finally {
                          setBookFetching(false);
                        }
                      }}
                      className="flex flex-wrap gap-2 p-2.5 bg-[#eff6ff] border border-[#2563eb]/45"
                    >
                      <input
                        value={bookQuery}
                        onChange={(e) => setBookQuery(e.target.value)}
                        placeholder="Type a book name (e.g. Zero to One, Atomic Habits)..."
                        className="flex-1 min-w-[200px] px-2.5 py-1.5 border border-[#141413] bg-white font-mono text-xs"
                      />
                      <button
                        type="submit"
                        disabled={bookFetching}
                        className="px-3.5 py-1.5 bg-[#2563eb] text-white font-mono text-xs font-bold hover:opacity-90 disabled:opacity-50"
                      >
                        {bookFetching ? "Fetching..." : "Auto-Fetch & Add"}
                      </button>
                    </form>

                    {books.length === 0 ? (
                      <div className="p-8 border-2 border-dashed border-[#141413]/25 text-center font-marker text-2xl opacity-55">
                        Shelf is empty — click &ldquo;+ Add Book&rdquo; to place your first spine.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {books.map((bk: any, i: number) => (
                          <div key={bk.id} className="p-3.5 border-2 border-[#141413]/35 bg-[#fafafa] space-y-2 text-xs">
                            <div className="flex flex-wrap gap-2 items-center">
                              {bk.coverUrl ? (
                                <img src={bk.coverUrl} alt={bk.title} className="w-9 h-12 object-cover border border-[#141413] shrink-0" />
                              ) : (
                                <input
                                  type="color"
                                  value={bk.color || "#1e3a8a"}
                                  onChange={(e) => { const l = [...books]; l[i] = { ...bk, color: e.target.value }; setStore({ ...store, bookshelf: l }); }}
                                  className="w-7 h-7 border border-[#141413] cursor-pointer shrink-0"
                                />
                              )}
                              <input
                                value={bk.title}
                                onChange={(e) => { const l = [...books]; l[i] = { ...bk, title: e.target.value }; setStore({ ...store, bookshelf: l }); }}
                                placeholder="Title"
                                className="flex-1 min-w-[140px] px-2.5 py-1 border border-[#141413] font-bold bg-white"
                              />
                              <div className="flex items-center gap-1 shrink-0">
                                <button onClick={() => setStore({ ...store, bookshelf: moveItem(books, i, -1) })} className="px-1.5 py-1 border border-[#141413]/50 bg-white font-mono text-[10px]" title="Move left">←</button>
                                <button onClick={() => setStore({ ...store, bookshelf: moveItem(books, i, 1) })} className="px-1.5 py-1 border border-[#141413]/50 bg-white font-mono text-[10px]" title="Move right">→</button>
                                <button onClick={() => setStore({ ...store, bookshelf: books.filter((_: any, idx: number) => idx !== i) })} className="px-2 py-1 border border-[#dc2626] text-[#dc2626] font-mono text-[10px]">Del</button>
                              </div>
                            </div>
                            {!bk.coverUrl && (
                              <div className="flex flex-wrap gap-1.5">
                                {SPINE_COLORS.map((hex) => (
                                  <button
                                    key={hex}
                                    onClick={() => { const l = [...books]; l[i] = { ...bk, color: hex, textColor: hex === "#fef08a" ? "#141413" : "#ffffff" }; setStore({ ...store, bookshelf: l }); }}
                                    className={`w-5 h-5 rounded-sm border ${bk.color === hex ? "border-2 border-[#141413] scale-110" : "border-[#141413]/30"}`}
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </div>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                              <input value={bk.author} onChange={(e) => { const l = [...books]; l[i] = { ...bk, author: e.target.value }; setStore({ ...store, bookshelf: l }); }} placeholder="Author" className="px-2 py-1 border border-[#141413]/60 bg-white font-mono text-[10px]" />
                              <input value={bk.category} onChange={(e) => { const l = [...books]; l[i] = { ...bk, category: e.target.value }; setStore({ ...store, bookshelf: l }); }} placeholder="Category" className="px-2 py-1 border border-[#141413]/60 bg-white font-mono text-[10px]" />
                              <select value={bk.status || "Reading"} onChange={(e) => { const l = [...books]; l[i] = { ...bk, status: e.target.value }; setStore({ ...store, bookshelf: l }); }} className="px-2 py-1 border border-[#141413]/60 bg-white font-mono text-[10px]">
                                <option value="Reading">Reading</option>
                                <option value="Finished">Finished</option>
                                <option value="Queued">Queued</option>
                              </select>
                            </div>
                            <input value={bk.takeaway} onChange={(e) => { const l = [...books]; l[i] = { ...bk, takeaway: e.target.value }; setStore({ ...store, bookshelf: l }); }} placeholder="1-line handwritten takeaway" className="w-full px-2 py-1 border border-[#141413]/60 bg-white text-[11px]" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Live Turntable Preview (with real Test Play!) */}
                  <div className="lg:col-span-5 bg-[#f7f6f0] border-2 border-[#141413] p-6 flex flex-col items-center justify-center min-h-[320px] h-fit lg:sticky lg:top-24">
                    <div className="w-full font-mono text-[9.5px] uppercase tracking-wider text-[#141413]/50 mb-4">
                      live turntable preview — click play to test
                    </div>
                    <VintageTurntable tracks={tracks} />
                  </div>

                  {/* Vinyl Track Editor Cards */}
                  <div className="lg:col-span-7 bg-white border-2 border-[#141413] p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-marker text-2xl text-[#dc2626]">Manage Vinyl Queue</span>
                      <button
                        onClick={() =>
                          setStore({
                            ...store,
                            tracks: [
                              ...tracks,
                              {
                                id: `trk-${Date.now()}`,
                                title: "new vinyl track",
                                artist: "artist name",
                                durationSec: 30,
                                labelColor: "#16a34a",
                                audioUrl: "",
                                coverArt: "",
                              },
                            ],
                          })
                        }
                        className="px-3 py-1.5 bg-[#dc2626] text-white font-mono text-xs font-bold inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Track
                      </button>
                    </div>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const q = songQuery.trim();
                        if (!q) return;
                        setSongFetching(true);
                        try {
                          const r = await fetch(`/api/song-lookup?q=${encodeURIComponent(q)}`);
                          const j = await r.json();
                          if (r.ok && j.ok && j.track) {
                            setStore((prev: any) => ({
                              ...prev,
                              tracks: [
                                ...(prev.tracks || []),
                                {
                                  id: `trk-${Date.now()}`,
                                  title: j.track.title,
                                  artist: j.track.artist,
                                  durationSec: j.track.durationSec || 30,
                                  labelColor: "#dc2626",
                                  audioUrl: j.track.audioUrl || "",
                                  coverArt: j.track.coverArt || "",
                                },
                              ],
                            }));
                            setSongQuery("");
                            flash(`Fetched "${j.track.title}" with real album art — click SAVE ALL CHANGES!`);
                          } else {
                            flash(`✗ ${j?.error || "Song not found."}`);
                          }
                        } catch {
                          flash("✗ Network error fetching song.");
                        } finally {
                          setSongFetching(false);
                        }
                      }}
                      className="flex flex-wrap gap-2 p-2.5 bg-[#fef2f2] border border-[#dc2626]/40"
                    >
                      <input
                        value={songQuery}
                        onChange={(e) => setSongQuery(e.target.value)}
                        placeholder="Type a song name + artist (e.g. Nanchaku Seedhe Maut)..."
                        className="flex-1 min-w-[200px] px-2.5 py-1.5 border border-[#141413] bg-white font-mono text-xs"
                      />
                      <button
                        type="submit"
                        disabled={songFetching}
                        className="px-3.5 py-1.5 bg-[#dc2626] text-white font-mono text-xs font-bold hover:opacity-90 disabled:opacity-50"
                      >
                        {songFetching ? "Fetching..." : "Auto-Fetch & Add"}
                      </button>
                    </form>
                    <div className="space-y-3">
                      {tracks.map((t: any, i: number) => (
                        <div key={t.id} className="p-3.5 border-2 border-[#141413]/35 bg-[#fafafa] space-y-2 text-xs">
                          <div className="flex flex-wrap gap-2 items-center">
                            <input type="color" value={t.labelColor || "#dc2626"} onChange={(e) => { const l = [...tracks]; l[i] = { ...t, labelColor: e.target.value }; setStore({ ...store, tracks: l }); }} className="w-7 h-7 border border-[#141413] cursor-pointer shrink-0" />
                            <input value={t.title} onChange={(e) => { const l = [...tracks]; l[i] = { ...t, title: e.target.value }; setStore({ ...store, tracks: l }); }} placeholder="Track title" className="flex-1 min-w-[140px] px-2.5 py-1 border border-[#141413] font-bold bg-white" />
                            <div className="flex items-center gap-1 shrink-0">
                              <button onClick={() => setStore({ ...store, tracks: moveItem(tracks, i, -1) })} className="px-1.5 py-1 border border-[#141413]/50 bg-white font-mono text-[10px]" title="Move up">↑</button>
                              <button onClick={() => setStore({ ...store, tracks: moveItem(tracks, i, 1) })} className="px-1.5 py-1 border border-[#141413]/50 bg-white font-mono text-[10px]" title="Move down">↓</button>
                              <button onClick={() => setStore({ ...store, tracks: tracks.filter((_: any, idx: number) => idx !== i) })} className="px-2 py-1 border border-[#dc2626] text-[#dc2626] font-mono text-[10px]">Del</button>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <input value={t.artist} onChange={(e) => { const l = [...tracks]; l[i] = { ...t, artist: e.target.value }; setStore({ ...store, tracks: l }); }} placeholder="Artist" className="px-2 py-1 border border-[#141413]/60 bg-white font-mono text-[10px]" />
                            <input type="number" value={t.durationSec} onChange={(e) => { const l = [...tracks]; l[i] = { ...t, durationSec: Number(e.target.value) }; setStore({ ...store, tracks: l }); }} placeholder="Duration (sec)" className="px-2 py-1 border border-[#141413]/60 bg-white font-mono text-[10px]" />
                          </div>
                          <div className="flex gap-1.5">
                            <input value={t.audioUrl || ""} onChange={(e) => { const l = [...tracks]; l[i] = { ...t, audioUrl: e.target.value }; setStore({ ...store, tracks: l }); }} placeholder="Audio URL (MP3 / preview)" className="flex-1 min-w-0 px-2 py-1 border border-[#141413]/60 bg-white font-mono text-[10px]" />
                            <UploadButton accept="audio/*" label="MP3" onUploaded={(url) => { const l = [...tracks]; l[i] = { ...t, audioUrl: url }; setStore({ ...store, tracks: l }); }} />
                          </div>
                          <div className="flex gap-1.5">
                            <input value={t.coverArt || ""} onChange={(e) => { const l = [...tracks]; l[i] = { ...t, coverArt: e.target.value }; setStore({ ...store, tracks: l }); }} placeholder="Album art URL (optional)" className="flex-1 min-w-0 px-2 py-1 border border-[#141413]/60 bg-white font-mono text-[10px]" />
                            <UploadButton accept="image/*" label="Art" onUploaded={(url) => { const l = [...tracks]; l[i] = { ...t, coverArt: url }; setStore({ ...store, tracks: l }); }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </section>
          );
        })()}

        {/* 8. WIDGETS — Visual Placement Picker + Interactive Mini-Map */}
        {tab === "widgets" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 bg-white border-2 border-[#141413] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-marker text-2xl inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#dc2626]" /> Click Mini-Map to place widget
                </span>
                <div className="flex gap-1">
                  {(["sticky", "text", "image", "link"] as const).map((type) => (
                    <button
                      key={type}
                      onClick={() => {
                        const next = [
                          ...store.widgets,
                          {
                            id: `w-${Date.now()}`, type, content: type === "text" ? "handwritten note..." : "new sticky!",
                            color: type === "sticky" ? "#fef08a" : "#ffffff", url: "",
                            x: 3250, y: 2650, w: 220, h: 120, rotate: -2,
                          },
                        ];
                        setStore({ ...store, widgets: next });
                        setWidgetIdx(next.length - 1);
                      }}
                      className="px-2.5 py-1 border border-[#141413] font-mono text-[10px] uppercase font-bold hover:bg-[#fde047]"
                    >
                      + {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive 6400×4800 Mini-Map */}
              <div
                onClick={(e) => {
                  if (!activeWidget) return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = Math.round(((e.clientX - rect.left) / rect.width) * 6400);
                  const y = Math.round(((e.clientY - rect.top) / rect.height) * 4800);
                  const l = [...store.widgets];
                  l[widgetIdx] = { ...activeWidget, x, y };
                  setStore({ ...store, widgets: l });
                }}
                className="relative w-full aspect-[4/3] excalidraw-board border-2 border-[#141413] cursor-crosshair overflow-hidden"
              >
                {Object.entries(ZONE_COORDS).map(([key, z]) => (
                  <div
                    key={key}
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center"
                    style={{ left: `${(z.x / 6400) * 100}%`, top: `${(z.y / 4800) * 100}%` }}
                  >
                    <span className="w-3 h-3 rounded-full border border-[#141413]" style={{ backgroundColor: z.color }} />
                    <span className="font-mono text-[9px] font-bold bg-white/85 px-1 mt-0.5">{z.label}</span>
                  </div>
                ))}
                {store.widgets.map((w: any, i: number) => (
                  <div
                    key={w.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 border border-[#141413] font-mono text-[8px] font-bold pointer-events-none"
                    style={{
                      left: `${(w.x / 6400) * 100}%`,
                      top: `${(w.y / 4800) * 100}%`,
                      backgroundColor: i === widgetIdx ? "#fde047" : "#ffffff",
                    }}
                  >
                    {w.type}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(ZONE_COORDS).map(([k, z]) => (
                  <button
                    key={k}
                    disabled={!activeWidget}
                    onClick={() => {
                      if (!activeWidget) return;
                      const l = [...store.widgets];
                      l[widgetIdx] = { ...activeWidget, x: z.x + 120, y: z.y + 80 };
                      setStore({ ...store, widgets: l });
                    }}
                    className="px-2 py-1 border border-[#141413]/40 hover:border-[#141413] font-mono text-[10px] disabled:opacity-35"
                  >
                    Drop near {z.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border-2 border-[#141413] p-5 space-y-3 h-fit">
              <div className="font-marker text-2xl flex items-center gap-1.5"><Layers className="w-4 h-4" /> Widget Editor</div>
              {activeWidget ? (
                <>
                  <input value={activeWidget.content} onChange={(e) => { const l = [...store.widgets]; l[widgetIdx] = { ...activeWidget, content: e.target.value }; setStore({ ...store, widgets: l }); }} className="w-full px-3 py-2 border border-[#141413] text-xs" />
                  {activeWidget.type === "image" && (
                    <div className="flex gap-2">
                      <input value={activeWidget.imageSrc || ""} onChange={(e) => { const l = [...store.widgets]; l[widgetIdx] = { ...activeWidget, imageSrc: e.target.value }; setStore({ ...store, widgets: l }); }} className="flex-1 px-2 py-1 border border-[#141413] font-mono text-xs" />
                      <UploadButton accept="image/*" label="Upload" onUploaded={(url) => { const l = [...store.widgets]; l[widgetIdx] = { ...activeWidget, imageSrc: url }; setStore({ ...store, widgets: l }); }} />
                    </div>
                  )}
                  <div className="font-mono text-[10px] text-[#141413]/60">Position: ({activeWidget.x}, {activeWidget.y})</div>
                  <button onClick={() => { setStore({ ...store, widgets: store.widgets.filter((_: any, i: number) => i !== widgetIdx) }); setWidgetIdx(0); }} className="text-[#dc2626] font-mono text-[10px] underline">
                    Delete Widget
                  </button>
                </>
              ) : (
                <p className="font-mono text-xs text-[#141413]/50">Click + sticky / + text / + image / + link to add one.</p>
              )}
            </div>
          </section>
        )}

        {/* 9. INBOX + GUEST STICKY NOTES */}
        {tab === "inbox" && (
          <section className="space-y-6">
            <div className="space-y-3">
              <div className="font-marker text-2xl">Direct Messages &amp; Coffee Dates</div>
              {(store.messages || []).length === 0 ? (
                <div className="bg-white border-2 border-dashed border-[#141413]/35 p-10 text-center font-mono text-xs text-[#141413]/55">
                  <Mail className="w-5 h-5 mx-auto mb-2 opacity-40" /> No messages yet.
                </div>
              ) : (
                store.messages.map((m: any) => (
                  <div key={m.id} className={`bg-white border-2 border-[#141413] p-5 flex justify-between gap-4 ${m.read ? "opacity-70" : "shadow-[4px_4px_0_#141413]"}`}>
                    <div className="space-y-1">
                      <div className="font-mono text-xs flex flex-wrap items-center gap-2">
                        {m.tag && (
                          <span className={`px-1.5 py-0.5 text-[9px] font-bold border ${m.tag === "COFFEE DATE" ? "bg-[#fef08a] border-[#78350f] text-[#78350f]" : "bg-[#f4f4f0] border-[#141413]"}`}>
                            {m.tag}
                          </span>
                        )}
                        <span className="font-bold">{m.name}</span>
                        <span className="text-[#2563eb]">{m.contact}</span>
                        {m.vibe && <span className="text-[10px] opacity-65">({m.vibe})</span>}
                      </div>
                      <p className="text-sm mt-1 whitespace-pre-wrap">{m.message}</p>
                    </div>
                    <div className="flex flex-col gap-1.5 shrink-0">
                      {m.tag === "SONG REC" && (
                        <button
                          onClick={() => {
                            const clean = String(m.message || "").replace(/^🎵\s*/, "");
                            const [titlePart, artistPart] = clean.split(/\s+—\s+/);
                            const nextTracks = [
                              ...(store.tracks || []),
                              {
                                id: `trk-${Date.now()}`,
                                title: (titlePart || clean).trim(),
                                artist: (artistPart || m.name || "Suggested").trim(),
                                durationSec: 30,
                                labelColor: "#fde047",
                              },
                            ];
                            setStore({ ...store, tracks: nextTracks });
                            flash("Added track to Vinyl queue — click Save!");
                          }}
                          className="px-2.5 py-1 border border-[#141413] bg-[#dcfce7] font-mono text-[10px] font-bold text-center hover:bg-[#bbf7d0]"
                        >
                          Add to Vinyl →
                        </button>
                      )}
                      {String(m.contact || "").includes("@") && (
                        <a
                          href={`mailto:${m.contact}?subject=${encodeURIComponent(`Re: ${m.tag || "Note on kavi.live"}`)}`}
                          className="px-2.5 py-1 border border-[#141413] bg-[#fef9c3] font-mono text-[10px] font-bold text-center hover:bg-[#fde047]"
                        >
                          Reply via Email ↗
                        </a>
                      )}
                      <button onClick={async () => { const r = await fetch("/api/admin/data", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "message_read", id: m.id, read: !m.read }) }); if (r.ok) setStore((await r.json()).store); }} className="px-2.5 py-1 border border-[#141413] font-mono text-[10px] inline-flex items-center gap-1"><Check className="w-3 h-3" /> {m.read ? "Unread" : "Read"}</button>
                      <button onClick={async () => { const r = await fetch(`/api/admin/data?type=message&id=${m.id}`, { method: "DELETE" }); if (r.ok) setStore((await r.json()).store); }} className="px-2.5 py-1 border border-[#141413] font-mono text-[10px] text-[#dc2626]">Delete</button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-3 pt-4 border-t-2 border-dashed border-[#141413]/25">
              <div className="font-marker text-2xl text-[#ea580c]">Public Guest Sticky Wall ({(store.guestNotes || []).length})</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {(store.guestNotes || []).map((gn: any) => (
                  <div key={gn.id} className="p-4 border-2 border-[#141413] space-y-2" style={{ backgroundColor: gn.color || "#fef08a" }}>
                    <div className="flex justify-between font-mono text-[9px]">
                      <span className="font-bold text-[#dc2626]">{gn.stamp}</span>
                      <button
                        onClick={async () => {
                          const r = await fetch(`/api/guest-notes?id=${gn.id}`, { method: "DELETE" });
                          if (r.ok) {
                            const j = await r.json();
                            setStore({ ...store, guestNotes: j.guestNotes });
                          }
                        }}
                        className="underline text-[#dc2626]"
                      >
                        Remove
                      </button>
                    </div>
                    {gn.stickerId && (
                      <div className="flex items-center gap-2">
                        <StickerSvg id={gn.stickerId} size={32} />
                        <span className="font-mono text-[9px] opacity-55">sticker: {gn.stickerId}</span>
                      </div>
                    )}
                    {gn.text && <p className="font-marker text-xl leading-snug">{gn.text}</p>}
                    <div className="font-mono text-[10px] opacity-60">— {gn.author}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── ARMORY CRUD TAB ── */}
        {tab === "armory" && (
          <section className="bg-white border-2 border-[#141413] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="font-marker text-3xl">The Armory · Weapons CRUD</div>
              <button
                onClick={() =>
                  setStore({
                    ...store,
                    armory: [
                      ...(store.armory || []),
                      {
                        id: `w-${Date.now()}`,
                        name: "New Tool",
                        codename: "Gadget",
                        weaponClass: "BACKEND",
                        learnedAt: "First-Principles",
                        usedIn: [],
                        accent: "#2563eb",
                      },
                    ],
                  })
                }
                className="px-3 py-1.5 bg-[#fef9c3] border-2 border-[#141413] font-mono text-xs font-bold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Weapon
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(store.armory || []).map((w: any, i: number) => (
                <div key={w.id} className="p-3.5 border-2 border-[#141413]/40 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input value={w.name} onChange={(e) => { const n = [...store.armory]; n[i] = { ...w, name: e.target.value }; setStore({ ...store, armory: n }); }} placeholder="Tech Name" className="px-2 py-1 border border-[#141413] font-mono text-xs font-bold" />
                    <input value={w.codename} onChange={(e) => { const n = [...store.armory]; n[i] = { ...w, codename: e.target.value }; setStore({ ...store, armory: n }); }} placeholder="Codename" className="px-2 py-1 border border-[#141413] font-mono text-xs" />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={w.weaponClass} onChange={(e) => { const n = [...store.armory]; n[i] = { ...w, weaponClass: e.target.value }; setStore({ ...store, armory: n }); }} placeholder="Class" className="px-2 py-1 border border-[#141413]/60 font-mono text-[11px]" />
                    <input value={w.learnedAt} onChange={(e) => { const n = [...store.armory]; n[i] = { ...w, learnedAt: e.target.value }; setStore({ ...store, armory: n }); }} placeholder="Learned at" className="px-2 py-1 border border-[#141413]/60 font-mono text-[11px]" />
                  </div>
                  <div className="flex items-center gap-2">
                    <input value={(w.usedIn || []).join(", ")} onChange={(e) => { const n = [...store.armory]; n[i] = { ...w, usedIn: e.target.value.split(",").map((s: string) => s.trim()).filter(Boolean) }; setStore({ ...store, armory: n }); }} placeholder="Used in (comma separated)" className="flex-1 px-2 py-1 border border-[#141413]/60 font-mono text-[11px]" />
                    <button onClick={() => setStore({ ...store, armory: store.armory.filter((_: any, j: number) => j !== i) })} className="px-2 py-1 border border-[#dc2626] text-[#dc2626] font-mono text-[10px]">Del</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── BOARD & POLLS TAB ── */}
        {tab === "polls" && (
          <section className="space-y-4">
            <div className="bg-white border-2 border-[#141413] p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="font-mono text-[10px] uppercase text-[#141413]/55">Guest Wall Pin Limit (per visitor)</label>
                <input type="number" min={1} max={10} value={store.siteSettings?.pinLimit ?? 2} onChange={(e) => setStore({ ...store, siteSettings: { ...(store.siteSettings || {}), pinLimit: Number(e.target.value) || 2 } })} className="w-full px-3 py-1.5 border border-[#141413] font-mono text-xs mt-1" />
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase text-[#141413]/55">Blocked Moderation Words (comma separated)</label>
                <input value={(store.siteSettings?.blockedWords || []).join(", ")} onChange={(e) => setStore({ ...store, siteSettings: { ...(store.siteSettings || {}), blockedWords: e.target.value.split(",").map((s: string) => s.trim()).filter(Boolean) } })} className="w-full px-3 py-1.5 border border-[#141413] font-mono text-xs mt-1" />
              </div>
            </div>

            <div className="bg-white border-2 border-[#141413] p-5 space-y-3">
              <div className="font-marker text-2xl text-[#dc2626]">
                Guest Wall Approval Queue ({(store.guestNotes || []).filter((n: any) => n.approved === false).length} pending)
              </div>
              {(store.guestNotes || []).length === 0 ? (
                <div className="font-mono text-xs opacity-50">No visitor sticky notes yet.</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(store.guestNotes || []).map((gn: any) => (
                    <div key={gn.id} className="p-3 border-2 border-[#141413] space-y-2" style={{ backgroundColor: gn.color || "#fef08a" }}>
                      <div className="flex items-center justify-between font-mono text-[9px]">
                        <span className={gn.approved === false ? "px-1.5 py-0.5 bg-[#141413] text-[#fde047] font-bold" : "px-1.5 py-0.5 bg-[#16a34a] text-white font-bold"}>
                          {gn.approved === false ? "PENDING" : "LIVE"}
                        </span>
                        <span className="opacity-65">— {gn.author}</span>
                      </div>
                      <p className="font-marker text-xl leading-snug text-[#141413]">{gn.text || `sticker: ${gn.stickerId}`}</p>
                      <div className="flex gap-2">
                        {gn.approved === false && (
                          <button
                            onClick={async () => {
                              const r = await fetch("/api/guest-notes", {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ id: gn.id, approved: true }),
                              });
                              if (r.ok) {
                                const j = await r.json();
                                setStore({ ...store, guestNotes: j.guestNotes });
                                flash("Approved note — now visible to everyone!");
                              }
                            }}
                            className="flex-1 py-1 bg-[#16a34a] text-white font-mono text-[10px] font-bold"
                          >
                            Approve ✓
                          </button>
                        )}
                        <button
                          onClick={async () => {
                            const r = await fetch(`/api/guest-notes?id=${gn.id}`, { method: "DELETE" });
                            if (r.ok) {
                              const j = await r.json();
                              setStore({ ...store, guestNotes: j.guestNotes });
                              flash("Removed guest note.");
                            }
                          }}
                          className="px-2.5 py-1 bg-white border border-[#dc2626] text-[#dc2626] font-mono text-[10px] font-bold"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(store.polls || []).map((poll: any, pi: number) => (
                <div key={poll.id} className="bg-white border-2 border-[#141413] p-4 space-y-2.5">
                  <input value={poll.question} onChange={(e) => { const n = [...store.polls]; n[pi] = { ...poll, question: e.target.value }; setStore({ ...store, polls: n }); }} className="w-full px-2 py-1 border border-[#141413] font-marker text-2xl" />
                  <div className="space-y-1.5">
                    {(poll.options || []).map((opt: any, oi: number) => (
                      <div key={opt.id} className="flex items-center gap-2">
                        <input value={opt.label} onChange={(e) => { const n = [...store.polls]; const opts = [...poll.options]; opts[oi] = { ...opt, label: e.target.value }; n[pi] = { ...poll, options: opts }; setStore({ ...store, polls: n }); }} className="flex-1 px-2 py-1 border border-[#141413]/50 font-mono text-[11px]" />
                        <span className="font-mono text-[10px] px-1.5 py-0.5 bg-[#fef9c3] border border-[#141413]/40">{opt.votes || 0}</span>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => { const n = [...store.polls]; n[pi] = { ...poll, voters: {}, options: poll.options.map((o: any) => ({ ...o, votes: 0 })) }; setStore({ ...store, polls: n }); flash("Poll tallies reset — click Save!"); }} className="w-full py-1 border border-[#dc2626] text-[#dc2626] font-mono text-[10px] font-bold hover:bg-[#fef2f2]">
                    Reset Tallies
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── SETTINGS & BYTE TAB ── */}
        {tab === "settings" && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white border-2 border-[#141413] p-5 space-y-3">
              <div className="font-marker text-2xl">Coffee Date &amp; GitHub Tally</div>
              <div className="space-y-0.5">
                <label className="font-mono text-[10px] uppercase text-[#141413]/55">Cal.com / Calendly URL (optional — leave blank for direct receipt DM)</label>
                <input value={store.siteSettings?.calUrl || ""} onChange={(e) => setStore({ ...store, siteSettings: { ...(store.siteSettings || {}), calUrl: e.target.value } })} placeholder="Cal.com / Calendly URL (optional)" className="w-full px-3 py-1.5 border border-[#141413] font-mono text-xs" />
              </div>
              <div className="space-y-0.5">
                <label className="font-mono text-[10px] uppercase text-[#141413]/55">Coffee Venue Label</label>
                <input value={store.siteSettings?.coffeeVenue || ""} onChange={(e) => setStore({ ...store, siteSettings: { ...(store.siteSettings || {}), coffeeVenue: e.target.value } })} placeholder="e.g. Chandigarh IRL / 15-min GMeet" className="w-full px-3 py-1.5 border border-[#141413] font-mono text-xs" />
              </div>
              <div className="space-y-0.5">
                <label className="font-mono text-[10px] uppercase text-[#141413]/55">Time Slots (comma separated)</label>
                <input value={(store.siteSettings?.timeSlots || []).join(", ")} onChange={(e) => setStore({ ...store, siteSettings: { ...(store.siteSettings || {}), timeSlots: e.target.value.split(",").map((s: string) => s.trim()).filter(Boolean) } })} placeholder="Weekday Eve IST, Weekend Morning, Flexible" className="w-full px-3 py-1.5 border border-[#141413] font-mono text-xs" />
              </div>
              <hr className="border-dashed border-[#141413]/25" />
              <div className="space-y-0.5">
                <label className="font-mono text-[10px] uppercase text-[#141413]/55">GitHub Username</label>
                <input value={store.siteSettings?.githubUsername || ""} onChange={(e) => setStore({ ...store, siteSettings: { ...(store.siteSettings || {}), githubUsername: e.target.value } })} placeholder="CoderKavyaG" className="w-full px-3 py-1.5 border border-[#141413] font-mono text-xs" />
              </div>
              <div className="space-y-0.5">
                <label className="font-mono text-[10px] uppercase text-[#141413]/55">Peak-Week Annotation</label>
                <input value={store.siteSettings?.githubPeakLabel || ""} onChange={(e) => setStore({ ...store, siteSettings: { ...(store.siteSettings || {}), githubPeakLabel: e.target.value } })} placeholder="↑ didn't sleep this week" className="w-full px-3 py-1.5 border border-[#141413] font-mono text-xs" />
              </div>
              <div className="space-y-0.5">
                <label className="font-mono text-[10px] uppercase text-[#141413]/55">Blank-Day Tooltip</label>
                <input value={store.siteSettings?.githubBlankTooltip || ""} onChange={(e) => setStore({ ...store, siteSettings: { ...(store.siteSettings || {}), githubBlankTooltip: e.target.value } })} placeholder="0 public commits — brainstorming" className="w-full px-3 py-1.5 border border-[#141413] font-mono text-xs" />
              </div>
            </div>
          </section>
        )}

        {/* ── GRAVEYARD CMS (Split-Screen Live Preview: Resting Marker + Hover-Up Journey Card) ── */}
        {tab === "graveyard" && (() => {
          const list = store.graveyard || [];
          const active = list[graveIdx] || null;
          const patch = (updates: Record<string, any>) => {
            const next = [...list];
            next[graveIdx] = { ...active, ...updates };
            setStore({ ...store, graveyard: next });
          };
          const patchJourney = (field: string, value: string) => {
            patch({ journey: { ...(active.journey || {}), [field]: value } });
          };
          return (
            <section className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {list.map((g: any, i: number) => (
                  <button
                    key={g.id}
                    onClick={() => setGraveIdx(i)}
                    className={`px-3 py-1.5 border-2 font-mono text-xs inline-flex items-center gap-1.5 ${
                      graveIdx === i
                        ? "bg-[#1e293b] text-white border-[#141413] font-bold"
                        : g.isDraft
                          ? "bg-[#f8fafc] text-[#64748b] border-dashed border-[#64748b]/60"
                          : "bg-white border-[#141413]/40"
                    }`}
                  >
                    <span>{g.isDraft ? "📝" : "✦"}</span>
                    <span>{g.name || g.title}</span>
                    {g.isDraft && <span className="text-[9px] opacity-70">(draft)</span>}
                  </button>
                ))}
                <button
                  onClick={() => {
                    const next = [
                      ...list,
                      {
                        id: `rip-${Date.now()}`,
                        name: "New Archived Build",
                        lifespan: "2025",
                        status: "EXPERIMENT",
                        icon: "spark",
                        journey: {
                          spark: "Why I started it...",
                          peak: "What worked best...",
                          failure: "Why it stopped...",
                          lesson: "What I carried forward...",
                        },
                        fullStory: "Full post-mortem story...",
                        repoUrl: "",
                        successorProjectId: "",
                        successorLabel: "",
                        respects: 0,
                        isDraft: true,
                        x: 4580 + (list.length % 3) * 390,
                        y: 3740 + Math.floor(list.length / 3) * 300,
                        rotate: -1.5,
                        seed: Math.floor(Math.random() * 900) + 100,
                      },
                    ];
                    setStore({ ...store, graveyard: next });
                    setGraveIdx(next.length - 1);
                  }}
                  className="px-3 py-1.5 bg-[#fef9c3] border-2 border-[#141413] font-mono text-xs font-bold inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Marker
                </button>
              </div>

              {active && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                  {/* Live Split-Screen Preview (Resting Monument + Hover-Raised Journey Card) */}
                  <div className="xl:col-span-5 bg-[#f4f2ec] border-2 border-[#141413] p-5 flex flex-col items-center gap-5">
                    <div className="w-full flex items-center justify-between font-mono text-[10px] text-[#475569] uppercase tracking-wider">
                      <span>live preview</span>
                      <span className={active.isDraft ? "text-[#b45309] font-bold" : "text-[#16a34a] font-bold"}>
                        {active.isDraft ? "DRAFT (hidden on board)" : "PUBLISHED"}
                      </span>
                    </div>
                    <GraveyardMarkerPreview item={active} />
                    <GraveyardJourneyCard item={active} className="w-full" />
                  </div>

                  {/* Editor */}
                  <div className="xl:col-span-7 bg-white border-2 border-[#141413] p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-dashed border-[#141413]/20">
                      <span className="font-marker text-2xl leading-none">Memorial Marker Studio</span>
                      <label className="inline-flex items-center gap-2 font-mono text-xs cursor-pointer px-2.5 py-1 border border-[#141413] bg-[#fef9c3]">
                        <input
                          type="checkbox"
                          checked={!active.isDraft}
                          onChange={(e) => patch({ isDraft: !e.target.checked })}
                        />
                        {active.isDraft ? "Hidden Draft — check to Publish" : "Published on Public Board"}
                      </label>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        value={active.name || ""}
                        onChange={(e) => patch({ name: e.target.value })}
                        placeholder="Project name"
                        className="sm:col-span-2 px-3 py-2 border border-[#141413] font-marker text-2xl"
                      />
                      <select
                        value={active.status}
                        onChange={(e) => patch({ status: e.target.value })}
                        className="px-3 py-2 border border-[#141413] font-mono text-xs"
                      >
                        <option value="SUNSET">SUNSET</option>
                        <option value="PIVOTED">PIVOTED → v2</option>
                        <option value="FAILED">FAILED</option>
                        <option value="PAUSED">PAUSED</option>
                        <option value="EXPERIMENT">EXPERIMENT</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <input
                        value={active.lifespan || ""}
                        onChange={(e) => patch({ lifespan: e.target.value })}
                        placeholder="Lifespan (e.g. 2024–2025)"
                        className="px-3 py-2 border border-[#141413] font-mono text-xs"
                      />
                      <select
                        value={active.icon || "spark"}
                        onChange={(e) => patch({ icon: e.target.value })}
                        className="px-3 py-2 border border-[#141413] font-mono text-xs"
                      >
                        <option value="spark">Icon: Spark</option>
                        <option value="terminal">Icon: Terminal</option>
                        <option value="news">Icon: News</option>
                        <option value="community">Icon: Community</option>
                        <option value="chat">Icon: Chat</option>
                        <option value="calendar">Icon: Calendar</option>
                        <option value="link">Icon: Link</option>
                        <option value="flame">Icon: Flame</option>
                        <option value="grid">Icon: Grid</option>
                      </select>
                      <input
                        value={active.repoUrl || ""}
                        onChange={(e) => patch({ repoUrl: e.target.value })}
                        placeholder="Repo / archive URL"
                        className="px-3 py-2 border border-[#141413] font-mono text-xs"
                      />
                    </div>

                    <div className="space-y-2.5 pt-1">
                      <div className="font-mono text-[10px] font-bold uppercase text-[#475569]">
                        4-Step Hover-Up Journey Thread
                      </div>
                      <textarea
                        rows={2}
                        value={active.journey?.spark || ""}
                        onChange={(e) => patchJourney("spark", e.target.value)}
                        placeholder="● STARTED — why I built it / the spark"
                        className="w-full px-3 py-2 border border-[#141413]/70 font-mono text-xs resize-y"
                      />
                      <textarea
                        rows={3}
                        value={active.journey?.peak || ""}
                        onChange={(e) => patchJourney("peak", e.target.value)}
                        placeholder="● PEAK / WHAT WORKED — best metric or moment"
                        className="w-full px-3 py-2 border border-[#16a34a] font-mono text-xs resize-y"
                      />
                      <textarea
                        rows={3}
                        value={active.journey?.failure || ""}
                        onChange={(e) => patchJourney("failure", e.target.value)}
                        placeholder="✕ WHY IT DIED / STOPPED — honest cause"
                        className="w-full px-3 py-2 border border-[#c24134] bg-[#fef2f2] font-mono text-xs resize-y"
                      />
                      <textarea
                        rows={3}
                        value={active.journey?.lesson || ""}
                        onChange={(e) => patchJourney("lesson", e.target.value)}
                        placeholder="✦ WHAT I CARRIED FORWARD — real lesson"
                        className="w-full px-3 py-2 border border-[#d97706] bg-[#fefce8] font-mono text-xs resize-y"
                      />
                    </div>

                    <textarea
                      rows={3}
                      value={active.fullStory || ""}
                      onChange={(e) => patch({ fullStory: e.target.value })}
                      placeholder="Full post-mortem story (shown in modal when clicked)"
                      className="w-full px-3 py-2 border border-[#141413] font-mono text-xs"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        value={active.successorProjectId || ""}
                        onChange={(e) => patch({ successorProjectId: e.target.value })}
                        placeholder="Successor project id (e.g. dakhbar)"
                        className="px-3 py-2 border border-[#141413]/60 font-mono text-xs"
                      />
                      <input
                        value={active.successorLabel || ""}
                        onChange={(e) => patch({ successorLabel: e.target.value })}
                        placeholder="Successor label (e.g. Dakhbar v2)"
                        className="px-3 py-2 border border-[#141413]/60 font-mono text-xs"
                      />
                    </div>

                    <div className="flex justify-end pt-1">
                      <button
                        onClick={() => {
                          const next = list.filter((_: any, i: number) => i !== graveIdx);
                          setStore({ ...store, graveyard: next });
                          setGraveIdx(Math.max(0, graveIdx - 1));
                        }}
                        className="px-3 py-1.5 border border-[#dc2626] text-[#dc2626] font-mono text-xs inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove Marker
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </section>
          );
        })()}

        {/* SPONSORS & SUPPORT CORNER (MANUAL EDITOR) */}
        {tab === "sponsors" && (() => {
          const sponsors = Array.isArray(store.sponsors) ? store.sponsors : [];
          const ss = store.siteSettings || {};
          const supportMenu =
            Array.isArray(ss.supportMenu) && ss.supportMenu.length > 0
              ? ss.supportMenu
              : [
                  {
                    id: "sup-coffee",
                    title: "a coffee",
                    priceLabel: "₹200",
                    note: "late-night build & debugging fuel",
                    icon: "/media/support/coffee.png",
                    url: "",
                  },
                  {
                    id: "sup-bluetick",
                    title: "x blue tick",
                    priceLabel: "~₹759/mo",
                    note: "help keep @goelsahhab verified",
                    icon: "/media/support/blue-tick.png",
                    url: "",
                  },
                  {
                    id: "sup-back",
                    title: "back a build",
                    priceLabel: "₹2,500+",
                    note: "get your name, link & note pinned right here",
                    icon: "/media/support/star-pin.png",
                    url: "",
                  },
                ];
          const patchSettings = (patch: Record<string, any>) =>
            setStore({ ...store, siteSettings: { ...ss, ...patch } });
          const updateMenu = (idx: number, patch: Record<string, any>) => {
            const next = supportMenu.map((m: any, i: number) =>
              i === idx ? { ...m, ...patch } : m
            );
            patchSettings({ supportMenu: next });
          };
          const updateSponsor = (id: string, patch: Record<string, any>) =>
            setStore({
              ...store,
              sponsors: sponsors.map((sp: any) => (sp.id === id ? { ...sp, ...patch } : sp)),
            });
          const removeSponsor = (id: string) =>
            setStore({
              ...store,
              sponsors: sponsors.filter((sp: any) => sp.id !== id),
            });
          const moveSponsor = (idx: number, dir: -1 | 1) => {
            const target = idx + dir;
            if (target < 0 || target >= sponsors.length) return;
            const next = [...sponsors];
            [next[idx], next[target]] = [next[target], next[idx]];
            setStore({ ...store, sponsors: next });
          };
          const addSponsor = () => {
            setStore({
              ...store,
              sponsors: [
                ...sponsors,
                {
                  id: `sp-${Date.now().toString(36)}`,
                  name: "",
                  url: "",
                  note: "",
                  logoUrl: "",
                  active: true,
                  createdAt: new Date().toISOString(),
                },
              ],
            });
          };

          return (
            <section className="space-y-5">
              {/* Support Corner Copy & BMC URL */}
              <div className="bg-white border-2 border-[#141413] p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-marker text-2xl">Support Corner &amp; Buy Me a Coffee</div>
                  <button
                    type="button"
                    onClick={addSponsor}
                    className="px-3 py-1.5 bg-[#fef9c3] border border-[#141413] font-mono text-xs font-bold inline-flex items-center gap-1 hover:bg-[#fde047]"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Sponsor
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="font-mono text-[10px] uppercase text-[#141413]/55">
                      Headline
                    </label>
                    <input
                      value={ss.supportHeadline ?? "keep the lights & servers on"}
                      onChange={(e) => patchSettings({ supportHeadline: e.target.value })}
                      placeholder="keep the lights & servers on"
                      className="w-full px-2.5 py-1.5 border border-[#141413] font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] uppercase text-[#141413]/55">
                      Buy Me a Coffee URL
                    </label>
                    <input
                      value={ss.bmcUrl ?? "https://buymeacoffee.com/goelsahhab"}
                      onChange={(e) => patchSettings({ bmcUrl: e.target.value })}
                      placeholder="https://buymeacoffee.com/goelsahhab"
                      className="w-full px-2.5 py-1.5 border border-[#141413] font-mono text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-mono text-[10px] uppercase text-[#141413]/55">
                    Subcopy
                  </label>
                  <textarea
                    rows={2}
                    value={
                      ss.supportSubcopy ??
                      "21, final-year CS student building Wakeup, Dakhbar & this whole whiteboard solo after hours. zero ads, zero paywalls — if something here helped, made you smile, or saved you time, you can chip in below (or just share a build, that honestly helps just as much)."
                    }
                    onChange={(e) => patchSettings({ supportSubcopy: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-[#141413] font-mono text-xs"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="font-mono text-[10px] uppercase text-[#141413]/55">
                      Receipt Footnote
                    </label>
                    <input
                      value={
                        ss.receiptFooter ??
                        "i pin every supporter manually right below — zero automated spam links."
                      }
                      onChange={(e) => patchSettings({ receiptFooter: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-[#141413] font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-mono text-[10px] uppercase text-[#141413]/55">
                      Empty Clothesline Tag Label
                    </label>
                    <input
                      value={ss.emptyTagLabel ?? "reserved for supporter #1"}
                      onChange={(e) => patchSettings({ emptyTagLabel: e.target.value })}
                      className="w-full px-2.5 py-1.5 border border-[#141413] font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* 3 Editable Support Menu Perk Cards */}
              <div className="bg-white border-2 border-[#141413] p-5 space-y-3">
                <div className="font-marker text-2xl">Support Menu (3 Sticker Cards)</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {supportMenu.map((item: any, idx: number) => (
                    <div
                      key={item.id || idx}
                      className="p-3 border border-dashed border-[#141413]/40 bg-[#fafaf7] space-y-2"
                    >
                      <div className="font-mono text-[10px] font-bold uppercase opacity-60">
                        Perk #{idx + 1}
                      </div>
                      <input
                        value={item.title || ""}
                        onChange={(e) => updateMenu(idx, { title: e.target.value })}
                        placeholder="Title (e.g. a coffee)"
                        className="w-full px-2 py-1 border border-[#141413] font-mono text-xs bg-white"
                      />
                      <input
                        value={item.priceLabel || ""}
                        onChange={(e) => updateMenu(idx, { priceLabel: e.target.value })}
                        placeholder={
                          item.id === "sup-bluetick"
                            ? "verify exact X web vs. app billing & GST on your account"
                            : "Price label (e.g. ₹200)"
                        }
                        title={
                          item.id === "sup-bluetick"
                            ? "verify exact X web vs. app billing & GST on your account"
                            : undefined
                        }
                        className="w-full px-2 py-1 border border-[#141413] font-mono text-xs bg-white"
                      />
                      <textarea
                        rows={2}
                        value={item.note || ""}
                        onChange={(e) => updateMenu(idx, { note: e.target.value })}
                        placeholder="1-line note"
                        className="w-full px-2 py-1 border border-[#141413]/70 font-mono text-[11px] bg-white"
                      />
                      <input
                        value={item.icon || ""}
                        onChange={(e) => updateMenu(idx, { icon: e.target.value })}
                        placeholder="/media/support/coffee.png"
                        className="w-full px-2 py-1 border border-[#141413]/60 font-mono text-[10.5px] bg-white"
                      />
                      <input
                        value={item.url || ""}
                        onChange={(e) => updateMenu(idx, { url: e.target.value })}
                        placeholder="Optional URL (defaults to BMC URL)"
                        className="w-full px-2 py-1 border border-[#141413]/60 font-mono text-[10.5px] bg-white"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Manual Pinned Supporters List */}
              {sponsors.length === 0 ? (
                <div className="bg-white border-2 border-dashed border-[#141413]/35 p-8 text-center font-mono text-xs text-[#141413]/60">
                  No sponsors yet. Click <strong>+ Add Sponsor</strong> whenever someone supports you.
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {sponsors.map((sp: any, idx: number) => (
                    <div key={sp.id} className="bg-white border-2 border-[#141413] p-4 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <label className="inline-flex items-center gap-2 font-mono text-[11px] font-bold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={sp.active !== false}
                            onChange={(e) => updateSponsor(sp.id, { active: e.target.checked })}
                            className="w-3.5 h-3.5 accent-[#141413]"
                          />
                          Show on site
                        </label>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveSponsor(idx, -1)}
                            disabled={idx === 0}
                            className="px-2 py-0.5 border border-[#141413]/40 font-mono text-xs disabled:opacity-30 hover:bg-black/5"
                            title="Move up"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSponsor(idx, 1)}
                            disabled={idx === sponsors.length - 1}
                            className="px-2 py-0.5 border border-[#141413]/40 font-mono text-xs disabled:opacity-30 hover:bg-black/5"
                            title="Move down"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => removeSponsor(sp.id)}
                            className="p-1 border border-[#141413]/40 text-[#dc2626] hover:bg-[#fee2e2]"
                            title="Delete sponsor"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          value={sp.name || ""}
                          onChange={(e) => updateSponsor(sp.id, { name: e.target.value })}
                          placeholder="Name (required)"
                          className="px-2.5 py-1.5 border border-[#141413] font-mono text-xs"
                        />
                        <input
                          value={sp.url || ""}
                          onChange={(e) => updateSponsor(sp.id, { url: e.target.value })}
                          placeholder="Link URL (optional)"
                          className="px-2.5 py-1.5 border border-[#141413] font-mono text-xs"
                        />
                      </div>

                      <input
                        value={sp.note || ""}
                        onChange={(e) => updateSponsor(sp.id, { note: e.target.value })}
                        placeholder="Short note / tagline (optional)"
                        className="w-full px-2.5 py-1.5 border border-[#141413] font-mono text-xs"
                      />

                      <div className="flex items-center gap-2">
                        {sp.logoUrl && (
                          <img
                            src={sp.logoUrl}
                            alt={sp.name || "logo"}
                            className="w-8 h-8 rounded-full object-cover border border-[#141413]/40 shrink-0"
                          />
                        )}
                        <input
                          value={sp.logoUrl || ""}
                          onChange={(e) => updateSponsor(sp.id, { logoUrl: e.target.value })}
                          placeholder="Logo / Avatar URL (optional)"
                          className="flex-1 px-2.5 py-1.5 border border-[#141413]/60 font-mono text-[11px]"
                        />
                        <UploadButton
                          accept="image/*"
                          label="Upload"
                          onUploaded={(url) => updateSponsor(sp.id, { logoUrl: url })}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })()}
      </div>
    </main>
  );
}
