import { NextRequest, NextResponse } from "next/server";
import { readStoreAsync } from "@/lib/store";
import { checkRateLimitAsync } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

type MascotAction =
  | { type: "zone"; target: "center" | "experience" | "projects" | "blogs" | "photos" | "socials" | "contact"; label: string }
  | { type: "project"; id: string; label: string }
  | { type: "coffee"; label: string }
  | { type: "url"; url: string; label: string }
  | null;

export async function POST(req: NextRequest) {
  const limited = await checkRateLimitAsync(req, "mascot", 20, 60_000);
  if (limited) return limited;
  try {
    const body = await req.json();
    const q = String(body?.question ?? "").trim();
    const lower = q.toLowerCase();
    const store = await readStoreAsync();

    const blogCount = store.entries.filter((e) => e.kind === "BLOG").length;
    const vlogCount = store.entries.filter((e) => e.kind === "VLOG").length;

    let reply = "";
    let action: MascotAction = null;

    // Check custom Q&A facts configured in /admin → Settings & Byte first
    const customHit = (store.siteSettings?.byteCustomQa || []).find(
      (qa) => qa.q && lower.includes(qa.q.toLowerCase())
    );
    if (customHit?.a) {
      return NextResponse.json({ ok: true, reply: customHit.a, action: null });
    }

    if (/waitlist|wakeup|register/.test(lower)) {
      reply =
        "Wakeup is kavya's flagship Developer OS — unifying Projects OS, Control Room & local Machine Control (Tauri + Node SEA sidecar + Ed25519 pairing). The beta waitlist is live right now at wakeup.kavi.live!";
      action = { type: "url", url: "https://wakeup.kavi.live", label: "join waitlist at wakeup.kavi.live ↗" };
    } else if (/coffee|chat|call|meet|book|chandigarh/.test(lower)) {
      reply =
        "grab a coffee? kavya does 15-min virtual chats or real iced coffee in chandigarh. i'll unfold the napkin DM for you right now!";
      action = { type: "coffee", label: "open coffee napkin ☕" };
    } else if (/inthebox|ordermind|freelance|contract|3d/.test(lower)) {
      reply =
        "At InTheBox (Freelance / Contract, May–Jul 2026), kavya built inthebox.co.in with an interactive 3D packaging customizer (+30% client onboarding) and shipped OrderMind — an internal order management platform replacing pen-and-paper workflows.";
      action = { type: "zone", target: "experience", label: "web-pull to Experience wall →" };
    } else if (/devlearn|hackquest|community|mentor|co-?founder/.test(lower)) {
      reply =
        "Kavya co-founded DevLearn (0 → 2,000+ active members in Chandigarh, mentored 150+ students) and interned as Community Manager at HackQuest — co-organizing IRL Co-Learning Camps across Chitkara, Delhi & Rajasthan.";
      action = { type: "zone", target: "experience", label: "see DevLearn & HackQuest →" };
    } else if (/experience|double|hire|role|job|intern|work|resume|cv/.test(lower)) {
      reply =
        "Short answer: yes, he's open to high-impact roles! Most recently Full Stack Developer Intern at The Double (thedouble.ai, Jul–Nov 2026): built AI knowledge retrieval + citations and Razorpay/PayPal marketplace checkout & atomic credit ledgers. Before that: Freelance Engineer at InTheBox, Co-Founder @ DevLearn, and CM Intern @ HackQuest.";
      action = { type: "zone", target: "experience", label: "web-pull to Experience →" };
    } else if (/thedailydev|dailydev|dakhbar|v2|news/.test(lower)) {
      reply =
        "TheDailyDev is v1 (launched · 500+ users, 1K+ posts/day). Dakhbar is v2 — currently UNDER CONSTRUCTION, upgrading to a 384-dim pgvector + FTS + trigram RRF intelligence engine!";
      action = { type: "project", id: "dakhbar", label: "pull to Dakhbar (v2) →" };
    } else if (/syncspace|crdt|drift|webrtc/.test(lower)) {
      const targetId = /drift|webrtc/.test(lower) ? "drift" : "syncspace";
      reply =
        targetId === "drift"
          ? "Drift-Chat is kavya's anonymous P2P WebRTC video/voice chat platform with custom WS signaling, private rooms & STUN/TURN traversal."
          : "SyncSpace is a local-first collaborative workspace built on Yjs CRDTs, IndexedDB (<5ms writes), 0ms ProseMirror keystrokes, and live multiplayer carets.";
      action = { type: "project", id: targetId, label: `show me ${targetId === "drift" ? "Drift-Chat" : "SyncSpace"} →` };
    } else if (/top|5|best|backend|project|build|ship/.test(lower)) {
      reply =
        "Top 5 on the East wall: (1) Wakeup — Developer OS (waitlist open!), (2) TheDailyDev — v1 launched (500+ users), (3) Dakhbar — v2 under construction (pgvector + RRF), (4) SyncSpace — local-first CRDTs, and (5) Drift-Chat — P2P WebRTC. Smaller experiments sit right below!";
      action = { type: "zone", target: "projects", label: "web-pull to Top 5 Projects →" };
    } else if (/blog|vlog|read|write|story|essay/.test(lower)) {
      reply = `${blogCount} verbatim essays (including his 4am unedited A.I essay & 12-chapter Browser Engine guide) plus ${vlogCount} vlog slots live on the corkboard north of home — click any page to open the floating Chapter Book!`;
      action = { type: "zone", target: "blogs", label: "web-pull to Stories →" };
    } else if (/social|reel|linkedin|x\b|twitter|insta/.test(lower)) {
      reply = "Check out @kkavikehnachahtehai Instagram Reels, @goelsahhab posts on X, and LinkedIn (in/coderkavyag) — click any tweet or LinkedIn card to open it straight away!";
      action = { type: "zone", target: "socials", label: "web-pull to Socials →" };
    } else if (/armory|stack|tool|weapon|tech|learn/.test(lower)) {
      reply = "Check out The Armory pegboard near Experience — every weapon shows the exact projects it's deployed in AND where kavya learned it (100xDevs, The Double.AI, Wakeup, docs).";
      action = { type: "zone", target: "experience", label: "see Armory & Stack →" };
    } else if (/note|sticky|sticker|contact|email|dm/.test(lower)) {
      reply = "Slap a sticky note or hand-drawn sticker onto the Public Guest Wall (2 pins per visitor), or fold & toss a private paper airplane straight to kavya's inbox!";
      action = { type: "zone", target: "contact", label: "web-pull to Guest Wall →" };
    } else {
      reply =
        store.siteSettings?.byteGreeting ||
        "woof! i know kavya's full resume (The Double.AI, InTheBox + OrderMind, DevLearn, HackQuest), Wakeup waitlist, projects, blogs, stack & coffee chats. pick a quick prompt below or ask away!";
      action = { type: "zone", target: "projects", label: "web-pull to Projects →" };
    }

    return NextResponse.json({ ok: true, reply, action });
  } catch {
    return NextResponse.json({
      ok: true,
      reply: "woof — dropped my marker! try asking again.",
      action: null,
    });
  }
}
