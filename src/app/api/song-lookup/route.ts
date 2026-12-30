import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

/**
 * Admin-protected song metadata, real album art & 30s audio preview lookup.
 * Uses iTunes Search API (free, no API key required).
 */
export async function GET(req: NextRequest) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;

  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (!q || q.length < 2) {
    return NextResponse.json({ error: "Enter a song name to search." }, { status: 400 });
  }

  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=5`,
      { signal: AbortSignal.timeout(7000) }
    );
    if (!res.ok) {
      return NextResponse.json({ error: `iTunes HTTP ${res.status}` }, { status: 502 });
    }
    const data = await res.json();
    const results: any[] = Array.isArray(data?.results) ? data.results : [];
    const best = results.find((r) => r.previewUrl && r.artworkUrl100) || results[0];
    if (!best) {
      return NextResponse.json({ error: `No song found matching "${q}".` }, { status: 404 });
    }

    const coverArt = String(best.artworkUrl100 || "").replace(/100x100bb/, "600x600bb");

    return NextResponse.json({
      ok: true,
      track: {
        title: String(best.trackName || q),
        artist: String(best.artistName || "Unknown"),
        durationSec: 30,
        audioUrl: String(best.previewUrl || ""),
        coverArt,
      },
    });
  } catch {
    return NextResponse.json({ error: "Song lookup failed." }, { status: 502 });
  }
}
