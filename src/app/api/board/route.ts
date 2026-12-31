import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { BoardStore, readStoreAsync, writeStoreAsync } from "@/lib/store";
import { requireAdmin } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = await readStoreAsync();
  // Strip private messages, visitor tracking hashes & poll voter maps from public payload; return only active sponsors
  const { messages: _hidden, ...rest } = store;
  const publicBoard = {
    ...rest,
    guestNotes: (store.guestNotes || [])
      .filter((n) => n.approved !== false)
      .map(({ visitorId: _v, ipHash: _ip, ...clean }) => clean),
    polls: (store.polls || []).map(({ voters: _voters, ...clean }) => clean),
    sponsors: (store.sponsors || []).filter((sp) => sp.active !== false),
  };
  return NextResponse.json(publicBoard, {
    headers: { "Cache-Control": "no-store" },
  });
}

/**
 * Full-board save from /admin studio — strictly fail-closed in production.
 */
export async function PUT(req: NextRequest) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  try {
    const body = (await req.json()) as Partial<BoardStore>;
    const current = await readStoreAsync();
    const next: BoardStore = {
      ...current,
      ...body,
      // Always preserve existing messages unless explicitly updated via /api/admin/data
      messages: Array.isArray(body.messages) ? body.messages : current.messages,
    };
    await writeStoreAsync(next);
    revalidatePath("/");
    return NextResponse.json(
      { ok: true, store: next },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "READ_ONLY_RUNTIME") {
      return NextResponse.json(
        { error: "Storage is read-only — configure UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN." },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Invalid board payload." }, { status: 400 });
  }
}
