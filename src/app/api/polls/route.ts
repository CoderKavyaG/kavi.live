import { NextRequest, NextResponse } from "next/server";
import { createDefaultPolls, mutateBoardState, readStoreAsync } from "@/lib/store";
import { requireAdmin } from "@/lib/adminAuth";
import { checkRateLimitAsync } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

function sanitizePolls(polls: ReturnType<typeof createDefaultPolls>, visitorId?: string) {
  return polls.map((p) => ({
    id: p.id,
    question: p.question,
    accent: p.accent,
    options: p.options,
    myVote: visitorId && p.voters ? p.voters[visitorId] || null : null,
    totalVotes: p.options.reduce((sum, o) => sum + (o.votes || 0), 0),
  }));
}

export async function GET(req: NextRequest) {
  const visitorId = req.nextUrl.searchParams.get("visitorId") || undefined;
  const store = await readStoreAsync();
  const polls = store.polls?.length ? store.polls : createDefaultPolls();
  return NextResponse.json(
    {
      polls: sanitizePolls(polls, visitorId),
      totalVotes: polls.reduce(
        (acc, p) => acc + p.options.reduce((s, o) => s + (o.votes || 0), 0),
        0
      ),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const limited = await checkRateLimitAsync(req, "polls", 20, 60_000);
  if (limited) return limited;
  try {
    const body = await req.json();
    const { pollId, optionId, visitorId } = body || {};
    if (!pollId || !optionId || !visitorId) {
      return NextResponse.json(
        { error: "Missing pollId, optionId, or visitorId" },
        { status: 400 }
      );
    }

    const { result } = await mutateBoardState((store) => {
      if (!store.polls || store.polls.length === 0) {
        store.polls = createDefaultPolls();
      }
      const poll = store.polls.find((p) => p.id === pollId);
      if (!poll) return { status: 404, payload: { error: "Poll not found" } };
      const opt = poll.options.find((o) => o.id === optionId);
      if (!opt) return { status: 404, payload: { error: "Option not found" } };

      poll.voters = poll.voters || {};
      if (poll.voters[visitorId]) {
        return {
          status: 409,
          payload: {
            error: "Already voted in this poll!",
            polls: sanitizePolls(store.polls, visitorId),
          },
        };
      }

      poll.voters[visitorId] = optionId;
      opt.votes = (opt.votes || 0) + 1;
      return {
        status: 200,
        payload: {
          ok: true,
          polls: sanitizePolls(store.polls, visitorId),
          totalVotes: store.polls.reduce(
            (acc, p) => acc + p.options.reduce((s, o) => s + (o.votes || 0), 0),
            0
          ),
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
        { error: "Polls are read-only until Upstash Redis is configured." },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}

export async function PUT(req: NextRequest) {
  const blocked = await requireAdmin();
  if (blocked) return blocked;
  try {
    const body = await req.json();
    if (!Array.isArray(body?.polls)) {
      return NextResponse.json({ error: "Expected polls array." }, { status: 400 });
    }
    const { store } = await mutateBoardState((s) => {
      s.polls = body.polls;
    });
    return NextResponse.json(
      { ok: true, polls: store.polls },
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
      s.polls = (s.polls || []).filter((p) => p.id !== id);
    });
    return NextResponse.json(
      { ok: true, polls: store.polls },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    if (err instanceof Error && err.message === "READ_ONLY_RUNTIME") {
      return NextResponse.json({ error: "Storage is read-only." }, { status: 503 });
    }
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}
