/**
 * Lightweight rAF-driven Studio Lighting Engine for kavi.live.
 * Zero dependencies, GPU-composited CSS custom properties on <html>.
 * Handles Light -> Dark ("Breaker Drop -> Dead-Dark -> Tungsten Catch -> Ripple")
 * and Dark -> Light ("Overhead Tube Starter Blink -> Warm Daylight Settle").
 */

let activeRaf = 0;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Piecewise linear interpolation across [ms, value] keyframes */
function sampleCurve(ms: number, pts: [number, number][]): number {
  if (ms <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [t0, v0] = pts[i - 1];
    const [t1, v1] = pts[i];
    if (ms <= t1) {
      return lerp(v0, v1, (ms - t0) / (t1 - t0));
    }
  }
  return pts[pts.length - 1][1];
}

function lerpHexColor(a: string, b: string, t: number): string {
  const k = clamp01(t);
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const r = Math.round(lerp((pa >> 16) & 255, (pb >> 16) & 255, k));
  const g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, k));
  const bl = Math.round(lerp(pa & 255, pb & 255, k));
  return `rgb(${r}, ${g}, ${bl})`;
}

export function cancelStudioSwitch(): void {
  if (activeRaf) {
    window.cancelAnimationFrame(activeRaf);
    activeRaf = 0;
  }
}

export function resetRestingVars(isDark: boolean): void {
  const s = document.documentElement.style;
  s.setProperty("--room-light", "1");
  s.setProperty("--blackout-veil", "0");
  s.setProperty("--tube-flash", "0");
  s.setProperty("--bulb-power", isDark ? "0.52" : "0");
  s.setProperty("--bulb-temp", isDark ? "#ffd380" : "#fef08a");
  s.setProperty("--thread-surge", isDark ? "0.38" : "0");
  s.setProperty("--zone-home", isDark ? "1" : "0");
  s.setProperty("--zone-proj", isDark ? "0.38" : "0");
  s.setProperty("--zone-vlog", isDark ? "0.45" : "0");
  s.setProperty("--zone-grave", isDark ? "0.72" : "0");
  s.setProperty("--lantern-breath", isDark ? "0.8" : "0");
}

/**
 * Triggers the real physical switch sequence ONLY on deliberate user toggle.
 */
export function triggerStudioSwitch(toDark: boolean): void {
  if (typeof window === "undefined") return;
  cancelStudioSwitch();

  const root = document.documentElement;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  root.classList.toggle("dark", toDark);
  try {
    localStorage.setItem("kavi_theme", toDark ? "dark" : "light");
  } catch {}

  if (reduce) {
    root.removeAttribute("data-power-seq");
    resetRestingVars(toDark);
    return;
  }

  const s = root.style;
  const start = performance.now();
  const duration = toDark ? 1520 : 840;
  root.setAttribute("data-power-seq", toDark ? "on" : "light");

  // Keyframe curves
  const l2dBlackout: [number, number][] = [
    [0, 0.0],
    [95, 0.68],   // sharp drop
    [140, 0.56],  // brief sag
    [220, 0.86],
    [280, 0.96],  // dead-dark anticipation begins
    [440, 0.94],  // dead-dark hold ends
    [600, 0.42],  // tungsten catch clears room
    [920, 0.08],
    [1320, 0.0],
  ];

  const l2dBulb: [number, number][] = [
    [0, 0],
    [435, 0],
    [500, 0.50],  // strike 1
    [555, 0.16],  // dip
    [650, 0.88],  // surge
    [720, 0.58],  // settle dip
    [880, 1.0],   // peak warm amber
    [1480, 0.52], // calm resting glow
  ];

  const d2lTube: [number, number][] = [
    [0, 0],
    [85, 0],
    [165, 0.62],  // starter blink 1
    [245, 0.14],  // dark dip
    [355, 0.94],  // starter blink 2 (bright)
    [445, 0.44],  // ballast settle
    [560, 0.72],  // warm daylight crossfade
    [820, 0.0],
  ];

  const d2lBlackout: [number, number][] = [
    [0, 0.78],    // bulb cut drop
    [95, 0.66],
    [175, 0.18],
    [255, 0.52],
    [360, 0.05],
    [520, 0.0],
  ];

  const tick = (now: number) => {
    const t = now - start;
    if (toDark) {
      const veil = sampleCurve(t, l2dBlackout);
      const bulb = sampleCurve(t, l2dBulb);
      const tempK = smoothstep(460, 920, t);
      s.setProperty("--blackout-veil", veil.toFixed(3));
      s.setProperty("--tube-flash", "0");
      s.setProperty("--bulb-power", bulb.toFixed(3));
      s.setProperty("--bulb-temp", lerpHexColor("#ff7a24", "#ffd380", tempK));

      // Outward distance-based wake-up ripple
      s.setProperty("--zone-home", smoothstep(540, 860, t).toFixed(3));
      s.setProperty("--thread-surge", (smoothstep(680, 920, t) * (1 - 0.52 * smoothstep(1060, 1480, t))).toFixed(3));
      s.setProperty("--zone-proj", (smoothstep(820, 1080, t) * (0.38 + 0.48 * (1 - smoothstep(1120, 1480, t)))).toFixed(3));
      s.setProperty("--zone-vlog", smoothstep(980, 1220, t).toFixed(3));
      s.setProperty("--zone-grave", (smoothstep(1120, 1340, t) * 0.72).toFixed(3));

      // 2-spark Graveyard lantern ignition
      const lan = sampleCurve(t, [
        [0, 0],
        [1140, 0],
        [1200, 0.92],
        [1255, 0.25],
        [1330, 1.0],
        [1500, 0.8],
      ]);
      s.setProperty("--lantern-breath", lan.toFixed(3));
    } else {
      const tube = sampleCurve(t, d2lTube);
      const veil = sampleCurve(t, d2lBlackout);
      s.setProperty("--tube-flash", tube.toFixed(3));
      s.setProperty("--blackout-veil", veil.toFixed(3));
      s.setProperty("--bulb-power", "0");
      s.setProperty("--thread-surge", "0");
      s.setProperty("--zone-proj", "0");
      s.setProperty("--zone-vlog", "0");
      s.setProperty("--zone-grave", "0");
      s.setProperty("--lantern-breath", "0");
    }

    if (t < duration) {
      activeRaf = window.requestAnimationFrame(tick);
    } else {
      activeRaf = 0;
      root.removeAttribute("data-power-seq");
      resetRestingVars(toDark);
    }
  };

  activeRaf = window.requestAnimationFrame(tick);
}
