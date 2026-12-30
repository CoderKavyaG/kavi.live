"use client";

import { Play } from "lucide-react";

/**
 * Distinct, bespoke stylized mini-app UI previews so every flagship project
 * frame looks like a real shipped product even before MP4 walkthroughs are added.
 */
export function RichProjectPreview({
  id,
  accent,
}: {
  id: string;
  accent: string;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden select-none">
      {id === "wakeup" && (
        <div className="w-full h-full bg-[#0f172a] text-white/90 p-3.5 flex flex-col justify-between font-mono">
          <div className="flex items-center justify-between text-[9px] text-white/50">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400" />
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="ml-1.5 text-white/75">wakeup-daemon</span>
            </span>
            <span className="text-emerald-400">● 6 controls live</span>
          </div>
          <div className="grid grid-cols-3 gap-2 my-2 flex-1">
            <div className="col-span-2 bg-white/[0.06] border border-white/10 rounded p-2.5 space-y-1.5 text-[9px]">
              <div className="text-sky-300 font-semibold">ACTIVE PORTS</div>
              <div className="flex justify-between text-white/75"><span>:3000 next-dev</span><span className="text-emerald-400">PID 8412</span></div>
              <div className="flex justify-between text-white/75"><span>:5432 postgres</span><span className="text-emerald-400">PID 1104</span></div>
              <div className="flex justify-between text-white/75"><span>:6379 redis</span><span className="text-amber-300">PID 2291</span></div>
            </div>
            <div className="bg-white/[0.06] border border-white/10 rounded p-2 flex flex-col justify-between text-[9px]">
              <div className="text-white/50">CPU / RAM</div>
              <div className="flex items-end gap-1 h-14">
                {[38, 62, 48, 76, 54, 68].map((h, i) => (
                  <div key={i} className="flex-1 bg-sky-400/75 rounded-t" style={{ height: `${h}%` }} />
                ))}
              </div>
              <div className="text-sky-300">AES-256-GCM</div>
            </div>
          </div>
          <div className="text-[9px] text-white/40 flex justify-between">
            <span>local proxy → connected</span>
            <span>Wakeup</span>
          </div>
        </div>
      )}

      {id === "dakhbar" && (
        <div className="w-full h-full bg-[#1c1917] text-white/90 p-3.5 flex flex-col justify-between font-mono">
          <div className="flex items-center justify-between text-[9px]">
            <span className="text-amber-400 font-bold">DAKHBAR // PULSE</span>
            <span className="text-white/50">12.4K → 8.1K</span>
          </div>
          <div className="flex gap-1.5 text-[8px] my-1.5">
            {["HN", "GitHub", "Dev.to", "RSS"].map((s) => (
              <span key={s} className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/30 text-amber-200">{s}</span>
            ))}
          </div>
          <div className="space-y-1.5 flex-1">
            {[
              { t: "Postgres 18 vector index benchmarks", c: "14 sources" },
              { t: "Next.js 15 cache semantics update", c: "9 sources" },
              { t: "Redis / BullMQ worker scaling notes", c: "11 sources" },
            ].map((row) => (
              <div key={row.t} className="bg-white/[0.06] border border-white/10 rounded px-2.5 py-1.5 flex justify-between items-center text-[9px]">
                <span className="truncate text-white/85">{row.t}</span>
                <span className="text-amber-300 shrink-0 ml-2">{row.c}</span>
              </div>
            ))}
          </div>
          <div className="text-[9px] text-white/40 flex justify-between">
            <span>384-dim pgvector + RRF</span>
            <span>48 entities</span>
          </div>
        </div>
      )}

      {id === "syncspace" && (
        <div className="w-full h-full bg-[#f8fafc] text-[#0f172a] p-3.5 flex flex-col justify-between font-mono">
          <div className="flex items-center justify-between text-[9px] text-slate-500">
            <span className="font-bold text-emerald-700">● SyncSpace CRDT</span>
            <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">0.358ms</span>
          </div>
          <div className="flex-1 my-2 bg-white border border-slate-200 rounded p-2.5 space-y-2 relative">
            <div className="h-2.5 w-3/5 bg-slate-800 rounded" />
            <div className="h-2 w-full bg-slate-200 rounded" />
            <div className="h-2 w-4/5 bg-slate-200 rounded" />
            <div className="h-2 w-2/3 bg-emerald-200 rounded" />
            {/* Live collaborative cursor pills */}
            <span className="absolute top-6 right-5 px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[8px]">kavya</span>
            <span className="absolute bottom-4 left-24 px-1.5 py-0.5 rounded bg-blue-600 text-white text-[8px]">peer</span>
          </div>
          <div className="text-[9px] text-slate-500 flex justify-between">
            <span>Yjs · IDB &lt;5ms</span>
            <span>4 sync layers</span>
          </div>
        </div>
      )}

      {id === "drift" && (
        <div className="w-full h-full bg-[#1e1b4b] text-white p-3.5 flex flex-col justify-between font-mono">
          <div className="flex items-center justify-between text-[9px] text-violet-200/80">
            <span>DRIFT // P2P</span>
            <span className="text-emerald-300">● STUN/TURN</span>
          </div>
          <div className="grid grid-cols-2 gap-2 flex-1 my-2">
            <div className="rounded bg-gradient-to-br from-violet-600/40 to-fuchsia-600/20 border border-white/15 flex flex-col items-center justify-center gap-1">
              <div className="w-8 h-8 rounded-full bg-white/20 border border-white/40" />
              <span className="text-[8px] text-white/70">peer A</span>
            </div>
            <div className="rounded bg-gradient-to-br from-blue-600/40 to-indigo-600/20 border border-white/15 flex flex-col items-center justify-center gap-1">
              <div className="w-8 h-8 rounded-full bg-white/20 border border-white/40" />
              <span className="text-[8px] text-white/70">peer B</span>
            </div>
          </div>
          <div className="text-[9px] text-violet-200/60 flex justify-between">
            <span>WebRTC direct</span>
            <span>WS signaling</span>
          </div>
        </div>
      )}

      {id === "devlens" && (
        <div className="w-full h-full bg-[#fafafa] text-[#141413] p-3.5 flex flex-col justify-between font-mono">
          <div className="text-[9px] font-bold flex justify-between">
            <span>DevLens Engine</span>
            <span className="text-[#dc2626]">HTML → Pixels</span>
          </div>
          <div className="flex items-center justify-between gap-1 my-2 flex-1">
            {["HTML", "DOM", "CSSOM", "Layout", "Paint"].map((stage, i) => (
              <div
                key={stage}
                className="flex-1 h-14 border border-[#141413] rounded flex items-center justify-center text-[8px] font-bold"
                style={{
                  backgroundColor: ["#fef08a", "#dcfce7", "#dbeafe", "#ffedd5", "#fee2e2"][i],
                }}
              >
                {stage}
              </div>
            ))}
          </div>
          <div className="text-[9px] text-[#141413]/55 flex justify-between">
            <span>custom tokenizer</span>
            <span>from scratch</span>
          </div>
        </div>
      )}

      {id === "thedailydev" && (
        <div className="w-full h-full bg-[#fafaf9] text-[#141413] p-3.5 flex flex-col justify-between font-mono">
          <div className="flex items-center justify-between text-[9px] border-b border-[#141413]/20 pb-1">
            <span className="font-bold text-[#dc2626]">THE DAILY DEV</span>
            <span className="text-[#141413]/55">500+ readers</span>
          </div>
          <div className="space-y-1.5 flex-1 my-1.5">
            {["HN · Scaling Postgres queues", "Dev.to · React 19 patterns", "Reddit · Local-first CRDTs"].map((r) => (
              <div key={r} className="px-2 py-1 bg-white border border-[#141413]/20 text-[8.5px] truncate">{r}</div>
            ))}
          </div>
          <div className="text-[8.5px] text-[#141413]/55 flex justify-between"><span>1,000+ posts/day</span><span>Broadsheet UI</span></div>
        </div>
      )}

      {id === "cli-brief" && (
        <div className="w-full h-full bg-[#09090b] text-emerald-400 p-3.5 flex flex-col justify-between font-mono">
          <div className="text-[9px] text-white/50 flex justify-between"><span>$ cli-brief</span><span className="text-emerald-400">3-pt lock</span></div>
          <div className="space-y-1 text-[8.5px] my-1.5 flex-1">
            <div className="text-white/80">&gt; searching Tavily + LinkedIn...</div>
            <div className="text-sky-300">&gt; Playwright scraping GitHub...</div>
            <div className="text-amber-300">&gt; Groq Llama 3.3 + Gemini...</div>
            <div className="text-emerald-400 font-bold">&gt; briefing.md ready (42s)</div>
          </div>
          <div className="text-[8.5px] text-white/40 flex justify-between"><span>citations verified</span><span>Python</span></div>
        </div>
      )}

      {id === "cac-url" && (
        <div className="w-full h-full bg-[#fff7ed] text-[#141413] p-3.5 flex flex-col justify-between font-mono">
          <div className="flex justify-between text-[9px]"><span className="font-bold text-[#ea580c]">cac-url</span><span className="text-emerald-700">QR + Analytics</span></div>
          <div className="my-2 p-2 bg-white border border-[#141413]/25 space-y-1 text-[8.5px]">
            <div className="text-[#ea580c] font-bold">cac.link/launch → 1,428 clicks</div>
            <div className="flex items-end gap-1 h-8">
              {[30, 55, 42, 85, 66, 95, 72].map((h, i) => (
                <div key={i} className="flex-1 bg-[#ea580c]/75" style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div className="text-[8.5px] text-[#141413]/55 flex justify-between"><span>30d recovery</span><span>Neon Postgres</span></div>
        </div>
      )}

      {id === "co-date" && (
        <div className="w-full h-full bg-[#0c4a6e] text-white p-3.5 flex flex-col justify-between font-mono">
          <div className="flex justify-between text-[9px] text-sky-200"><span>co-date</span><span>lat / lng math</span></div>
          <div className="my-auto text-center space-y-1">
            <div className="font-marker text-2xl text-[#fde047]">30.73° N, 76.77° E</div>
            <div className="text-[8.5px] text-sky-100/80">every birthday has a coordinate</div>
          </div>
          <div className="text-[8.5px] text-sky-200/70 flex justify-between"><span>OSM + Polaroid</span><span>Next.js 14</span></div>
        </div>
      )}

      {/* Subtle corner play badge overlay */}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
        <div
          className="px-3 py-1.5 rounded-full bg-black/80 text-white font-mono text-[10px] inline-flex items-center gap-1.5 border border-white/25 opacity-90 group-hover:scale-110 transition-transform"
        >
          <Play className="w-3 h-3 fill-current" style={{ color: accent }} />
          OPEN LIVE
        </div>
      </div>
    </div>
  );
}
