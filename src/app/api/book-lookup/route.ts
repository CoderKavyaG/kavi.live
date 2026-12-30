import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

/**
 * Admin-protected book metadata & real cover lookup.
 * Uses Open Library Search API (free, no key) with Google Books fallback.
 */
export async function GET(req: NextRequest) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;

  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (!q || q.length < 2) {
    return NextResponse.json({ error: "Enter a book title to search." }, { status: 400 });
  }

  // 1. Open Library (free, reliable covers)
  try {
    const olRes = await fetch(
      `https://openlibrary.org/search.json?title=${encodeURIComponent(q)}&limit=5&fields=key,title,author_name,subject,cover_i,first_publish_year,first_sentence`,
      { signal: AbortSignal.timeout(7000) }
    );
    if (olRes.ok) {
      const data = await olRes.json();
      const docs: any[] = Array.isArray(data?.docs) ? data.docs : [];
      const best = docs.find((d) => d.cover_i) || docs[0];
      if (best) {
        const subject = Array.isArray(best.subject)
          ? String(best.subject.find((s: string) => s.length < 24) || best.subject[0] || "BOOK")
          : "BOOK";
        const sentence = Array.isArray(best.first_sentence)
          ? best.first_sentence[0]
          : typeof best.first_sentence === "string"
            ? best.first_sentence
            : "";
        return NextResponse.json({
          ok: true,
          source: "openlibrary",
          book: {
            title: String(best.title || q),
            author: Array.isArray(best.author_name) ? best.author_name[0] || "Unknown" : "Unknown",
            category: subject.toUpperCase().slice(0, 20),
            takeaway: sentence
              ? String(sentence).slice(0, 180)
              : best.first_publish_year
                ? `First published in ${best.first_publish_year}.`
                : "",
            coverUrl: best.cover_i
              ? `https://covers.openlibrary.org/b/id/${best.cover_i}-M.jpg`
              : "",
          },
        });
      }
    }
  } catch {
    // Fall through to Google Books
  }

  // 2. Google Books fallback (no key required for basic search)
  try {
    const gbRes = await fetch(
      `https://www.googleapis.com/books/v1/volumes?q=intitle:${encodeURIComponent(q)}&maxResults=5`,
      { signal: AbortSignal.timeout(7000) }
    );
    if (gbRes.ok) {
      const data = await gbRes.json();
      const items: any[] = Array.isArray(data?.items) ? data.items : [];
      const best =
        items.find((it) => it?.volumeInfo?.imageLinks?.thumbnail) || items[0];
      if (best?.volumeInfo) {
        const v = best.volumeInfo;
        const thumb = String(
          v.imageLinks?.thumbnail || v.imageLinks?.smallThumbnail || ""
        ).replace(/^http:/, "https:");
        const desc = String(v.description || "").replace(/<[^>]+>/g, "").trim();
        return NextResponse.json({
          ok: true,
          source: "googlebooks",
          book: {
            title: String(v.title || q),
            author: Array.isArray(v.authors) ? v.authors[0] || "Unknown" : "Unknown",
            category: Array.isArray(v.categories)
              ? String(v.categories[0] || "BOOK").toUpperCase().slice(0, 20)
              : "BOOK",
            takeaway: desc.slice(0, 180),
            coverUrl: thumb,
          },
        });
      }
    }
  } catch {
    // Graceful error below
  }

  return NextResponse.json(
    { error: `No book found matching "${q}".` },
    { status: 404 }
  );
}
