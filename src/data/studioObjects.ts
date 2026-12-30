export interface BookItem {
  id: string;
  title: string;
  author: string;
  category: string;
  status?: "Reading" | "Finished" | "Queued";
  takeaway: string;
  color: string;
  textColor?: string;
  height?: number;
  thickness?: number;
  coverUrl?: string;
}

export interface TurntableTrack {
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  labelColor: string;
  coverArt?: string;
  audioUrl?: string;
  chordHz?: number[];
}

export const DEFAULT_BOOKSHELF: BookItem[] = [
  {
    id: "ddia",
    title: "Designing Data-Intensive Applications",
    author: "Martin Kleppmann",
    category: "SYSTEMS",
    takeaway: "the bible for understanding replication, consensus & why distributed systems lie.",
    color: "#dc2626",
    textColor: "#fef9c3",
    height: 158,
    thickness: 34,
  },
  {
    id: "sys-design",
    title: "System Design Interview",
    author: "Alex Xu",
    category: "BACKEND",
    takeaway: "great mental checklists for scaling rate limiters, queues & feeds.",
    color: "#1e3a8a",
    textColor: "#ffffff",
    height: 146,
    thickness: 30,
  },
  {
    id: "clean-code",
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "CRAFT",
    takeaway: "read it for naming clarity — ignore the dogma, keep the empathy.",
    color: "#f4f4f0",
    textColor: "#141413",
    height: 142,
    thickness: 28,
  },
  {
    id: "shoe-dog",
    title: "Shoe Dog",
    author: "Phil Knight",
    category: "MEMOIR",
    takeaway: "reminds you every giant company started with duct tape & cash-flow panic.",
    color: "#ea580c",
    textColor: "#fffbeb",
    height: 138,
    thickness: 29,
  },
  {
    id: "mom-test",
    title: "The Mom Test",
    author: "Rob Fitzpatrick",
    category: "PRODUCT",
    takeaway: "stop asking people if they like your idea — ask what broke last tuesday.",
    color: "#fef08a",
    textColor: "#141413",
    height: 126,
    thickness: 24,
  },
  {
    id: "zero-to-one",
    title: "Zero to One",
    author: "Peter Thiel",
    category: "STARTUP",
    takeaway: "competition eats margins; secrets build moats.",
    color: "#2563eb",
    textColor: "#ffffff",
    height: 132,
    thickness: 25,
  },
  {
    id: "thinking-systems",
    title: "Thinking in Systems",
    author: "Donella Meadows",
    category: "MENTAL MODELS",
    takeaway: "feedback loops explain way more bugs than individual lines of code.",
    color: "#16a34a",
    textColor: "#ffffff",
    height: 136,
    thickness: 26,
  },
  {
    id: "deep-work",
    title: "Deep Work",
    author: "Cal Newport",
    category: "FOCUS",
    takeaway: "four uninterrupted hours beat twelve tabs of Slack.",
    color: "#18181b",
    textColor: "#fde047",
    height: 144,
    thickness: 27,
  },
  {
    id: "hackers-painters",
    title: "Hackers & Painters",
    author: "Paul Graham",
    category: "ESSAYS",
    takeaway: "software is closer to sketching a painting than pouring concrete.",
    color: "#ffedd5",
    textColor: "#9a3412",
    height: 140,
    thickness: 28,
  },
  {
    id: "rework",
    title: "Rework",
    author: "Fried & DHH",
    category: "INDIE",
    takeaway: "ship the sharp tiny version before the deck has 40 slides.",
    color: "#dbeafe",
    textColor: "#1e3a8a",
    height: 124,
    thickness: 25,
  },
  {
    id: "pragmatic",
    title: "The Pragmatic Programmer",
    author: "Hunt & Thomas",
    category: "CRAFT",
    takeaway: "tracer bullets & small reversible bets age way better than grand rewrites.",
    color: "#7c2d12",
    textColor: "#fef3c7",
    height: 150,
    thickness: 31,
  },
  {
    id: "csapp",
    title: "CS:APP",
    author: "Bryant & O'Hallaron",
    category: "LOW-LEVEL",
    takeaway: "everything feels less magical once you trace memory, caches & syscalls.",
    color: "#3f3f46",
    textColor: "#ffffff",
    height: 162,
    thickness: 36,
  },
  {
    id: "inspired",
    title: "Inspired",
    author: "Marty Cagan",
    category: "PRODUCT",
    takeaway: "engineers who understand the user ship 10x sharper products.",
    color: "#9333ea",
    textColor: "#ffffff",
    height: 138,
    thickness: 26,
  },
  {
    id: "staff-eng",
    title: "Staff Engineer",
    author: "Will Larson",
    category: "CAREER",
    takeaway: "good writing scales architectural decisions further than clever hacks.",
    color: "#dcfce7",
    textColor: "#14532d",
    height: 134,
    thickness: 25,
  },
  {
    id: "build",
    title: "Build",
    author: "Tony Fadell",
    category: "PRODUCT",
    takeaway: "obsess over the annoying tiny details — users feel them even if they can't name them.",
    color: "#fee2e2",
    textColor: "#7f1d1d",
    height: 145,
    thickness: 29,
  },
  {
    id: "high-output",
    title: "High Output Mgmt",
    author: "Andy Grove",
    category: "OPS",
    takeaway: "treat your engineering day like a breakfast factory — spot the limiting step.",
    color: "#fef9c3",
    textColor: "#141413",
    height: 130,
    thickness: 26,
  },
];

export const DEFAULT_TRACKS: TurntableTrack[] = [
  {
    id: "dhh-mantoiyat",
    title: "Mantoiyat",
    artist: "Raftaar & Nawazuddin Siddiqui",
    durationSec: 30,
    labelColor: "#dc2626",
    coverArt: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/b3/2c/b5/b32cb5b1-e57f-2221-681e-c8df238d4263/8718857672326.png/100x100bb.jpg",
    audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/75/00/ff/7500ffd1-dbe8-0b25-c8cb-b5de745b951d/mzaf_8543682340889202516.plus.aac.p.m4a",
  },
  {
    id: "dhh-namastute",
    title: "Namastute",
    artist: "Seedhe Maut",
    durationSec: 30,
    labelColor: "#ea580c",
    coverArt: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/8c/3c/10/8c3c1016-be7e-666c-225d-00b671fb38e0/199066150108.jpg/100x100bb.jpg",
    audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/7b/d5/e9/7bd5e9b5-fad5-bd9d-5fb0-85a1d7bc2dd1/mzaf_12155719856930481920.plus.aac.p.m4a",
  },
  {
    id: "dhh-iguess",
    title: "I Guess",
    artist: "KR$NA",
    durationSec: 30,
    labelColor: "#2563eb",
    coverArt: "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/d2/5e/7e/d25e7e4c-f25d-3770-54ae-d89821b7b26c/3617052451949.jpg/100x100bb.jpg",
    audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/c7/5c/68/c75c68ce-1eea-c2c9-ed81-505afe695ea0/mzaf_690900378708172363.plus.aac.p.m4a",
  },
  {
    id: "dhh-punyapaap",
    title: "Punya Paap",
    artist: "DIVINE",
    durationSec: 30,
    labelColor: "#16a34a",
    coverArt: "https://is1-ssl.mzstatic.com/image/thumb/Music114/v4/14/8d/39/148d39c0-62bc-a764-d674-5527600885c2/20UM1IM09596.rgb.jpg/100x100bb.jpg",
    audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/39/30/83/3930831a-1421-fa91-14dd-d99dab3c2f45/mzaf_17832675707550672033.plus.aac.p.m4a",
  },
  {
    id: "dhh-nahihaiwoh",
    title: "Nahi Hai Woh",
    artist: "Shah Rule, MC Altaf & Raftaar",
    durationSec: 30,
    labelColor: "#9333ea",
    coverArt: "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/63/27/ce/6327ce46-b651-126e-1371-36a463e0da85/196626703330.jpg/100x100bb.jpg",
    audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/3b/5e/3f/3b5e3f7f-096c-9f6b-5395-7c897207f5ed/mzaf_4475688440932556762.plus.aac.p.m4a",
  },
  {
    id: "dhh-mirchi",
    title: "Mirchi",
    artist: "DIVINE & MC Altaf",
    durationSec: 30,
    labelColor: "#b45309",
    coverArt: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/ae/a1/1b/aea11bad-10ae-96d4-5212-e3b0db53bedd/20UMGIM89461.rgb.jpg/100x100bb.jpg",
    audioUrl: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/21/88/cd/2188cd88-bde4-5958-5d8c-1d366eb5930e/mzaf_4740066004162575331.plus.aac.p.m4a",
  },
];
