import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminAuth";

export const runtime = "nodejs";

function isPrivateOrLocalHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === "localhost" || h === "::1" || h.endsWith(".local")) return true;
  if (/^127\./.test(h) || /^10\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
  return false;
}

/**
 * Admin-protected URL unfurler with SSRF protection.
 */
export async function POST(req: NextRequest) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  try {
    const { url } = await req.json();
    const rawUrl = String(url ?? "").trim();
    if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
      return NextResponse.json({ error: "Provide a valid http/https URL." }, { status: 400 });
    }
    try {
      const parsed = new URL(rawUrl);
      if (isPrivateOrLocalHost(parsed.hostname)) {
        return NextResponse.json({ error: "Private or loopback URLs are blocked." }, { status: 400 });
      }
    } catch {
      return NextResponse.json({ error: "Invalid URL." }, { status: 400 });
    }

    const lower = rawUrl.toLowerCase();
    let platform: "INSTAGRAM" | "X" | "LINKEDIN" | "WEB" = "WEB";
    let embedUrl: string | undefined;

    if (lower.includes("instagram.com")) {
      platform = "INSTAGRAM";
      const match = rawUrl.match(/instagram\.com\/(?:reel|p|tv)\/([A-Za-z0-9_-]+)/i);
      if (match?.[1]) {
        embedUrl = `https://www.instagram.com/p/${match[1]}/embed`;
      }
    } else if (lower.includes("x.com") || lower.includes("twitter.com")) {
      platform = "X";
    } else if (lower.includes("linkedin.com")) {
      platform = "LINKEDIN";
    }

    let title = "";
    let description = "";
    let image = "";

    // Special fast path for X/Twitter oEmbed
    if (platform === "X") {
      try {
        const oembed = await fetch(
          `https://publish.twitter.com/oembed?url=${encodeURIComponent(rawUrl)}&omit_script=true`,
          { signal: AbortSignal.timeout(5000) }
        );
        if (oembed.ok) {
          const data = await oembed.json();
          const stripped = String(data.html || "")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim();
          title = data.author_name ? `${data.author_name} on X` : "X Post";
          description = stripped.slice(0, 260);
        }
      } catch {
        // Fallback below
      }
    }

    // Generic Open Graph scrape for LinkedIn / Instagram / Web
    if (!title) {
      try {
        const resp = await fetch(rawUrl, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (compatible; KaviBoardBot/1.0; +https://kavi.live)",
          },
          signal: AbortSignal.timeout(5000),
        });
        if (resp.ok) {
          const html = await resp.text();
          const pick = (re: RegExp) => html.match(re)?.[1]?.trim() || "";
          title =
            pick(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i) ||
            pick(/<title[^>]*>([^<]+)<\/title>/i);
          description = pick(
            /<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i
          );
          image = pick(
            /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i
          );
        }
      } catch {
        // Graceful fallback
      }
    }

    return NextResponse.json({
      ok: true,
      url: rawUrl,
      platform,
      embedUrl,
      title:
        title ||
        (platform === "INSTAGRAM"
          ? "Instagram Reel"
          : platform === "LINKEDIN"
            ? "LinkedIn Post"
            : platform === "X"
              ? "X Post"
              : "Link Preview"),
      description:
        description ||
        (platform === "INSTAGRAM"
          ? "Tap to view this reel."
          : platform === "LINKEDIN"
            ? "Shared from LinkedIn."
            : ""),
      image,
    });
  } catch {
    return NextResponse.json({ error: "Unfurl failed." }, { status: 500 });
  }
}
