import { NextRequest, NextResponse } from "next/server";
import { mutateBoardState, readStoreAsync } from "@/lib/store";
import { requireAdmin } from "@/lib/adminAuth";
import { checkRateLimitAsync } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function GET() {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  const store = await readStoreAsync();
  return NextResponse.json(
    { messages: store.messages },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const limited = await checkRateLimitAsync(req, "messages", 6, 60_000);
  if (limited) return limited;
  try {
    const body = await req.json();
    const name = String(body?.name ?? "").trim().slice(0, 120);
    const contact = String(body?.contact ?? "").trim().slice(0, 160);
    const message = String(body?.message ?? "").trim().slice(0, 2000);
    const tag = body?.tag ? String(body.tag).trim().slice(0, 32) : "NOTE";
    const vibe = body?.vibe ? String(body.vibe).trim().slice(0, 48) : undefined;

    if (!name || !contact || !message) {
      return NextResponse.json(
        { error: "Please fill in your name, email/handle, and message." },
        { status: 400 }
      );
    }

    const record = {
      id: `msg_${Date.now()}`,
      name,
      contact,
      message,
      tag,
      vibe,
      createdAt: new Date().toISOString(),
      read: false,
    };

    await mutateBoardState((store) => {
      store.messages.unshift(record);
    });

    return NextResponse.json(
      { ok: true, id: record.id },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "READ_ONLY_RUNTIME") {
      return NextResponse.json(
        { error: "Inbox storage is read-only on this deployment until Upstash Redis is configured." },
        { status: 503 }
      );
    }
    if (err instanceof Error && err.message === "LOCK_TIMEOUT") {
      return NextResponse.json(
        { error: "Board is busy — please retry in a second." },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  try {
    const body = await req.json();
    const id = String(body?.id || "");
    const read = Boolean(body?.read);
    const { store } = await mutateBoardState((s) => {
      s.messages = (s.messages || []).map((m) => (m.id === id ? { ...m, read } : m));
    });
    return NextResponse.json(
      { ok: true, messages: store.messages },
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
      s.messages = (s.messages || []).filter((m) => m.id !== id);
    });
    return NextResponse.json(
      { ok: true, messages: store.messages },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "READ_ONLY_RUNTIME") {
      return NextResponse.json({ error: "Storage is read-only." }, { status: 503 });
    }
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
