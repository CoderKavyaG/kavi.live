import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { mutateBoardState, readStoreAsync } from "@/lib/store";
import { requireAdmin } from "@/lib/adminAuth";

export const dynamic = "force-dynamic";

export async function GET() {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  const store = await readStoreAsync();
  return NextResponse.json(store, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  try {
    const body = await req.json();
    const { store } = await mutateBoardState((s) => {
      if (body.type === "message_read") {
        s.messages = s.messages.map((m) =>
          m.id === body.id ? { ...m, read: Boolean(body.read) } : m
        );
      }
    });
    revalidatePath("/");
    return NextResponse.json({ ok: true, store }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof Error && err.message === "READ_ONLY_RUNTIME") {
      return NextResponse.json({ error: "Storage is read-only." }, { status: 503 });
    }
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  try {
    const body = await req.json();
    const { store } = await mutateBoardState((s) => {
      if (body.type === "message_read") {
        s.messages = s.messages.map((m) =>
          m.id === body.id ? { ...m, read: Boolean(body.read) } : m
        );
      }
    });
    return NextResponse.json({ ok: true, store }, { headers: { "Cache-Control": "no-store" } });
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
    const type = searchParams.get("type");
    const id = searchParams.get("id");
    const { store } = await mutateBoardState((s) => {
      if (type === "message") s.messages = s.messages.filter((m) => m.id !== id);
      if (type === "project") s.projects = s.projects.filter((p) => p.id !== id);
      if (type === "entry") s.entries = s.entries.filter((e) => e.id !== id);
      if (type === "experience") s.experience = s.experience.filter((x) => x.id !== id);
      if (type === "polaroid") s.polaroids = s.polaroids.filter((p) => p.id !== id);
      if (type === "social") s.socials = s.socials.filter((x) => x.id !== id);
      if (type === "widget") s.widgets = s.widgets.filter((w) => w.id !== id);
    });
    revalidatePath("/");
    return NextResponse.json({ ok: true, store }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    if (err instanceof Error && err.message === "READ_ONLY_RUNTIME") {
      return NextResponse.json({ error: "Storage is read-only." }, { status: 503 });
    }
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
