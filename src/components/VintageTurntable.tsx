"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { TapeStrip } from "./BoardProps";
import { RoughBox } from "./RoughPrimitives";
import { DEFAULT_TRACKS, TurntableTrack } from "@/data/studioObjects";
export type { TurntableTrack };
export { DEFAULT_TRACKS };

function fmtTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * Vintage Top-Down Vinyl Turntable — Real DHH / Hip-Hop Audio Previews!
 * Fixed track switching: cleanly stops/unloads previous Audio element or synth
 * on every Next/Prev click, resets progress to 0:00, and plays the new track seamlessly.
 */
export function VintageTurntable({ tracks }: { tracks?: TurntableTrack[] }) {
  const list = Array.isArray(tracks) && tracks.length > 0 ? tracks : DEFAULT_TRACKS;
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(list[0]?.durationSec || 30);
  const [volume, setVolume] = useState(0.55);
  const [muted, setMuted] = useState(false);
  const [loadingAudio, setLoadingAudio] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const oscRefs = useRef<OscillatorNode[]>([]);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const track = list[idx % list.length];

  const stopAll = useCallback(() => {
    if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
    if (audioRef.current) {
      const old = audioRef.current;
      old.onended = null;
      old.ontimeupdate = null;
      old.onloadedmetadata = null;
      old.onerror = null;
      old.pause();
      old.src = "";
      old.load();
      audioRef.current = null;
    }
    oscRefs.current.forEach((o) => {
      try { o.stop(); } catch {}
    });
    oscRefs.current = [];
    setLoadingAudio(false);
  }, []);

  const startSynthFallback = useCallback((t: TurntableTrack) => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctxRef.current) ctxRef.current = new AudioCtx();
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    const master = ctx.createGain();
    master.gain.value = muted ? 0 : volume * 0.12;
    master.connect(ctx.destination);
    gainRef.current = master;

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 680;
    filter.connect(master);

    const freqs = t.chordHz || [220, 261.63, 329.63, 392.0];
    oscRefs.current = freqs.map((hz, i) => {
      const osc = ctx.createOscillator();
      const subGain = ctx.createGain();
      osc.type = i % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = hz * 0.5;
      subGain.gain.value = 0.2;
      osc.connect(subGain);
      subGain.connect(filter);
      osc.start();
      return osc;
    });

    tickRef.current = setInterval(() => {
      setProgress((prev) => (prev + 1 >= (t.durationSec || 30) ? 0 : prev + 1));
    }, 1000);
  }, [muted, volume]);

  // Unified reactive playback effect — guarantees seamless switch on idx OR playing change!
  useEffect(() => {
    stopAll();
    setProgress(0);
    setDuration(track.durationSec || 30);

    if (!playing) return;

    if (track.audioUrl) {
      setLoadingAudio(true);
      const audio = new Audio(track.audioUrl);
      audio.volume = muted ? 0 : volume;
      audio.preload = "auto";
      audio.onloadedmetadata = () => {
        if (audio.duration && Number.isFinite(audio.duration)) {
          setDuration(audio.duration);
        }
      };
      audio.ontimeupdate = () => {
        setProgress(audio.currentTime);
      };
      audio.onended = () => {
        setIdx((prev) => (prev + 1) % list.length);
      };
      audio.onerror = () => {
        setLoadingAudio(false);
        startSynthFallback(track);
      };
      audioRef.current = audio;
      audio
        .play()
        .then(() => setLoadingAudio(false))
        .catch(() => {
          setLoadingAudio(false);
          startSynthFallback(track);
        });
    } else {
      startSynthFallback(track);
    }

    return () => {
      stopAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, playing, track.id, track.audioUrl]);

  // Keep live volume synced without restarting track
  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = muted ? 0 : volume;
    if (gainRef.current) gainRef.current.gain.value = muted ? 0 : volume * 0.12;
  }, [volume, muted]);

  useEffect(() => {
    return () => {
      stopAll();
      ctxRef.current?.close().catch(() => {});
    };
  }, [stopAll]);

  const pct = Math.min(100, (progress / Math.max(1, duration)) * 100);

  return (
    <div
      data-clickable="true"
      className="relative w-[360px] max-w-[92vw] bg-[#efe7d8] p-4 border-2 border-[#141413] studio-widget"
      style={{
        transform: "rotate(2.2deg)",
        boxShadow: "8px 8px 0 rgba(20,20,19,0.22)",
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(120,53,15,0.03) 0px, rgba(120,53,15,0.03) 2px, transparent 2px, transparent 10px)",
      }}
    >
      <style jsx>{`
        @keyframes spinVinyl {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .vinyl-spin {
          animation: spinVinyl 2.8s linear infinite;
        }
      `}</style>

      <TapeStrip rotate={6} width={60} className="absolute -top-3 left-6 z-20" />
      <RoughBox width={360} height={252} seed={633} stroke="#141413" strokeWidth={2.2} className="absolute inset-0 pointer-events-none" />

      <div className="relative z-10 flex items-center justify-between mb-2">
        <span className="font-marker text-2xl leading-none text-[#141413]">
          dhh turntable · {idx + 1}/{list.length}
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[9px] text-[#141413]/70">
          <span className={`w-2 h-2 rounded-full border border-[#141413] ${playing ? "bg-[#dc2626] animate-pulse" : "bg-zinc-400"}`} />
          {loadingAudio ? "LOADING" : playing ? "SPINNING" : "IDLE"}
        </span>
      </div>

      {/* Platter + Tonearm */}
      <div className="relative z-10 flex items-center justify-between gap-3">
        <div
          onClick={() => setPlaying((p) => !p)}
          className="relative w-[134px] h-[134px] rounded-full bg-[#18181b] border-2 border-[#141413] flex items-center justify-center shrink-0 cursor-pointer shadow-inner"
          title={playing ? "Pause vinyl" : "Play vinyl"}
        >
          <div className={`relative w-[126px] h-[126px] rounded-full flex items-center justify-center ${playing ? "vinyl-spin" : ""}`}>
            <svg width="126" height="126" viewBox="0 0 126 126" className="absolute inset-0">
              {[56, 49, 42, 35, 28].map((r) => (
                <circle key={r} cx="63" cy="63" r={r} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
              ))}
              <path d="M22 44 Q42 20 68 22" stroke="rgba(255,255,255,0.22)" strokeWidth="4" fill="none" strokeLinecap="round" />
            </svg>
            {/* Album Cover or Color Label */}
            <div
              className="relative w-12 h-12 rounded-full border-2 border-[#141413] overflow-hidden flex items-center justify-center"
              style={{ backgroundColor: track.labelColor }}
            >
              {track.coverArt && (
                <img src={track.coverArt} alt={track.title} loading="lazy" className="w-full h-full object-cover" />
              )}
              <span className="absolute w-3 h-3 rounded-full bg-[#fcfcfa] border border-[#141413]" />
            </div>
          </div>

          {/* Pivoting Tonearm */}
          <svg
            width="60"
            height="100"
            viewBox="0 0 60 100"
            className="pointer-events-none absolute -top-2 -right-7 transition-transform duration-500 ease-out"
            style={{
              transformOrigin: "44px 16px",
              transform: playing ? "rotate(12deg)" : "rotate(-20deg)",
            }}
          >
            <circle cx="44" cy="16" r="9" fill="#52525b" stroke="#141413" strokeWidth="2" />
            <circle cx="44" cy="16" r="4" fill="#d4d4d8" stroke="#141413" strokeWidth="1.2" />
            <path d="M44 16 L36 62 L24 76" stroke="#e4e4e7" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M44 16 L36 62 L24 76" stroke="#141413" strokeWidth="1.2" strokeLinecap="round" fill="none" />
            <rect x="17" y="72" width="11" height="14" rx="1.5" transform="rotate(42 22 79)" fill="#18181b" stroke="#141413" strokeWidth="1.5" />
          </svg>
        </div>

        {/* Info & Controls */}
        <div className="flex-1 min-w-0 pl-2 space-y-2.5">
          <div className="bg-[#fffef9] border border-[#141413]/70 p-2">
            <div className="font-marker text-2xl leading-none truncate text-[#141413]">
              {track.title}
            </div>
            <div className="font-mono text-[9px] text-[#141413]/65 truncate mt-1">
              {track.artist}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setIdx((prev) => (prev - 1 + list.length) % list.length);
                if (!playing) setPlaying(true);
              }}
              className="w-8 h-8 bg-white border border-[#141413] flex items-center justify-center hover:bg-[#fef08a]"
              title="Prev track"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="flex-1 h-8 bg-[#141413] text-white font-mono text-[10px] font-bold flex items-center justify-center gap-1 hover:opacity-90"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {playing ? "PAUSE" : "PLAY"}
            </button>
            <button
              type="button"
              onClick={() => {
                setIdx((prev) => (prev + 1) % list.length);
                if (!playing) setPlaying(true);
              }}
              className="w-8 h-8 bg-white border border-[#141413] flex items-center justify-center hover:bg-[#fef08a]"
              title="Next track"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              className="text-[#141413]/75 hover:text-[#141413]"
              title="Mute"
            >
              {muted || volume === 0 ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={muted ? 0 : volume}
              onChange={(e) => {
                setMuted(false);
                setVolume(Number(e.target.value));
              }}
              className="w-full accent-[#141413] h-1 cursor-pointer"
              aria-label="Volume"
            />
          </div>
        </div>
      </div>

      {/* Scrub Bar */}
      <div className="relative z-10 mt-3 space-y-1">
        <div
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const nextSec = frac * duration;
            setProgress(nextSec);
            if (audioRef.current) audioRef.current.currentTime = nextSec;
          }}
          className="h-2 bg-white border border-[#141413] cursor-pointer overflow-hidden"
        >
          <div className="h-full bg-[#dc2626] transition-all duration-150" style={{ width: `${pct}%` }} />
        </div>
        <div className="flex justify-between font-mono text-[8.5px] text-[#141413]/60">
          <span>{fmtTime(progress)}</span>
          <span>{track.audioUrl ? "dhh · preview" : "analog synth"}</span>
          <span>{fmtTime(duration)}</span>
        </div>
      </div>
    </div>
  );
}
