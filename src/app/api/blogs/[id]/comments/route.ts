import { NextRequest, NextResponse } from "next/server";
import { mutateBoardState, readStoreAsync } from "@/lib/store";
import { requireAdmin } from "@/lib/adminAuth";
import { checkRateLimitAsync } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const visitorId = (req.nextUrl.searchParams.get("visitorId") || "").trim();
  const store = await readStoreAsync();
  const entry = store.entries.find((e) => e.id === id);
  if (!entry) {
    return NextResponse.json({ error: "Entry not found" }, { status: 404 });
  }
  const likedBy: string[] = Array.isArray((entry as any).likedBy)
    ? (entry as any).likedBy
    : [];
  const likes = likedBy.length;
  return NextResponse.json(
    {
      likes,
      liked: Boolean(visitorId && likedBy.includes(visitorId)),
      comments: entry.initialComments ?? [],
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const limited = await checkRateLimitAsync(req, "comments", 20, 60_000);
  if (limited) return limited;
  try {
    const { id } = await context.params;
    const body = await req.json();

    const { result } = await mutateBoardState((store) => {
      const idx = store.entries.findIndex((e) => e.id === id);
      if (idx === -1) {
        return { status: 404, payload: { error: "Entry not found" } };
      }

      const entry = store.entries[idx] as any;
      if (!Array.isArray(entry.likedBy)) entry.likedBy = [];

      if (body.action === "like") {
        const visitorId = String(body.visitorId || "").trim().slice(0, 64);
        if (!visitorId) {
          return { status: 400, payload: { error: "Missing visitorId for like" } };
        }
        const already = entry.likedBy.includes(visitorId);
        if (already) {
          entry.likedBy = entry.likedBy.filter((v: string) => v !== visitorId);
        } else {
          entry.likedBy.push(visitorId);
        }
        entry.initialLikes = entry.likedBy.length;
        store.entries[idx] = entry;
        return {
          status: 200,
          payload: {
            ok: true,
            likes: entry.likedBy.length,
            liked: !already,
            comments: entry.initialComments ?? [],
          },
        };
      }

      // Unlimited comments allowed per visitor using their permanent identity + avatar
      const text = String(body.text ?? "").trim().slice(0, 1200);
      const author = String(body.author ?? "Reader_01").trim().slice(0, 60);
      const avatar = body.avatar ? String(body.avatar).trim().slice(0, 260) : undefined;
      if (!text) {
        return { status: 400, payload: { error: "Comment cannot be empty" } };
      }
      entry.initialComments = [
        ...(entry.initialComments ?? []),
        {
          id: `c_${Date.now()}`,
          author,
          avatar,
          text,
          date: new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
          }),
        },
      ];
      store.entries[idx] = entry;
      return {
        status: 200,
        payload: {
          ok: true,
          likes: entry.likedBy.length,
          comments: entry.initialComments,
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
        { error: "Comments are read-only until Upstash Redis is configured." },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  try {
    const { id } = await context.params;
    const { searchParams } = new URL(req.url);
    const commentId = searchParams.get("commentId");
    const { result } = await mutateBoardState((store) => {
      const idx = store.entries.findIndex((e) => e.id === id);
      if (idx === -1) return { status: 404, payload: { error: "Entry not found" } };
      store.entries[idx].initialComments = (
        store.entries[idx].initialComments ?? []
      ).filter((c) => c.id !== commentId);
      return {
        status: 200,
        payload: { ok: true, comments: store.entries[idx].initialComments },
      };
    });
    return NextResponse.json(result.payload, {
      status: result.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "READ_ONLY_RUNTIME") {
      return NextResponse.json({ error: "Storage is read-only." }, { status: 503 });
    }
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
