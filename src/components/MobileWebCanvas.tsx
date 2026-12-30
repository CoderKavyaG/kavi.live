"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";

export interface MobileWebHandle {
  shoot: (opts: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
    dark?: boolean;
    accent?: string;
    onYank?: () => void;
  }) => void;
}

interface ActiveShot {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  start: number;
  yanked: boolean;
  dark: boolean;
  accent: string;
  onYank?: () => void;
}

export const MobileWebCanvas = forwardRef<MobileWebHandle>(function MobileWebCanvas(
  _props,
  ref
) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number>(0);
  const shotRef = useRef<ActiveShot | null>(null);

  const run = () => {
    const canvas = canvasRef.current;
    const shot = shotRef.current;
    if (!canvas || !shot) {
      rafRef.current = 0;
      return;
    }

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      rafRef.current = 0;
      return;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const elapsed = performance.now() - shot.start;
    const shootMs = 120;
    const yankMs = 430;
    const endMs = 640;

    if (elapsed >= shootMs && !shot.yanked) {
      shot.yanked = true;
      try {
        navigator.vibrate?.(12);
      } catch {}
      shot.onYank?.();
    }

    const alpha =
      elapsed < yankMs ? 1 : Math.max(0, 1 - (elapsed - yankMs) / (endMs - yankMs));

    const t = Math.min(1, elapsed / shootMs);
    const curX = shot.fromX + (shot.toX - shot.fromX) * t;
    const curY = shot.fromY + (shot.toY - shot.fromY) * t;

    const dx = curX - shot.fromX;
    const dy = curY - shot.fromY;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    // Plucked string oscillation during tension phase
    const pluck =
      elapsed > shootMs && elapsed < yankMs
        ? Math.sin((elapsed - shootMs) * 0.09) *
          (1 - (elapsed - shootMs) / (yankMs - shootMs)) *
          9
        : 0;

    const mainInk = shot.dark ? "rgba(232,230,225," : "rgba(20,20,19,";

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Two outer braided strands + central taut core
    [-2.4, 0, 2.4].forEach((offset, idx) => {
      const mx = (shot.fromX + curX) / 2 + nx * (pluck + offset * 1.4);
      const my = (shot.fromY + curY) / 2 + ny * (pluck + offset * 1.4);
      ctx.beginPath();
      ctx.moveTo(shot.fromX, shot.fromY);
      ctx.quadraticCurveTo(mx, my, curX, curY);
      ctx.strokeStyle =
        idx === 1 ? `${mainInk}${0.92 * alpha})` : `${shot.accent}`;
      ctx.globalAlpha = idx === 1 ? 1 : 0.45 * alpha;
      ctx.lineWidth = idx === 1 ? 2.1 : 1.05;
      ctx.stroke();
    });

    // Cross-hatching ticks along the web line for comic-ink texture
    ctx.globalAlpha = 0.55 * alpha;
    ctx.strokeStyle = `${mainInk}${0.75 * alpha})`;
    ctx.lineWidth = 1;
    const steps = Math.min(10, Math.max(3, Math.floor(len / 34)));
    for (let i = 1; i < steps; i++) {
      const p = i / steps;
      const px = shot.fromX + dx * p + nx * pluck * Math.sin(p * Math.PI);
      const py = shot.fromY + dy * p + ny * pluck * Math.sin(p * Math.PI);
      ctx.beginPath();
      ctx.moveTo(px - nx * 4, py - ny * 4);
      ctx.lineTo(px + nx * 4, py + ny * 4);
      ctx.stroke();
    }

    // Sketchy radial web-splat on latch
    if (elapsed >= shootMs * 0.85) {
      const splatR = 14 + Math.min(10, (elapsed - shootMs * 0.85) * 0.05);
      ctx.globalAlpha = 0.82 * alpha;
      ctx.strokeStyle = `${mainInk}${0.85 * alpha})`;
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const ang = (i * Math.PI) / 3 + 0.2;
        ctx.beginPath();
        ctx.moveTo(shot.toX, shot.toY);
        ctx.lineTo(shot.toX + Math.cos(ang) * splatR, shot.toY + Math.sin(ang) * splatR);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(shot.toX, shot.toY, splatR * 0.52, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();

    if (elapsed < endMs) {
      rafRef.current = requestAnimationFrame(run);
    } else {
      ctx.clearRect(0, 0, w, h);
      shotRef.current = null;
      rafRef.current = 0;
    }
  };

  useImperativeHandle(ref, () => ({
    shoot({ fromX, fromY, toX, toY, dark = false, accent = "#e11d48", onYank }) {
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        onYank?.();
        return;
      }
      shotRef.current = {
        fromX,
        fromY,
        toX,
        toY,
        start: performance.now(),
        yanked: false,
        dark,
        accent,
        onYank,
      };
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(run);
      }
    },
  }));

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[92] pointer-events-none w-full h-full"
    />
  );
});
