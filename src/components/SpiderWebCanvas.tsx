"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";

export interface WebShootPayload {
  fromX: number;
  fromY: number;
  /** World coordinates where the web physically latches onto the board */
  targetWorldX: number;
  targetWorldY: number;
  accent?: string;
  onLatch?: () => void;
  onYank?: () => void;
}

export interface SpiderWebHandle {
  shoot: (payload: WebShootPayload) => void;
}

interface SpiderWebCanvasProps {
  /** Live camera getter (read directly from ref — zero React state!) */
  getCamera: () => { x: number; y: number; zoom: number };
}

/**
 * Fullscreen DPR-sharp <canvas> for the dramatic 3-phase Spider-Man web-pull.
 * Runs requestAnimationFrame ONLY while a web is active — 0% CPU when idle!
 */
export const SpiderWebCanvas = forwardRef<SpiderWebHandle, SpiderWebCanvasProps>(
  function SpiderWebCanvas({ getCamera }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const rafRef = useRef<number>(0);

    useImperativeHandle(ref, () => ({
      shoot: (payload) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        // Cancel any previous flight immediately so spamming feels snappy!
        if (rafRef.current) cancelAnimationFrame(rafRef.current);

        const prefersReduced = window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches;
        if (prefersReduced) {
          payload.onYank?.();
          return;
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        canvas.width = vw * dpr;
        canvas.height = vh * dpr;
        canvas.style.width = `${vw}px`;
        canvas.style.height = `${vh}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const start = performance.now();
        const T_SHOOT = 130;
        const T_TENSION = 270;
        const T_TOTAL = 740;
        let latched = false;
        let yanked = false;

        const worldToScreen = (wx: number, wy: number) => {
          const c = getCamera();
          return {
            x: (wx - c.x) * c.zoom + vw / 2,
            y: (wy - c.y) * c.zoom + vh / 2,
          };
        };

        const drawWebSplat = (x: number, y: number, s: number, alpha: number) => {
          ctx.save();
          ctx.translate(x, y);
          ctx.globalAlpha = alpha;
          ctx.lineCap = "round";

          // Radial spokes (comic ink)
          const spokes = 10;
          ctx.strokeStyle = "#141413";
          ctx.lineWidth = 2.2;
          for (let i = 0; i < spokes; i++) {
            const ang = (i / spokes) * Math.PI * 2 + ((i % 2) * 0.14);
            const r = (22 + (i % 3) * 11) * s;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
            ctx.stroke();
          }

          // Two sketchy concentric web rings
          [11, 20].forEach((radius, idx) => {
            ctx.beginPath();
            for (let i = 0; i <= spokes; i++) {
              const ang = (i / spokes) * Math.PI * 2;
              const rr = (radius + (idx === 0 ? 1.5 : -1) * Math.sin(i * 2.1)) * s;
              const px = Math.cos(ang) * rr;
              const py = Math.sin(ang) * rr;
              if (i === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
            }
            ctx.stroke();
          });

          // Crisp white center pop
          ctx.fillStyle = "#fcfcfa";
          ctx.beginPath();
          ctx.arc(0, 0, 5 * s, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        };

        const tick = (now: number) => {
          const t = now - start;
          ctx.clearRect(0, 0, vw, vh);

          if (t >= T_TOTAL) {
            rafRef.current = 0;
            return; // Stop rAF completely — 0% idle CPU!
          }

          const target = worldToScreen(payload.targetWorldX, payload.targetWorldY);
          // Keep target inside visible frame edge during long-range shoots
          const tx = Math.max(16, Math.min(vw - 16, target.x));
          const ty = Math.max(16, Math.min(vh - 16, target.y));

          const dx = tx - payload.fromX;
          const dy = ty - payload.fromY;
          const len = Math.hypot(dx, dy) || 1;
          const nx = -dy / len;
          const ny = dx / len;

          let endX = tx;
          let endY = ty;
          let alpha = 1;
          let vibeAmp = 0;
          let sag = 0;
          let mainWidth = 3.6;

          if (t < T_SHOOT) {
            // Phase 1: SHOOT fast across the viewport
            const p = t / T_SHOOT;
            const ease = 1 - Math.pow(1 - p, 3);
            endX = payload.fromX + dx * ease;
            endY = payload.fromY + dy * ease;
            vibeAmp = 12 * (1 - p);
          } else if (t < T_TENSION) {
            // Phase 2: TENSION — razor-taut plucked-string vibration
            if (!latched) {
              latched = true;
              payload.onLatch?.();
            }
            const p = (t - T_SHOOT) / (T_TENSION - T_SHOOT);
            vibeAmp = Math.sin(p * Math.PI * 9) * 8.5 * (1 - p * 0.45);
            mainWidth = 4.2;
          } else {
            // Phase 3: YANK & RECOIL — locked to live moving target!
            if (!yanked) {
              yanked = true;
              payload.onYank?.();
            }
            const p = (t - T_TENSION) / (T_TOTAL - T_TENSION);
            if (p < 0.72) {
              vibeAmp = Math.sin(p * Math.PI * 6) * 2.4 * (1 - p);
              mainWidth = 3.4 - p * 1.1;
            } else {
              const rel = (p - 0.72) / 0.28;
              sag = 36 * rel * rel;
              alpha = Math.max(0, 1 - rel);
              mainWidth = 2.0 * (1 - rel * 0.4);
            }
          }

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";

          // Helper for multi-strand comic silk line
          const drawStrand = (offset: number, w: number, color: string, freq = 14) => {
            ctx.strokeStyle = color;
            ctx.lineWidth = w;
            ctx.beginPath();
            const segs = 28;
            for (let i = 0; i <= segs; i++) {
              const u = i / segs;
              const env = Math.sin(u * Math.PI);
              const wave = Math.sin(u * freq - t * 0.055) * vibeAmp * env;
              const sx =
                payload.fromX + (endX - payload.fromX) * u + nx * (wave + offset * env);
              const sy =
                payload.fromY +
                (endY - payload.fromY) * u +
                ny * (wave + offset * env) +
                sag * env;
              if (i === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            }
            ctx.stroke();
          };

          // Thick outer comic ink silk + crisp white core highlight + accent thread
          drawStrand(0, mainWidth + 2.4, "#141413", 10);
          drawStrand(0, mainWidth * 0.55, "#fcfcfa", 10);
          drawStrand(6.5, 1.5, "#141413", 16);
          drawStrand(-6.0, 1.4, payload.accent || "#dc2626", 13);

          // Cross-web zigzag stitches connecting the dual strands
          ctx.strokeStyle = "#141413";
          ctx.lineWidth = 1.15;
          ctx.beginPath();
          const stitches = Math.max(4, Math.floor(Math.hypot(endX - payload.fromX, endY - payload.fromY) / 90));
          for (let i = 1; i < stitches; i++) {
            const u = i / stitches;
            const env = Math.sin(u * Math.PI);
            const cx = payload.fromX + (endX - payload.fromX) * u;
            const cy = payload.fromY + (endY - payload.fromY) * u + sag * env;
            const dir = i % 2 === 0 ? 1 : -1;
            ctx.moveTo(cx + nx * 6.5 * dir * env, cy + ny * 6.5 * dir * env);
            ctx.lineTo(cx - nx * 5.5 * dir * env, cy - ny * 5.5 * dir * env);
          }
          ctx.stroke();

          // Origin wrist-shooter ink burst
          ctx.fillStyle = "#141413";
          ctx.beginPath();
          ctx.arc(payload.fromX, payload.fromY, 5.5 * alpha, 0, Math.PI * 2);
          ctx.fill();

          // Latch web-splat on target
          if (t >= T_SHOOT - 15) {
            const splatP = Math.min(1, (t - (T_SHOOT - 15)) / 120);
            drawWebSplat(tx, ty, 0.55 + splatP * 0.55, alpha);
          }

          ctx.restore();
          rafRef.current = requestAnimationFrame(tick);
        };

        rafRef.current = requestAnimationFrame(tick);
      },
    }));

    return (
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-[70] pointer-events-none"
        aria-hidden="true"
      />
    );
  }
);
