/**
 * Auto-derives The Armory (tech weapons pegboard) directly from your real
 * projects, experience scraps, and graveyard entries so you never have to
 * maintain it manually inside /admin.
 */

export interface DerivedArmoryItem {
  id: string;
  name: string;
  codename: string;
  weaponClass: string;
  learnedAt: string;
  usedIn: string[];
  accent: string;
}

interface CatalogRule {
  id: string;
  name: string;
  codename: string;
  weaponClass: string;
  accent: string;
  defaultLearnedAt: string;
  match: RegExp;
}

const TECH_CATALOG: CatalogRule[] = [
  { id: "ts", name: "TypeScript", codename: "Katana", weaponClass: "FULL-STACK / CORE", accent: "#2563eb", defaultLearnedAt: "Derived from projects & work", match: /\btypescript\b|\bts\b/i },
  { id: "next", name: "Next.js", codename: "Railgun", weaponClass: "FRONTEND", accent: "#141413", defaultLearnedAt: "Derived from projects & work", match: /\bnext\.?js\b|\bnextjs\b/i },
  { id: "react", name: "React", codename: "Twin Blades", weaponClass: "FRONTEND", accent: "#0284c7", defaultLearnedAt: "Derived from projects & work", match: /\breact\b/i },
  { id: "node", name: "Node.js", codename: "Engine Wrench", weaponClass: "BACKEND", accent: "#15803d", defaultLearnedAt: "Derived from projects & work", match: /\bnode\.?js\b|\bexpress\b/i },
  { id: "postgres", name: "PostgreSQL", codename: "Heavy Shield", weaponClass: "BACKEND", accent: "#1d4ed8", defaultLearnedAt: "Derived from projects & work", match: /\bpostgres(?:ql)?\b|\bprisma\b/i },
  { id: "mongo", name: "MongoDB", codename: "War Drum", weaponClass: "BACKEND", accent: "#16a34a", defaultLearnedAt: "Derived from projects & work", match: /\bmongo(?:db)?\b/i },
  { id: "redis", name: "Redis", codename: "Flashbang", weaponClass: "SYSTEMS", accent: "#dc2626", defaultLearnedAt: "Derived from projects & work", match: /\bredis\b|\bbullmq\b|\bupstash\b/i },
  { id: "pgvector", name: "pgvector", codename: "Thermal Scope", weaponClass: "AI / DATA", accent: "#7c3aed", defaultLearnedAt: "Derived from projects & work", match: /\bpgvector\b|\brrf\b|\brag\b/i },
  { id: "yjs", name: "Yjs CRDT", codename: "Grappling Hook", weaponClass: "SYSTEMS", accent: "#ea580c", defaultLearnedAt: "Derived from projects & work", match: /\byjs\b|\bcrdt\b/i },
  { id: "webrtc", name: "WebRTC", codename: "Signal Flare", weaponClass: "SYSTEMS", accent: "#0891b2", defaultLearnedAt: "Derived from projects & work", match: /\bwebrtc\b|\bstun\b|\bturn\b/i },
  { id: "payments", name: "Razorpay & PayPal", codename: "Vault Key", weaponClass: "PAYMENTS", accent: "#0284c7", defaultLearnedAt: "Derived from projects & work", match: /\brazorpay\b|\bpaypal\b|\bstripe\b/i },
  { id: "composio", name: "Composio", codename: "Switchboard", weaponClass: "AI / DATA", accent: "#ca8a04", defaultLearnedAt: "Derived from projects & work", match: /\bcomposio\b/i },
  { id: "docker", name: "Docker", codename: "Crate", weaponClass: "INFRA", accent: "#2563eb", defaultLearnedAt: "Derived from projects & work", match: /\bdocker\b|\bcontainer\b/i },
  { id: "tauri", name: "Tauri / Rust", codename: "Anvil", weaponClass: "SYSTEMS", accent: "#b45309", defaultLearnedAt: "Derived from projects & work", match: /\btauri\b|\brust\b|\bed25519\b/i },
  { id: "three", name: "3D / WebGL", codename: "Prism", weaponClass: "FRONTEND", accent: "#9333ea", defaultLearnedAt: "Derived from projects & work", match: /\b3d\b|\bthree\.?js\b|\bwebgl\b/i },
];

export function deriveArmoryFromStore(data: {
  projects?: any[];
  experience?: any[];
  graveyard?: any[];
}): DerivedArmoryItem[] {
  const sources: { label: string; text: string }[] = [];

  for (const p of data.projects || []) {
    sources.push({
      label: String(p.title || p.id || "Project"),
      text: [
        p.title,
        p.summary,
        p.scribbleNote,
        ...(Array.isArray(p.techStack) ? p.techStack : []),
        p.engineeringNote?.architecture,
        p.engineeringNote?.hardestBug,
        ...(Array.isArray(p.engineeringNote?.stack) ? p.engineeringNote.stack : []),
      ]
        .filter(Boolean)
        .join(" "),
    });
  }

  for (const e of data.experience || []) {
    sources.push({
      label: String(e.label || e.id || "Role"),
      text: [e.label, e.when, e.note, e.detail].filter(Boolean).join(" "),
    });
  }

  for (const g of data.graveyard || []) {
    sources.push({
      label: String(g.name || g.id || "Archive"),
      text: [
        g.name,
        g.subtitle,
        ...(Array.isArray(g.tech) ? g.tech : []),
        g.journey?.spark,
        g.journey?.peak,
        g.journey?.failure,
        g.journey?.lesson,
      ]
        .filter(Boolean)
        .join(" "),
    });
  }

  const derived: DerivedArmoryItem[] = [];
  for (const rule of TECH_CATALOG) {
    const usedIn: string[] = [];
    for (const s of sources) {
      if (rule.match.test(s.text) && !usedIn.includes(s.label)) {
        usedIn.push(s.label);
      }
    }
    if (usedIn.length > 0) {
      derived.push({
        id: rule.id,
        name: rule.name,
        codename: rule.codename,
        weaponClass: rule.weaponClass,
        accent: rule.accent,
        learnedAt: `Auto-detected in ${usedIn.length} ${usedIn.length === 1 ? "build" : "builds"}`,
        usedIn: usedIn.slice(0, 6),
      });
    }
  }

  return derived;
}
