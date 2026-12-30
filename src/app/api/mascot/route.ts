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

function pickFresh<T>(arr: T[], seed: string, recent: string[] = []): T {
  const unseen = arr.filter((item) =>
    typeof item === "string" ? !recent.includes(item) : true
  );
  const pool = unseen.length > 0 ? unseen : arr;
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return pool[h % pool.length];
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
    const recent: string[] = Array.isArray(body?.recentReplies)
      ? body.recentReplies.map(String).slice(-8)
      : [];
    const lower = q.toLowerCase();
    const tokens = tokenize(lower);
    const salt = `${lower}:${Date.now()}:${Math.floor(Math.random() * 1000)}`;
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

    // 1. Custom Q&A facts configured in /admin
    const customHit = (store.siteSettings?.byteCustomQa || []).find(
      (qa) => qa.q && lower.includes(qa.q.toLowerCase())
    );
    if (customHit?.a) {
      return NextResponse.json({ ok: true, reply: customHit.a, action: null });
    }

    let reply = "";
    let action: MascotAction = null;

    // 2. Greetings & playful small talk (variety + zero repeats)
    if (/^(hi+|hello+|hey+|yo+|sup+|hola|namaste|heyy+)(\s+(there|byte|woof|buddy|pup|dog|bro))?\b[!.?]*$/i.test(lower)) {
      reply = pickFresh(
        [
          "woof! hey there! i'm Byte — kavya's whiteboard dog. ask me about any project, his internships, what he's reading, or what's spinning on the turntable!",
          "arf! welcome to kavi.live! try asking about Wakeup, the spooky graveyard, his books, or DHH vinyls!",
          "hey! *wags tail* i know all the lore on this board — shipped apps, failed experiments, essays, tracks, or how to grab a coffee with kavya.",
          "yo! glad you dropped by — want to check out his top builds or pull the lightbulb for dark mode?",
        ],
        salt,
        recent
      );
      action = { type: "zone", target: "projects", label: "show me shipped builds →" };
    } else if (/\b(good morning|gm)\b/.test(lower)) {
      reply = "gm! hope your coffee's stronger than my marker fumes. want to browse kavya's latest builds?";
      action = { type: "zone", target: "projects", label: "check out Wakeup →" };
    } else if (/\b(good night|gn)\b/.test(lower)) {
      reply = "gn! pull the lightbulb cord near Home if the whiteboard's too bright — see ya tomorrow!";
      action = { type: "zone", target: "center", label: "pull the lightbulb →" };
    } else if (/how are you|how r u|how's it going|what's up|wassup/.test(lower)) {
      reply = pickFresh(
        [
          `living my best dry-erase life! guarding ${projects.length} flagship apps, ${graveyard.length} tombstones, and a loud vinyl turntable. how about you?`,
          "tail wagging at 60fps! just chewing on a marker cap while kavya ships code. what can i fetch for you?",
          "doing awesome! zero crashes today, zero AI tokens burned. ask me anything about kavya's work!",
        ],
        salt,
        recent
      );
    } else if (/are you (an )?ai|chatbot|gpt|llm|openai|gemini|claude|real dog|bot/.test(lower)) {
      reply = pickFresh(
        [
          "zero AI! i'm 100% hand-coded TypeScript reading straight from kavya's live database — fast, honest, and zero API bill!",
          "no LLM behind this snout! pure deterministic code wired directly to kavya's projects, books, music, and graveyard.",
        ],
        salt,
        recent
      );
    } else if (/who (built|made) (this|you|the site)|how was this built/.test(lower)) {
      reply = "kavya built kavi.live from scratch with Next.js 15, roughjs hand-drawn ink, Upstash Redis, Vercel Blob, and a 60fps custom 2D camera engine — zero templates!";
      action = { type: "zone", target: "projects", label: "see more builds →" };
    } else if (/who are you|your name|what are you|good boy|good dog|woof|bark|arf/.test(lower)) {
      reply = pickFresh(
        [
          "woof! i'm Byte, kavya's studio pup. i read straight from his live board database — whenever he adds a book, project, or vlog, i know it instantly!",
          "good boy confirmed! *ears perk up* i live on the bottom-right corner and fetch answers straight from kavya's real builds.",
        ],
        salt,
        recent
      );
    } else if (/treat|bone|snack|food|hungry|fetch|walk/.test(lower)) {
      reply = pickFresh(
        [
          "*ears shoot straight up* did someone say treat?! bring iced coffee and a fresh dry-erase marker and we're best friends.",
          "i only fetch live URLs, book covers, and 30-second DHH previews — no tennis balls yet!",
        ],
        salt,
        recent
      );
    } else if (/thank|thx|ty\b|awesome|cool|nice|love this|great site|amazing/.test(lower)) {
      reply = pickFresh(
        [
          "arf! glad you're digging it! leave a sticky note on the guest wall so kavya sees you stopped by!",
          "you're welcome! *drops marker happily* want to drop a quick note or vote in a poll before you head out?",
          "making my tail wag! feel free to check out his coffee chat receipt if you want to say hi directly.",
        ],
        salt,
        recent
      );
      action = { type: "zone", target: "contact", label: "drop a sticky note →" };
    } else if (/bye|goodbye|see ya|cya|later/.test(lower)) {
      reply = "woof! safe travels across the internet — come back anytime, the whiteboard's always changing!";
    } else if (/joke|funny|laugh|bored/.test(lower)) {
      reply = pickFresh(
        [
          "why did the developer go broke? because he used up all his cache! ...okay i'll stick to fetching projects.",
          "a SQL query walks into a bar, sees two tables, and asks: 'can i join you?' *barks nervously*",
          "there are 10 types of people on this whiteboard: those who read binary and those who pull the lightbulb.",
          "why do programmers prefer dark mode? because light attracts bugs. (literally — there's one scurrying near Home!)",
        ],
        salt,
        recent
      );
    } else if (/easter egg|secret|hidden|coolest|surprise/.test(lower)) {
      reply = pickFresh(
        [
          "try peeling the yellow 'PSST... PEEL ME' sticky note left of Home, pulling the red lightbulb cord, or pressing F on a graveyard stone!",
          "there's a tiny scurrying bug near Home, a flickable crumpled paper ball in the SE corner, and real spinning DHH vinyl previews!",
        ],
        salt,
        recent
      );
      action = { type: "zone", target: "center", label: "go hunt secrets at Home →" };
    }

    // 3. Direct match against ANY live project by title/id
    else if (
      projects.some(
        (p) =>
          lower.includes(p.id.toLowerCase()) ||
          lower.includes(String(p.title || "").toLowerCase())
      )
    ) {
      const p = projects.find(
        (x) =>
          lower.includes(x.id.toLowerCase()) ||
          lower.includes(String(x.title || "").toLowerCase())
      )!;
      const pa = p as any;
      const stack = (pa.engineeringNote?.stack || pa.techStack || [])
        .slice(0, 5)
        .join(", ");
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
      const why =
        g.journey?.failure ||
        g.journey?.lesson ||
        g.journey?.spark ||
        "Paused while focusing on flagship builds.";
      reply = `RIP ${g.name} (${g.status}): ${why}`;
      action = { type: "zone", target: "graveyard", label: "visit the graveyard →" };
    }

    // 5. About Kavya / Education / Location / Status
    else if (/college|university|chitkara|study|degree|btech|student|grad/.test(lower)) {
      reply = "kavya studies at Chitkara University (Chandigarh), co-founded DevLearn (2,000+ members), and completed 100xDevs Cohort 3.0 while shipping real production software!";
      action = { type: "zone", target: "experience", label: "see Experience wall →" };
    } else if (/who is kavya|about kavya|about him|\bkavi\b|where.*from|city|status|available/.test(lower)) {
      reply = `${store.profile.introNote}${store.profile.statusTag ? ` Status: ${store.profile.statusTag}.` : ""} Based in Chandigarh, India — email: ${store.profile.email}.`;
      action = { type: "zone", target: "center", label: "back to home →" };
    }

    // 6. Dark mode / navigation help
    else if (/dark|light|theme|bulb|mode|lamp|switch/.test(lower)) {
      reply = "pull the red cord on the dangling lightbulb right next to kavya's intro note at Home to flip between Whiteboard (light) and Chalkboard (dark)!";
      action = { type: "zone", target: "center", label: "go pull the lightbulb →" };
    } else if (/how to use|help|guide|navigate|zoom|drag|pan|map/.test(lower)) {
      reply = "drag anywhere to pan, scroll/pinch to zoom, click any bottom-left tray item to spider-web-pull to a zone, or click 'full map' top-right to see the whole studio!";
      action = { type: "zone", target: "center", label: "center on home →" };
    }

    // 7. Coffee chat / booking (avoid matching "books")
    else if (
      /\b(coffee|chat|call|meet|schedule|chandigarh)\b|\bbook\s+(a\s+)?(call|chat|coffee|time|slot|meeting)\b/.test(
        lower
      )
    ) {
      reply = "grab a coffee? kavya does 15-min virtual chats or real iced coffee in chandigarh. i'll unfold the thermal receipt DM right now!";
      action = { type: "coffee", label: "open coffee receipt ☕" };
    }

    // 8. Graveyard overview
    else if (/graveyard|rip|dead|fail|killed|paused|sunset|archive/.test(lower)) {
      const names = graveyard.map((g) => g.name).join(", ");
      reply = `${graveyard.length} stones rest in the graveyard: ${names}. click any stone to read the autopsy notes & lessons learned!`;
      action = { type: "zone", target: "graveyard", label: "web-pull to graveyard →" };
    }

    // 9. Bookshelf / reading
    else if (/book|read|reading|shelf|spine|author|recommend/.test(lower)) {
      if (books.length > 0) {
        const list = books.slice(0, 4).map((b) => `"${b.title}" by ${b.author}`).join(", ");
        reply = `on kavya's reading queue right now (${books.length} books with real covers!): ${list}. hover or tap any book cover for his quick takeaway!`;
      } else {
        reply = "his bookshelf is being restocked right now — check back soon!";
      }
      action = { type: "zone", target: "blogs", label: "go to bookshelf →" };
    }

    // 10. Music / Turntable
    else if (/music|song|track|vinyl|turntable|dhh|hip.?hop|rap|listen|playlist/.test(lower)) {
      if (tracks.length > 0) {
        const list = tracks.slice(0, 4).map((t) => `${t.title} (${t.artist})`).join(", ");
        reply = `spinning on the turntable (${tracks.length} tracks): ${list}! hit play near Experience to listen to real previews.`;
      } else {
        reply = "the turntable's resting right now!";
      }
      action = { type: "zone", target: "experience", label: "go spin the turntable →" };
    }

    // 11. Experience / Internships / Roles
    else if (/inthebox|ordermind|freelance|contract|3d/.test(lower)) {
      reply = "At InTheBox (Freelance, May–Jul 2026), kavya built inthebox.co.in with an interactive 3D packaging customizer (+30% client onboarding) and shipped OrderMind for internal order ops.";
      action = { type: "zone", target: "experience", label: "web-pull to Experience →" };
    } else if (/devlearn|hackquest|community|mentor|co-?founder|100x/.test(lower)) {
      reply = "Kavya co-founded DevLearn (0 → 2,000+ active members in Chandigarh, mentored 150+ students), interned as CM at HackQuest, and finished 100xDevs Cohort 3.0!";
      action = { type: "zone", target: "experience", label: "see roles →" };
    } else if (/experience|double|hire|role|job|intern|work|resume|cv|salary/.test(lower)) {
      reply = "Most recently Full Stack Developer Intern at The Double (thedouble.ai, Jul–Nov 2026): AI knowledge retrieval + citations & Razorpay/PayPal marketplace checkout. Previously: InTheBox (Freelance), DevLearn (Co-Founder), HackQuest (CM Intern).";
      action = { type: "zone", target: "experience", label: "web-pull to Experience →" };
    }

    // 12. Favorite / top / all projects
    else if (/favou?rite|proudest|coolest build|top|best|backend|project|build|ship|portfolio|app/.test(lower)) {
      const names = projects.map((p) => `${p.title} (${p.status || "LIVE"})`).join(", ");
      reply = pickFresh(
        [
          `${projects.length} flagship builds on the East wall: ${names}. Wakeup is the main bet right now (waitlist open at wakeup.kavi.live)!`,
          `if i had to pick one, Wakeup's his biggest bet — alongside Dakhbar, SyncSpace, and Drift-Chat. click any frame to open it live!`,
        ],
        salt,
        recent
      );
      action = { type: "zone", target: "projects", label: "web-pull to Projects →" };
    }

    // 13. Blogs & Vlogs
    else if (/blog|vlog|video|youtube|yt|write|story|essay|browser|\bai\b/.test(lower)) {
      const bNames = blogs.map((b) => `"${b.title}"`).join(", ");
      reply = `${blogs.length} written essays (${bNames || "coming soon"}) plus ${vlogs.length} YouTube vlogs from @kkavikehnachahtehai live on the North corkboard!`;
      action = { type: "zone", target: "blogs", label: "web-pull to essays & vlogs →" };
    }

    // 14. Life Board / Photos
    else if (/photo|pic|life|album|folder|gallery|polaroid|camera/.test(lower)) {
      const fNames = folders.map((f) => f.name).join(", ");
      reply = `${folders.length} photo folders on the Life Board (${fNames || "moments & builds"}) — click any folder to flip through taped Polaroids!`;
      action = { type: "zone", target: "photos", label: "web-pull to Life Board →" };
    }

    // 15. Socials
    else if (/social|reel|linkedin|x\b|twitter|insta|instagram|follow|github/.test(lower)) {
      reply = `find kavya on GitHub (${store.profile.github.replace(/^https?:\/\//, "")}), LinkedIn, X, Instagram Reels, and YouTube @kkavikehnachahtehai!`;
      action = { type: "zone", target: "socials", label: "web-pull to Socials →" };
    }

    // 16. Tech stack
    else if (/armory|stack|tool|weapon|tech|skill|language|framework|postgres|redis|node|next|typescript|docker|react/.test(lower)) {
      const top = armory.slice(0, 8).map((a) => a.name).join(", ");
      reply = `kavya's main tech stack (derived straight from his builds): ${top}. click any tile on the pegboard to see where it's used!`;
      action = { type: "zone", target: "experience", label: "see Tech Stack →" };
    }

    // 17. Guest Wall / Contact / Polls
    else if (/note|sticky|sticker|contact|email|dm|message|poll|vote/.test(lower)) {
      reply = `leave a sticky note or sticker on the Community Board, vote in the ${(store.polls || []).length} live polls, or send a private note straight to ${store.profile.email}!`;
      action = { type: "zone", target: "contact", label: "web-pull to Community Board →" };
    }

    // 18. Smart keyword search + non-repeating fallback
    else {
      const hitProj = projects.find((p) =>
        tokens.some((t) =>
          `${p.title} ${p.summary || ""} ${p.scribbleNote || ""}`
            .toLowerCase()
            .includes(t)
        )
      );
      const hitBlog = blogs.find((b) =>
        tokens.some((t) => `${b.title} ${b.excerpt || ""}`.toLowerCase().includes(t))
      );
      if (hitProj) {
        reply = `sounds close to ${hitProj.title}! ${hitProj.summary || hitProj.scribbleNote || ""} want me to pull you over?`;
        action = { type: "project", id: hitProj.id, label: `open ${hitProj.title} →` };
      } else if (hitBlog) {
        reply = `kavya actually wrote about that in "${hitBlog.title}"! want to jump north to read it?`;
        action = { type: "zone", target: "blogs", label: "read the essay →" };
      } else {
        reply = pickFresh(
          [
            `arf — not sure about "${q.slice(0, 36)}" yet, but try asking about his projects (${projects.length}), graveyard (${graveyard.length}), books (${books.length}), or music (${tracks.length})!`,
            `tilted my head at "${q.slice(0, 36)}". i know Wakeup, Dakhbar, The Double.AI, InTheBox, his books, DHH vinyls & coffee chats best!`,
            `*sniffs marker* didn't catch that one! want a joke, a tour of his ${projects.length} builds, or an easter egg hint?`,
            `you stumped a whiteboard dog! try asking "what's the coolest secret here?", "what books?", or "tell me about cli-brief".`,
          ],
          salt,
          recent
        );
        action = pickFresh(
          [
            { type: "zone" as const, target: "projects" as const, label: "explore Projects →" },
            { type: "zone" as const, target: "graveyard" as const, label: "visit Graveyard →" },
            { type: "zone" as const, target: "blogs" as const, label: "read Essays & Vlogs →" },
            { type: "coffee" as const, label: "grab a coffee with kavya ☕" },
          ],
          salt + q.length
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
