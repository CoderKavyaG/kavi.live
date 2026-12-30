import { NextRequest, NextResponse } from "next/server";
import { readStoreAsync } from "@/lib/store";
import { checkRateLimitAsync } from "@/lib/rateLimit";
import { deriveArmoryFromStore } from "@/lib/deriveArmory";

export const dynamic = "force-dynamic";

type MascotZone =
  | "center"
  | "experience"
  | "projects"
  | "graveyard"
  | "blogs"
  | "photos"
  | "socials"
  | "contact";

type MascotAction =
  | { type: "zone"; target: MascotZone; label: string }
  | { type: "project"; id: string; label: string }
  | { type: "coffee"; label: string }
  | { type: "url"; url: string; label: string }
  | null;

function pick<T>(arr: T[], seed: string): T {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return arr[h % arr.length];
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

export async function POST(req: NextRequest) {
  const limited = await checkRateLimitAsync(req, "mascot", 30, 60_000);
  if (limited) return limited;

  try {
    const body = await req.json();
    const q = String(body?.question ?? "").trim();
    const lower = q.toLowerCase();
    const tokens = tokenize(lower);
    const store = await readStoreAsync();

    const projects = store.projects || [];
    const graveyard = (store.graveyard || []).filter((g) => !g.isDraft);
    const blogs = (store.entries || []).filter((e) => e.kind === "BLOG");
    const vlogs = (store.entries || []).filter((e) => e.kind === "VLOG");
    const books = store.bookshelf || [];
    const tracks = store.tracks || [];
    const folders = store.lifeFolders || [];
    const armory = deriveArmoryFromStore({
      projects: store.projects,
      experience: store.experience,
      graveyard: store.graveyard,
    });

    // 1. Custom Q&A facts configured in /admin → Settings & Byte
    const customHit = (store.siteSettings?.byteCustomQa || []).find(
      (qa) => qa.q && lower.includes(qa.q.toLowerCase())
    );
    if (customHit?.a) {
      return NextResponse.json({ ok: true, reply: customHit.a, action: null });
    }

    let reply = "";
    let action: MascotAction = null;

    // 2. Greetings & playful small talk
    if (/^(hi+|hello+|hey+|yo+|sup+|hola|namaste|heyy+)(\s+(there|byte|woof|buddy|pup|dog))?\b[!.?]*$/i.test(lower)) {
      reply = pick(
        [
          "woof! hey there! i'm Byte — kavya's whiteboard dog. ask me about any project, his internships, what he's reading, or what's spinning on the turntable!",
          "arf! welcome to kavi.live! want the tour? try asking about Wakeup, the spooky graveyard, or his books!",
          "hey! *wags tail* i know all the lore on this board — shipped apps, failed experiments, blogs, DHH tracks, or how to grab a coffee with kavya.",
        ],
        lower + Date.now()
      );
      action = { type: "zone", target: "projects", label: "show me shipped builds →" };
    } else if (/how are you|how r u|how's it going|what's up|wassup/.test(lower)) {
      reply = pick(
        [
          "living my best dry-erase life! guarding 4 flagship apps, 5 tombstones, and a very loud vinyl turntable. how about you?",
          "tail wagging at 60fps! just chewing on a marker cap while kavya ships code. what can i fetch for you?",
        ],
        lower + Date.now()
      );
      action = null;
    } else if (/who are you|your name|what are you|byte|good boy|good dog|woof|bark|arf/.test(lower)) {
      reply = pick(
        [
          "woof! i'm Byte, kavya's hand-drawn studio pup. i read straight from his live board database — so if he adds a book, project, or vlog, i know it instantly!",
          "good boy confirmed! *ears perk up* i live on the bottom-right corner of kavi.live and fetch answers straight from kavya's real builds.",
        ],
        lower + Date.now()
      );
      action = null;
    } else if (/thank|thx|ty\b|awesome|cool|nice|love this|great site|amazing/.test(lower)) {
      reply = pick(
        [
          "arf! glad you're digging it! feel free to leave a sticky note on the guest wall so kavya sees you stopped by!",
          "you're welcome! *drops marker happily* want to drop a quick note or vote in one of the polls before you head out?",
        ],
        lower + Date.now()
      );
      action = { type: "zone", target: "contact", label: "drop a sticky note →" };
    } else if (/bye|goodbye|see ya|cya|later/.test(lower)) {
      reply = "woof! safe travels across the internet — come back anytime, the whiteboard's always changing!";
      action = null;
    } else if (/joke|funny|laugh|bored/.test(lower)) {
      reply = pick(
        [
          "why did the developer go broke? because he used up all his cache! ...okay i'll stick to fetching projects.",
          "a SQL query walks into a bar, sees two tables, and asks: 'can i join you?' *barks nervously*",
          "there are 10 types of people on this whiteboard: those who read binary and those who click the lightbulb.",
        ],
        lower + Date.now()
      );
      action = null;
    }

    // 3. Direct match against ANY live project by title/id
    else if (projects.some((p) => lower.includes(p.id.toLowerCase()) || lower.includes(String(p.title || "").toLowerCase()))) {
      const p = projects.find(
        (x) => lower.includes(x.id.toLowerCase()) || lower.includes(String(x.title || "").toLowerCase())
      )!;
      const pa = p as any;
      const stack = (pa.engineeringNote?.stack || pa.techStack || []).slice(0, 5).join(", ");
      reply = `${p.title} (${p.status || "LIVE"}): ${p.summary || p.scribbleNote || "One of kavya's flagship builds."}${stack ? ` Stack: ${stack}.` : ""}${p.url ? ` Live at ${p.url.replace(/^https?:\/\//, "")}.` : ""}`;
      action = { type: "project", id: p.id, label: `open ${p.title} →` };
    }

    // 4. Direct match against ANY live graveyard stone by name/id
    else if (
      graveyard.some(
        (g) =>
          lower.includes(g.id.toLowerCase().replace(/^rip-/, "")) ||
          lower.includes(String(g.name || "").toLowerCase())
      )
    ) {
      const g = graveyard.find(
        (x) =>
          lower.includes(x.id.toLowerCase().replace(/^rip-/, "")) ||
          lower.includes(String(x.name || "").toLowerCase())
      )!;
      const why = g.journey?.failure || g.journey?.lesson || g.journey?.spark || "Paused while focusing on flagship builds.";
      reply = `RIP ${g.name} (${g.status}): ${why}`;
      action = { type: "zone", target: "graveyard", label: "visit the graveyard →" };
    }

    // 5. About Kavya / Location / Contact / Status
    else if (/who is kavya|about kavya|about him|kavi\b|where.*from|city|college|student|grad|status|available/.test(lower)) {
      reply = `${store.profile.introNote}${store.profile.statusTag ? ` Current status: ${store.profile.statusTag}.` : ""} Based in Chandigarh, India — email him at ${store.profile.email}.`;
      action = { type: "zone", target: "center", label: "back to home →" };
    }

    // 6. Dark mode / theme / lightbulb / navigation help
    else if (/dark|light|theme|bulb|mode|lamp|switch/.test(lower)) {
      reply = "look for the little dangling lightbulb right next to kavya's intro note at Home — pull the red cord to flip between Whiteboard (light) and Chalkboard (dark)!";
      action = { type: "zone", target: "center", label: "go pull the lightbulb →" };
    } else if (/how to use|help|guide|navigate|zoom|drag|pan|map/.test(lower)) {
      reply = "drag anywhere to pan around this giant 2D whiteboard, scroll/pinch to zoom, click any marker-tray button at bottom-left to spider-web-pull to a zone, or click 'full map' top-right to see everything at once!";
      action = { type: "zone", target: "center", label: "center on home →" };
    }

    // 7. Coffee chat / booking (require "book a call/chat/coffee/slot" so "books" hits Bookshelf!)
    else if (/\b(coffee|chat|call|meet|schedule|chandigarh)\b|\bbook\s+(a\s+)?(call|chat|coffee|time|slot|meeting)\b/.test(lower)) {
      reply = "grab a coffee? kavya does 15-min virtual chats or real iced coffee in chandigarh. i'll unfold the thermal receipt DM for you right now!";
      action = { type: "coffee", label: "open coffee receipt ☕" };
    }

    // 8. Graveyard / failed / dead / paused projects
    else if (/graveyard|rip|dead|fail|killed|paused|sunset|archive/.test(lower)) {
      const names = graveyard.map((g) => g.name).join(", ");
      reply = `${graveyard.length} stones rest in the spooky graveyard: ${names}. click any stone (especially cli-brief) to read the real autopsy notes & lessons!`;
      action = { type: "zone", target: "graveyard", label: "web-pull to graveyard →" };
    }

    // 9. Bookshelf / reading
    else if (/book|read|reading|shelf|spine|author|recommend/.test(lower)) {
      if (books.length > 0) {
        const list = books.slice(0, 4).map((b) => `"${b.title}" by ${b.author}`).join(", ");
        reply = `on kavya's reading queue right now (${books.length} books): ${list}. hover or tap any book cover on the shelf for his takeaway!`;
      } else {
        reply = "his bookshelf is currently being restocked — check back soon!";
      }
      action = { type: "zone", target: "blogs", label: "near essays & shelf →" };
    }

    // 10. Music / Turntable / DHH / Vinyl
    else if (/music|song|track|vinyl|turntable|dhh|hip.?hop|rap|listen|playlist/.test(lower)) {
      if (tracks.length > 0) {
        const list = tracks.slice(0, 4).map((t) => `${t.title} (${t.artist})`).join(", ");
        reply = `spinning on the vintage turntable (${tracks.length} tracks): ${list}! hit play near Experience/Home to spin real audio previews.`;
      } else {
        reply = "the turntable's resting right now — drop a track in /admin!";
      }
      action = { type: "zone", target: "experience", label: "go spin the turntable →" };
    }

    // 11. Experience / Internships / Roles / Resume
    else if (/inthebox|ordermind|freelance|contract|3d/.test(lower)) {
      reply = "At InTheBox (Freelance / Contract, May–Jul 2026), kavya built inthebox.co.in with an interactive 3D packaging customizer (+30% client onboarding) and shipped OrderMind — an internal order management platform.";
      action = { type: "zone", target: "experience", label: "web-pull to Experience →" };
    } else if (/devlearn|hackquest|community|mentor|co-?founder|100x/.test(lower)) {
      reply = "Kavya co-founded DevLearn (0 → 2,000+ active members in Chandigarh, mentored 150+ students) and interned as Community Manager at HackQuest — plus completed 100xDevs Cohort 3.0!";
      action = { type: "zone", target: "experience", label: "see roles on Experience wall →" };
    } else if (/experience|double|hire|role|job|intern|work|resume|cv|salary/.test(lower)) {
      reply = "Most recently Full Stack Developer Intern at The Double (thedouble.ai, Jul–Nov 2026): built AI knowledge retrieval + citations and Razorpay/PayPal marketplace checkout. Before that: Freelance @ InTheBox, Co-Founder @ DevLearn, and CM Intern @ HackQuest.";
      action = { type: "zone", target: "experience", label: "web-pull to Experience →" };
    }

    // 12. Projects overview
    else if (/top|best|backend|project|build|ship|portfolio|app/.test(lower)) {
      const names = projects.map((p) => `${p.title} (${p.status || "LIVE"})`).join(", ");
      reply = `${projects.length} active flagship builds on the East wall: ${names}. click any frame to launch it live or hit 'arch + audio' for the deep-dive!`;
      action = { type: "zone", target: "projects", label: "web-pull to Projects →" };
    }

    // 13. Blogs & Vlogs
    else if (/blog|vlog|video|youtube|yt|write|story|essay|browser|ai\b/.test(lower)) {
      const bNames = blogs.map((b) => `"${b.title}"`).join(", ");
      reply = `${blogs.length} written essays (${bNames || "coming soon"}) plus ${vlogs.length} YouTube vlogs from @kkavikehnachahtehai live on the North corkboard — click any essay to open the Field Notebook Reader, or play vlogs right inline!`;
      action = { type: "zone", target: "blogs", label: "web-pull to essays & vlogs →" };
    }

    // 14. Life Board / Photos
    else if (/photo|pic|life|album|folder|gallery|polaroid|camera/.test(lower)) {
      const fNames = folders.map((f) => f.name).join(", ");
      reply = `${folders.length} photo folders live on the Life Board (${fNames || "moments & builds"}) — click any folder to flip through the photos!`;
      action = { type: "zone", target: "photos", label: "web-pull to Life Board →" };
    }

    // 15. Socials
    else if (/social|reel|linkedin|x\b|twitter|insta|instagram|follow|github/.test(lower)) {
      reply = `find kavya on GitHub (${store.profile.github.replace(/^https?:\/\//, "")}), LinkedIn, X, Instagram Reels, and YouTube @kkavikehnachahtehai — all pinned on the South-West socials wall!`;
      action = { type: "zone", target: "socials", label: "web-pull to Socials →" };
    }

    // 16. Auto-derived Tech Armory / Stack
    else if (/armory|stack|tool|weapon|tech|skill|language|framework|postgres|redis|node|next|typescript|docker|react/.test(lower)) {
      const top = armory.slice(0, 8).map((a) => a.name).join(", ");
      reply = `auto-detected straight from kavya's real builds (${armory.length} tools in The Armory): ${top}. click any weapon on the pegboard to see which projects use it!`;
      action = { type: "zone", target: "experience", label: "see The Armory →" };
    }

    // 17. Guest Wall / Contact / Email / Polls
    else if (/note|sticky|sticker|contact|email|dm|message|poll|vote/.test(lower)) {
      reply = `pin a sticky note or sticker on the Community Board, vote in the ${(store.polls || []).length} live polls, or toss a private paper airplane straight to ${store.profile.email}!`;
      action = { type: "zone", target: "contact", label: "web-pull to Community Board →" };
    }

    // 18. Smart keyword fallback across live content before varied playful reply
    else {
      const hitProj = projects.find((p) =>
        tokens.some((t) => `${p.title} ${p.summary || ""} ${p.scribbleNote || ""}`.toLowerCase().includes(t))
      );
      const hitBlog = blogs.find((b) =>
        tokens.some((t) => `${b.title} ${b.excerpt || ""}`.toLowerCase().includes(t))
      );
      if (hitProj) {
        reply = `hmm, sounds close to ${hitProj.title}! ${hitProj.summary || hitProj.scribbleNote || ""} want me to pull you over to check it out?`;
        action = { type: "project", id: hitProj.id, label: `check out ${hitProj.title} →` };
      } else if (hitBlog) {
        reply = `kavya actually wrote about something like that in "${hitBlog.title}"! want me to take you north to the essays corkboard?`;
        action = { type: "zone", target: "blogs", label: "read the essay →" };
      } else {
        reply = pick(
          [
            `arf — not totally sure what "${q.slice(0, 40)}" means yet, but try asking me about his projects (${projects.length}), graveyard (${graveyard.length} stones), books (${books.length}), or music (${tracks.length} tracks)!`,
            `woof! tilted my head at "${q.slice(0, 40)}". i'm sharpest on Wakeup, Dakhbar, The Double.AI, InTheBox, his books, DHH vinyls, and coffee chats!`,
            `*sniffs marker* didn't catch that one! want to see the ${projects.length} shipped apps, read his ${blogs.length} essays, or spin a track on the turntable?`,
            `you stumped a whiteboard dog! ask me about a specific build (Wakeup, SyncSpace, Drift-Chat, cli-brief), his internships, or say "joke" if you're bored.`,
          ],
          q + Date.now()
        );
        action = pick(
          [
            { type: "zone" as const, target: "projects" as const, label: "explore Projects →" },
            { type: "zone" as const, target: "graveyard" as const, label: "visit Graveyard →" },
            { type: "zone" as const, target: "blogs" as const, label: "read Essays & Vlogs →" },
            { type: "coffee" as const, label: "grab a coffee with kavya ☕" },
          ],
          q + String(q.length)
        );
      }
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
