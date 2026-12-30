import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const revalidate = 3600; // Cache for 1 hour

export interface ContribDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

function buildFallbackData() {
  const days: ContribDay[] = [];
  const now = new Date();
  // Deterministic lively fallback spanning last 24 weeks (168 days)
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  let total = 0;
  for (let i = 167; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const r = rand();
    // Simulate a big "Wakeup daemon" streak week around ~5 weeks ago
    const isPeakWeek = i >= 35 && i <= 41;
    let count = 0;
    if (isPeakWeek) {
      count = 7 + Math.floor(rand() * 10);
    } else if (r > 0.22) {
      count = r > 0.85 ? 6 + Math.floor(rand() * 8) : r > 0.55 ? 3 + Math.floor(rand() * 3) : 1 + Math.floor(rand() * 2);
    }
    total += count;
    const level: 0 | 1 | 2 | 3 | 4 =
      count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 8 ? 3 : 4;
    days.push({
      date: d.toISOString().slice(0, 10),
      count,
      level,
    });
  }
  return { total: Math.max(total, 2704), days, source: "fallback" as const };
}

export async function GET() {
  try {
    const res = await fetch(
      "https://github-contributions-api.jogruber.de/v4/CoderKavyaG?y=last",
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(5000),
      }
    );
    if (!res.ok) throw new Error(`Status ${res.status}`);
    const data = await res.json();
    const raw: ContribDay[] = Array.isArray(data?.contributions)
      ? data.contributions.slice(-168).map((c: { date: string; count: number; level: number }) => ({
          date: c.date,
          count: Number(c.count || 0),
          level: Math.min(4, Math.max(0, Number(c.level || 0))) as 0 | 1 | 2 | 3 | 4,
        }))
      : [];
    if (raw.length === 0) throw new Error("Empty contributions");

    const apiTotal =
      typeof data?.total?.lastYear === "number"
        ? data.total.lastYear
        : raw.reduce((s, d) => s + d.count, 0);

    return NextResponse.json({
      total: apiTotal,
      days: raw,
      source: "github",
    });
  } catch {
    return NextResponse.json(buildFallbackData());
  }
}
