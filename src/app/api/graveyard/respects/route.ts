import { NextRequest, NextResponse } from "next/server";
import { createDefaultGraveyard, mutateBoardState } from "@/lib/store";
import { checkRateLimitAsync } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const limited = await checkRateLimitAsync(req, "graveyard-respects", 20, 60_000);
  if (limited) return limited;
  try {
    const body = await req.json();
    const id = String(body?.id || "");
    if (!id) {
      return NextResponse.json({ error: "Missing graveyard id" }, { status: 400 });
    }

    const { result } = await mutateBoardState((store) => {
      if (!store.graveyard || store.graveyard.length === 0) {
        store.graveyard = createDefaultGraveyard();
      }
      const item = store.graveyard.find((g) => g.id === id);
      if (!item) return { status: 404, payload: { error: "Tombstone not found" } };

      item.respects = (item.respects || 0) + 1;
      return {
        status: 200,
        payload: {
          ok: true,
          id: item.id,
          respects: item.respects,
          graveyard: store.graveyard,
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
        { error: "Respects counter is read-only until Upstash Redis is configured." },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
