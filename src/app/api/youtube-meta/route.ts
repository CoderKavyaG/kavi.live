import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";

export const runtime = "nodejs";

function extractYouTubeId(input: string): string | null {
  const s = (input || "").trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/i,
    /[?&]v=([A-Za-z0-9_-]{11})/i,
  ];
  for (const re of patterns) {
    const m = s.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

/**
 * Fetches real YouTube video ID, title, author, and high-res thumbnail via oEmbed.
 */
export async function POST(req: NextRequest) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  try {
    const body = await req.json();
    const raw = String(body?.url || "").trim();
    const youtubeId = extractYouTubeId(raw);
    if (!youtubeId) {
      return NextResponse.json(
        { error: "Could not find a valid YouTube video ID in that URL." },
        { status: 400 }
      );
    }

    const watchUrl = `https://www.youtube.com/watch?v=${youtubeId}`;
    let title = "";
    let author = "";
    let aspect: "16:9" | "9:16" = /\/shorts\//i.test(raw) ? "9:16" : "16:9";

    try {
      const resp = await fetch(
        `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`,
        { signal: AbortSignal.timeout(5000) }
      );
      if (resp.ok) {
        const data = await resp.json();
        title = String(data.title || "").trim();
        author = String(data.author_name || "").trim();
        if (data.height && data.width && Number(data.height) > Number(data.width)) {
          aspect = "9:16";
        }
      }
    } catch {
      // Fallback to ID + standard thumbnail
    }

    const thumbnailSrc = `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`;
    return NextResponse.json({
      ok: true,
      youtubeId,
      title: title || `YouTube Video (${youtubeId})`,
      author,
      aspect,
      thumbnailSrc,
      watchUrl,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch YouTube metadata." }, { status: 500 });
  }
}
