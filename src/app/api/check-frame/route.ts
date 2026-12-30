import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

/**
 * Checks whether an external URL allows being embedded inside an <iframe>
 * by inspecting X-Frame-Options and Content-Security-Policy frame-ancestors.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const url = searchParams.get("url") || "";
  if (!/^https?:\/\//i.test(url)) {
    return NextResponse.json({ embeddable: false, reason: "invalid_url" });
  }

  try {
    const res = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(4000),
      headers: { "User-Agent": "Mozilla/5.0 (compatible; KaviBoard/1.0)" },
    });

    const xfo = (res.headers.get("x-frame-options") || "").toLowerCase();
    const csp = (res.headers.get("content-security-policy") || "").toLowerCase();

    const blockedByXfo = xfo.includes("deny") || xfo.includes("sameorigin");
    const blockedByCsp =
      csp.includes("frame-ancestors 'none'") ||
      csp.includes("frame-ancestors 'self'") ||
      /frame-ancestors\s+[^;]*'none'/.test(csp);

    return NextResponse.json({
      embeddable: !(blockedByXfo || blockedByCsp),
      xfo: xfo || null,
      status: res.status,
    });
  } catch {
    // If HEAD fails or times out, let client offer clean fallback
    return NextResponse.json({ embeddable: false, reason: "unreachable" });
  }
}
