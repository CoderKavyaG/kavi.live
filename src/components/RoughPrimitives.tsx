"use client";

import { useEffect, useRef } from "react";
import rough from "roughjs";

interface RoughBoxProps {
  width: number;
  height: number;
  seed: number;
  stroke?: string;
  fill?: string;
  fillStyle?: "hachure" | "solid" | "zigzag" | "cross-hatch";
  strokeWidth?: number;
  roughness?: number;
  strokeLineDash?: number[];
  className?: string;
}

/**
 * Memoized fixed-seed roughjs rectangle — rendered once on mount so strokes
 * NEVER jitter or re-randomize during pan/zoom!
 */
export function RoughBox({
  width,
  height,
  seed,
  stroke = "#141413",
  fill,
  fillStyle = "solid",
  strokeWidth = 2,
  roughness = 1.65,
  strokeLineDash,
  className = "",
}: RoughBoxProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.innerHTML = "";
    const rc = rough.svg(svg);
    const pad = 4;
    const node = rc.rectangle(pad, pad, width - pad * 2, height - pad * 2, {
      seed,
      stroke,
      fill,
      fillStyle,
      strokeWidth,
      roughness,
      bowing: 1.5,
      strokeLineDash,
    });
    svg.appendChild(node);
  }, [width, height, seed, stroke, fill, fillStyle, strokeWidth, roughness, strokeLineDash]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={`pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
}

interface RoughEllipseProps {
  width: number;
  height: number;
  seed: number;
  stroke?: string;
  strokeWidth?: number;
  roughness?: number;
  strokeLineDash?: number[];
  className?: string;
}

export function RoughEllipse({
  width,
  height,
  seed,
  stroke = "#141413",
  strokeWidth = 2.2,
  roughness = 1.8,
  strokeLineDash,
  className = "",
}: RoughEllipseProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.innerHTML = "";
    const rc = rough.svg(svg);
    const node = rc.ellipse(width / 2, height / 2, width - 10, height - 10, {
      seed,
      stroke,
      strokeWidth,
      roughness,
      bowing: 1.6,
      strokeLineDash,
    });
    svg.appendChild(node);
  }, [width, height, seed, stroke, strokeWidth, roughness, strokeLineDash]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={`pointer-events-none ${className}`}
      aria-hidden="true"
    />
  );
}

export interface ArrowSpec {
  id?: string;
  from?: string;
  to?: string;
  d: string;
  color: string;
  seed: number;
  width?: number;
  dash?: number[];
  head?: { x: number; y: number; angle: number };
  pins?: { x: number; y: number }[];
}

/**
 * Single batched roughjs SVG layer for all messy whiteboard arrows,
 * detective-board spider-web yarn threads & pin anchors.
 * Hovering any connected card highlights its attached threads and fades the rest!
 */
export function RoughBoardScribbles({
  width,
  height,
  arrows,
  hoveredNodeId,
  darkMode = false,
}: {
  width: number;
  height: number;
  arrows: ArrowSpec[];
  hoveredNodeId?: string | null;
  darkMode?: boolean;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.innerHTML = "";
    const rc = rough.svg(svg);

    for (const a of arrows) {
      const strokeColor =
        darkMode && (a.color === "#141413" || a.color === "#18181b")
          ? "#e5e1d8"
          : darkMode && a.color === "#64748b"
            ? "#94a3b8"
            : a.color;

      const isConnected =
        hoveredNodeId && (a.from === hoveredNodeId || a.to === hoveredNodeId);
      const isDimmed = hoveredNodeId && !isConnected;

      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute(
        "style",
        `transition: opacity 0.2s ease, filter 0.2s ease; opacity: ${
          isDimmed ? 0.16 : isConnected ? 1 : darkMode ? 0.78 : 0.88
        };`
      );
      if (isConnected) {
        g.setAttribute("filter", `drop-shadow(0 0 4px ${strokeColor})`);
      }

      const path = rc.path(a.d, {
        seed: a.seed,
        stroke: strokeColor,
        strokeWidth: isConnected ? (a.width ?? 2.2) + 1.3 : a.width ?? 2.2,
        roughness: 1.55,
        bowing: 1.3,
        strokeLineDash: a.dash,
      });
      g.appendChild(path);

      if (a.head) {
        const len = 18;
        const { x, y, angle } = a.head;
        const x1 = x - len * Math.cos(angle - 0.48);
        const y1 = y - len * Math.sin(angle - 0.48);
        const x2 = x - len * Math.cos(angle + 0.48);
        const y2 = y - len * Math.sin(angle + 0.48);
        const headPath = rc.path(`M ${x1} ${y1} L ${x} ${y} L ${x2} ${y2}`, {
          seed: a.seed + 17,
          stroke: strokeColor,
          strokeWidth: (a.width ?? 2.2) * 1.05,
          roughness: 1.3,
        });
        g.appendChild(headPath);
      }

      if (a.pins) {
        for (const p of a.pins) {
          const pin = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          pin.setAttribute("cx", String(p.x));
          pin.setAttribute("cy", String(p.y));
          pin.setAttribute("r", isConnected ? "6.5" : "4.2");
          pin.setAttribute("fill", strokeColor);
          pin.setAttribute("stroke", darkMode ? "#14161b" : "#ffffff");
          pin.setAttribute("stroke-width", "1.6");
          g.appendChild(pin);
        }
      }

      svg.appendChild(g);
    }

    // Extra organic star doodles scattered sparingly
    const stars = [
      { cx: 1470, cy: 1120, r: 10, color: "#dc2626", seed: 901 },
      { cx: 2040, cy: 990, r: 9, color: "#ea580c", seed: 902 },
      { cx: 1930, cy: 1490, r: 11, color: "#16a34a", seed: 903 },
      { cx: 1320, cy: 1750, r: 9, color: "#2563eb", seed: 904 },
    ];
    for (const st of stars) {
      const pts: string[] = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        pts.push(`M ${st.cx} ${st.cy} L ${st.cx + Math.cos(a) * st.r} ${st.cy + Math.sin(a) * st.r}`);
      }
      svg.appendChild(
        rc.path(pts.join(" "), {
          seed: st.seed,
          stroke: st.color,
          strokeWidth: 1.6,
          roughness: 1.2,
        })
      );
    }
  }, [width, height, arrows, hoveredNodeId, darkMode]);

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="absolute inset-0 pointer-events-none"
      aria-hidden="true"
    />
  );
}
