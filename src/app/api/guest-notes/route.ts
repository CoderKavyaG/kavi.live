import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { mutateBoardState, readStoreAsync } from "@/lib/store";
import { requireAdmin } from "@/lib/adminAuth";
import { checkRateLimitAsync } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const DEFAULT_MAX_PINS = 2;

const ALLOWED_STICKERS = new Set([
  "coffee",
  "rocket",
  "hundred",
  "duck",
  "star",
  "lightning",
  "bug",
  "heart",
]);

const PROFANITY_REGEX =
  /\b(fuck|shit|bitch|asshole|cunt|nigger|nigga|faggot|retard|slut|whore|dickhead|motherfucker|bastard|chutiya|madarchod|behenchod|bhosdike|randi|gandu|harami|kamina)\b/i;

const LINK_SPAM_REGEX =
  /(https?:\/\/|www\.|[a-z0-9-]+\.(com|net|org|io|xyz|ru|cn|gg|ly|me|co|info|biz)\b)/i;

const HTML_XSS_REGEX = /(<[^>]*>|javascript:|onerror\s*=|onload\s*=|<script)/i;

function getClientIpHash(req: NextRequest): string | null {
  const raw =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "";
  if (!raw || raw === "127.0.0.1" || raw === "::1" || raw === "::ffff:127.0.0.1") {
    return null;
  }
  return crypto.createHash("sha256").update(`kavi:${raw}`).digest("hex").slice(0, 16);
}

function countVisitorPins(
  notes: { visitorId?: string; ipHash?: string }[],
  visitorId: string,
  ipHash: string | null
): number {
  return notes.filter((n) => {
    if (!n.visitorId && !n.ipHash) return false;
    const matchId = Boolean(visitorId && n.visitorId && n.visitorId === visitorId);
    const matchIp = Boolean(ipHash && n.ipHash && n.ipHash === ipHash);
    return matchId || matchIp;
  }).length;
}

function moderateText(text: string, label: string, extraBlocked: string[] = []): string | null {
  if (!text) return null;
  if (HTML_XSS_REGEX.test(text)) {
    return "nice try, no HTML or script tags on my whiteboard!";
  }
  if (LINK_SPAM_REGEX.test(text)) {
    return "no external links on the public wall — keep it clean & human!";
  }
  if (PROFANITY_REGEX.test(text)) {
    return `whoa, easy with the marker — keep ${label} friendly for everyone!`;
  }
  const lower = text.toLowerCase();
  if (extraBlocked.some((w) => w && lower.includes(w.toLowerCase()))) {
    return `whoa, easy with the marker — keep ${label} friendly for everyone!`;
  }
  if (/(.)\1{9,}/.test(text)) {
    return "that looks like keyboard-smash spam — write something real!";
  }
  return null;
}

function stripPublicNotes<T extends { visitorId?: string; ipHash?: string }>(notes: T[]) {
  return notes.map(({ visitorId: _v, ipHash: _ip, ...clean }) => clean);
}

export async function GET(req: NextRequest) {
  const store = await readStoreAsync();
  const maxPins = store.siteSettings?.pinLimit ?? DEFAULT_MAX_PINS;
  const { searchParams } = new URL(req.url);
  const visitorId = (searchParams.get("visitorId") || "").trim().slice(0, 64);
  const includeAll = searchParams.get("all") === "1";
  const ipHash = getClientIpHash(req);
  const allNotes = store.guestNotes || [];
  const used = countVisitorPins(allNotes, visitorId, ipHash);
  const remainingPins = Math.max(0, maxPins - used);

  if (includeAll) {
    const blocked = await requireAdmin();
    if (!blocked) {
      return NextResponse.json(
        { guestNotes: allNotes, remainingPins, maxPins },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
  }

  const visible = allNotes.filter((n) => {
    if (n.approved !== false) return true;
    return Boolean(visitorId && n.visitorId && n.visitorId === visitorId);
  });

  return NextResponse.json(
    { guestNotes: stripPublicNotes(visible), remainingPins, maxPins },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const limited = await checkRateLimitAsync(req, "guest-notes", 8, 60_000);
  if (limited) return limited;
  try {
    const body = await req.json();
    const author = String(body?.author ?? "anon").trim().slice(0, 48) || "anon";
    const text = String(body?.text ?? "").trim().slice(0, 240);
    const stamp = String(body?.stamp ?? "JUST SAYING HI").trim().slice(0, 24);
    const color = String(body?.color ?? "#fef08a");
    const rawSticker = body?.stickerId ? String(body.stickerId) : undefined;
    const stickerId = rawSticker && ALLOWED_STICKERS.has(rawSticker) ? rawSticker : undefined;
    const visitorId = String(body?.visitorId ?? "").trim().slice(0, 64);
    const ipHash = getClientIpHash(req);

    if (!text && !stickerId) {
      return NextResponse.json(
        { error: "write a quick note or pick a sticker first!" },
        { status: 400 }
      );
    }
    if (text && text.length < 3 && !stickerId) {
      return NextResponse.json(
        { error: "too short — write at least 3 characters (or slap a solo sticker)!" },
        { status: 400 }
      );
    }
    if (text && text.length < 3 && stickerId) {
      return NextResponse.json(
        { error: "write a real 3+ char note or use 'slap solo →' for a sticker!" },
        { status: 400 }
      );
    }

    const { result } = await mutateBoardState((store) => {
      const maxPins = store.siteSettings?.pinLimit ?? DEFAULT_MAX_PINS;
      const extraBlocked = store.siteSettings?.blockedWords || [];

      const authorErr = moderateText(author, "your name", extraBlocked);
      if (authorErr) return { status: 400, payload: { error: authorErr } };

      const textErr = moderateText(text, "the note", extraBlocked);
      if (textErr) return { status: 400, payload: { error: textErr } };

      const existing = store.guestNotes || [];
      const used = countVisitorPins(existing, visitorId, ipHash);
      if (used >= maxPins) {
        return {
          status: 429,
          payload: {
            error: `easy there, Picasso! you've used all ${maxPins}/${maxPins} public pins on this wall.`,
            remainingPins: 0,
          },
        };
      }

      const idx = existing.length;
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const jitterX = Math.floor(((Date.now() % 73) - 36) * 0.85);
      const jitterY = Math.floor(((Date.now() % 53) - 26) * 0.75);

      const note = {
        id: `gn_${Date.now()}`,
        author,
        text,
        stamp: !text && stickerId ? "STICKER" : stamp,
        color,
        stickerId,
        visitorId: visitorId || undefined,
        ipHash: ipHash || undefined,
        approved: false,
        x: 3330 + col * 195 + jitterX,
        y: 3815 + row * 145 + jitterY,
        rotate: Number((((Date.now() % 11) - 5) * 1.1).toFixed(1)),
        createdAt: new Date().toISOString(),
      };

      store.guestNotes = [note, ...existing];
      const visibleForAuthor = store.guestNotes.filter(
        (n) => n.approved !== false || (visitorId && n.visitorId === visitorId)
      );

      return {
        status: 200,
        payload: {
          ok: true,
          note: { ...note, visitorId: undefined, ipHash: undefined },
          guestNotes: stripPublicNotes(visibleForAuthor),
          remainingPins: Math.max(0, maxPins - (used + 1)),
          maxPins,
          pendingApproval: true,
        },
      };
    });

    return NextResponse.json(result.payload, {
      status: result.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "READ_ONLY_RUNTIME") {
      return NextResponse.json(
        { error: "Guest wall is read-only until Upstash Redis is configured." },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Could not pin sticky note." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  try {
    const body = await req.json();
    const id = String(body?.id || "");
    const approved = Boolean(body?.approved);
    const { store } = await mutateBoardState((s) => {
      s.guestNotes = (s.guestNotes || []).map((n) =>
        n.id === id ? { ...n, approved } : n
      );
    });
    return NextResponse.json(
      { ok: true, guestNotes: store.guestNotes },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "READ_ONLY_RUNTIME") {
      return NextResponse.json({ error: "Storage is read-only." }, { status: 503 });
    }
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const { store } = await mutateBoardState((s) => {
      s.guestNotes = (s.guestNotes || []).filter((n) => n.id !== id);
    });
    return NextResponse.json(
      { ok: true, guestNotes: stripPublicNotes(store.guestNotes) },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "READ_ONLY_RUNTIME") {
      return NextResponse.json({ error: "Storage is read-only." }, { status: 503 });
    }
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
