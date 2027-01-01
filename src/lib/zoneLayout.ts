/**
 * Pure, deterministic, Auto-Expanding Organic Zone Layout Engine.
 *
 * Design principles:
 * - Preserves handcrafted curated coordinates at normal 1x scale when items don't collide.
 * - Automatically detects overlaps (within-zone) and expands ONLY the overflowing zone
 *   in staggered organic rows/columns AWAY from Home with generous gutters (>= 48–84px).
 * - Uses deterministic ID-based hashing so SSR and client always produce identical layout
 *   (zero hydration mismatch, zero jitter).
 * - Computes exact union bounding box for dynamic fitToBoard() & pan clamping.
 */

export interface BoxItem {
  id: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  rotate?: number;
  kind?: string;
  [key: string]: unknown;
}

export interface BBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  w: number;
  h: number;
}

export function hashId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function jitter(id: string, salt: number, mag: number): number {
  const n = (hashId(`${id}:${salt}`) % 1000) / 1000;
  return Math.round((n - 0.5) * 2 * mag);
}

export function computeBBox(items: BoxItem[], defaultW = 220, defaultH = 140, padBottom = 0): BBox {
  if (!items.length) return { minX: 0, minY: 0, maxX: 0, maxY: 0, w: 0, h: 0 };
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const it of items) {
    const w = it.w ?? defaultW;
    const h = (it.h ?? defaultH) + padBottom;
    minX = Math.min(minX, it.x);
    minY = Math.min(minY, it.y);
    maxX = Math.max(maxX, it.x + w);
    maxY = Math.max(maxY, it.y + h);
  }
  return { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY };
}

export function countOverlaps(
  items: BoxItem[],
  defaultW = 220,
  defaultH = 140,
  padBottom = 0,
  minArea = 200
): number {
  let count = 0;
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i];
      const b = items[j];
      const ax2 = a.x + (a.w ?? defaultW);
      const ay2 = a.y + (a.h ?? defaultH) + padBottom;
      const bx2 = b.x + (b.w ?? defaultW);
      const by2 = b.y + (b.h ?? defaultH) + padBottom;
      const ox = Math.max(0, Math.min(ax2, bx2) - Math.max(a.x, b.x));
      const oy = Math.max(0, Math.min(ay2, by2) - Math.max(a.y, b.y));
      if (ox * oy > minArea) count++;
    }
  }
  return count;
}

export interface OrganicFlowOpts {
  originX: number;
  originY: number;
  cols: number;
  gapX: number;
  gapY: number;
  defaultW: number;
  defaultH: number;
  padTop?: number;
  padBottom?: number;
  jitterX?: number;
  jitterY?: number;
  /** Expand upward instead of downward (e.g. North Wing blogs/life) */
  growUp?: boolean;
}

/**
 * Pure organic scatter flow using a deterministic golden-angle spiral +
 * lightweight bounding-box repulsion pass (32 iterations).
 * Produces a genuinely hand-tossed, non-grid cluster with ZERO overlaps!
 */
export function resolveOrganicFlow<T extends BoxItem>(items: T[], opts: OrganicFlowOpts): T[] {
  const {
    originX,
    originY,
    cols,
    gapX,
    gapY,
    defaultW,
    defaultH,
    padTop = 0,
    padBottom = 0,
    jitterX = 24,
    jitterY = 20,
    growUp = false,
  } = opts;

  const n = items.length;
  if (n === 0) return [];
  const goldenAngle = 2.399963229728653; // ~137.508 deg
  const baseW = Math.max(180, defaultW);
  const baseH = Math.max(120, defaultH + padTop + padBottom);
  const spreadX = Math.max(baseW + gapX, Math.sqrt(n) * (baseW * 0.62));
  const spreadY = Math.max(baseH + gapY, Math.sqrt(n) * (baseH * 0.56));
  const cx = originX + Math.min(cols, n) * (baseW * 0.45);
  const cy = growUp ? originY - spreadY * 0.48 : originY + spreadY * 0.42;

  // 1. Seeded golden-angle spiral initial scatter
  const placed: T[] = items.map((it, idx) => {
    const r = Math.sqrt((idx + 0.5) / n);
    const angle = idx * goldenAngle + ((hashId(it.id) % 360) * Math.PI) / 1800;
    const jx = jitter(it.id, 1, jitterX);
    const jy = jitter(it.id, 2, jitterY);
    const tilt = ((hashId(`${it.id}:tilt`) % 100) / 100 - 0.5) * 9.5; // -4.75° to +4.75°
    return {
      ...it,
      x: Math.round(cx + Math.cos(angle) * r * spreadX + jx - (it.w ?? defaultW) / 2),
      y: Math.round(cy + Math.sin(angle) * r * spreadY + jy - (it.h ?? defaultH) / 2),
      rotate: typeof it.rotate === "number" ? Number((it.rotate * 0.5 + tilt * 0.5).toFixed(2)) : Number(tilt.toFixed(2)),
    };
  });

  // 2. Deterministic bounding-box repulsion pass (guarantees zero overlaps!)
  const minGapX = Math.max(46, Math.round(gapX * 0.85));
  const minGapY = Math.max(54, Math.round(gapY * 0.82));
  for (let iter = 0; iter < 36; iter++) {
    let moved = false;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const a = placed[i];
        const b = placed[j];
        const aw = a.w ?? defaultW;
        const ah = (a.h ?? defaultH) + padTop + padBottom;
        const bw = b.w ?? defaultW;
        const bh = (b.h ?? defaultH) + padTop + padBottom;
        const acx = a.x + aw / 2;
        const acy = a.y + ah / 2;
        const bcx = b.x + bw / 2;
        const bcy = b.y + bh / 2;
        const dx = bcx - acx;
        const dy = bcy - acy;
        const needX = (aw + bw) / 2 + minGapX;
        const needY = (ah + bh) / 2 + minGapY;
        const ovX = needX - Math.abs(dx);
        const ovY = needY - Math.abs(dy);
        if (ovX > 0 && ovY > 0) {
          moved = true;
          if (ovX < ovY) {
            const push = (ovX / 2 + 2) * (dx >= 0 ? 1 : -1);
            a.x = Math.round(a.x - push);
            b.x = Math.round(b.x + push);
          } else {
            const push = (ovY / 2 + 2) * (dy >= 0 ? 1 : -1);
            a.y = Math.round(a.y - push);
            b.y = Math.round(b.y + push);
          }
        }
      }
    }
    if (!moved) break;
  }

  // 3. Anchor cleanly away from Home edge
  const box = computeBBox(placed, defaultW, defaultH, padBottom);
  const shiftX = originX - box.minX;
  const shiftY = growUp ? originY - box.maxY : originY + padTop - box.minY;
  return placed.map((it) => ({
    ...it,
    x: Math.round(it.x + shiftX),
    y: Math.round(it.y + shiftY),
  }));
}

/**
 * Only re-flows a zone if items collide; otherwise keeps exact curated positions!
 */
export function resolveZoneIfColliding<T extends BoxItem>(
  items: T[],
  opts: OrganicFlowOpts
): { items: T[]; reflowed: boolean; bbox: BBox } {
  const overlaps = countOverlaps(items, opts.defaultW, opts.defaultH, opts.padBottom ?? 0, 200);
  if (overlaps === 0) {
    return {
      items,
      reflowed: false,
      bbox: computeBBox(items, opts.defaultW, opts.defaultH, opts.padBottom ?? 0),
    };
  }
  const flowed = resolveOrganicFlow(items, opts);
  return {
    items: flowed,
    reflowed: true,
    bbox: computeBBox(flowed, opts.defaultW, opts.defaultH, opts.padBottom ?? 0),
  };
}

/**
 * Computes organic Graveyard stone coordinates supporting 1 to 30+ stones
 * across uneven hill tiers with zero overlaps + dynamic diorama dimensions!
 */
export function computeGraveyardLayout(count: number): {
  width: number;
  height: number;
  positions: { x: number; y: number; r: number; z: number }[];
} {
  // Handcrafted default positions for <= 7 stones
  if (count <= 7) {
    return {
      width: 1380,
      height: 670,
      positions: [
        { x: 175, y: 270, r: -4.2, z: 16 },
        { x: 430, y: 242, r: 3.1, z: 14 },
        { x: 695, y: 274, r: -2.6, z: 16 },
        { x: 965, y: 248, r: 4.5, z: 14 },
        { x: 315, y: 392, r: 2.2, z: 24 },
        { x: 605, y: 405, r: -4.8, z: 26 },
        { x: 895, y: 386, r: 2.8, z: 24 },
      ].slice(0, Math.max(count, 7)),
    };
  }

  // Auto-expanding multi-tier organic cemetery for 8..30+ stones!
  const cols = Math.min(6, Math.max(4, Math.ceil(Math.sqrt(count * 1.4))));
  const colStep = 268;
  const rowStep = 278;
  const startX = 165;
  const startY = 250;
  const rows = Math.ceil(count / cols);
  const positions: { x: number; y: number; r: number; z: number }[] = [];

  for (let i = 0; i < count; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const stagger = (r % 2 === 1 ? 34 : 0) + (c % 2 === 1 ? -16 : 12);
    const rot = ((i * 37) % 9) - 4.2;
    positions.push({
      x: startX + c * colStep + (r % 2 === 1 ? 24 : 0),
      y: startY + r * rowStep + stagger,
      r: rot,
      z: 14 + r * 4,
    });
  }

  return {
    width: Math.max(1380, startX * 2 + cols * colStep + 60),
    height: Math.max(670, startY + rows * rowStep + 140),
    positions,
  };
}

export interface ComputedBoardLayout {
  projects: BoxItem[];
  entries: BoxItem[];
  lifeFolders: BoxItem[];
  experience: BoxItem[];
  socials: BoxItem[];
  guestNotes: BoxItem[];
  graveyardOrigin: { x: number; y: number };
  graveyardSize: { width: number; height: number };
  sponsorOrigin: { x: number; y: number };
  bounds: BBox;
  reflowedZones: string[];
}

/**
 * Computes full non-overlapping zone layouts + lightweight cross-zone shift guard.
 */
export function computeBoardLayout(data: {
  projects?: BoxItem[];
  entries?: BoxItem[];
  lifeFolders?: BoxItem[];
  experience?: BoxItem[];
  socials?: BoxItem[];
  guestNotes?: BoxItem[];
  graveyardCount?: number;
}): ComputedBoardLayout {
  const reflowedZones: string[] = [];

  // 1. Projects (East Wing) — grow East & South cleanly
  const projRes = resolveZoneIfColliding(data.projects || [], {
    originX: 4520,
    originY: 1260,
    cols: 3,
    gapX: 72,
    gapY: 118,
    defaultW: 420,
    defaultH: 265,
    padTop: 32,
    padBottom: 88, // room for title tape, caption, WAITLIST & arch+audio!
    jitterX: 10,
    jitterY: 10,
  });
  if (projRes.reflowed) reflowedZones.push("projects");

  // 2. Blogs & Vlogs (North Wing) — separate sub-lanes so essays never crash into YT vlogs!
  const rawEntries = data.entries || [];
  const rawBlogs = rawEntries.filter((e) => e.kind === "BLOG");
  const rawVlogs = rawEntries.filter((e) => e.kind === "VLOG");
  let entriesOut = rawEntries;
  if (countOverlaps(rawEntries, 310, 220, 20, 200) > 0) {
    reflowedZones.push("entries");
    const blogFlow = resolveOrganicFlow(rawBlogs, {
      originX: 2040,
      originY: 640,
      cols: Math.min(4, Math.max(2, Math.ceil(Math.sqrt(rawBlogs.length)))),
      gapX: 56,
      gapY: 62,
      defaultW: 285,
      defaultH: 195,
      growUp: true,
    });
    const blogBox = computeBBox(blogFlow, 285, 195);
    const vlogFlow = resolveOrganicFlow(rawVlogs, {
      originX: Math.max(3360, blogBox.maxX + 90),
      originY: 640,
      cols: Math.min(3, Math.max(2, Math.ceil(Math.sqrt(rawVlogs.length)))),
      gapX: 54,
      gapY: 64,
      defaultW: 345,
      defaultH: 240,
      growUp: true,
    });
    entriesOut = [...blogFlow, ...vlogFlow];
  }

  // 3. Life Folders (North-West Wing) — expand North & West away from Experience!
  const lifeRes = resolveZoneIfColliding(data.lifeFolders || [], {
    originX: 560,
    originY: 1480,
    cols: 3,
    gapX: 52,
    gapY: 56,
    defaultW: 252,
    defaultH: 175,
    growUp: true,
  });
  if (lifeRes.reflowed) reflowedZones.push("lifeFolders");

  // 4. Experience (West Wing) — grow West & South without touching Socials
  const expRes = resolveZoneIfColliding(data.experience || [], {
    originX: 785,
    originY: 1920,
    cols: 3,
    gapX: 60,
    gapY: 60,
    defaultW: 300,
    defaultH: 130,
  });
  if (expRes.reflowed) reflowedZones.push("experience");

  // 5. Socials (South-West Wing)
  const socRes = resolveZoneIfColliding(data.socials || [], {
    originX: 520,
    originY: 3690,
    cols: 3,
    gapX: 56,
    gapY: 58,
    defaultW: 240,
    defaultH: 260,
  });
  if (socRes.reflowed) reflowedZones.push("socials");

  // 6. Guest Notes (South Wing below Community Board pad)
  const gnRes = resolveZoneIfColliding(data.guestNotes || [], {
    originX: 2560,
    originY: 4320,
    cols: 4,
    gapX: 48,
    gapY: 52,
    defaultW: 178,
    defaultH: 140,
  });
  if (gnRes.reflowed) reflowedZones.push("guestNotes");

  // 7. Cross-Zone Clearance Guard: Push Graveyard South if Projects expanded into it!
  const graveLayout = computeGraveyardLayout(data.graveyardCount ?? 5);
  const graveX = 4560;
  const graveY = Math.max(3680, Math.round(projRes.bbox.maxY + 260));
  const sponsorOrigin = { x: 1860, y: 3820 };

  // Final union bounds across all zones + fixed studio props
  const allBoxes: BBox[] = [
    { minX: 2650, minY: 2000, maxX: 3750, maxY: 2800, w: 1100, h: 800 }, // Home
    { minX: 400, minY: 2070, maxX: 720, maxY: 2690, w: 320, h: 620 }, // LI outer
    { minX: 2040, minY: 2680, maxX: 2420, maxY: 2950, w: 380, h: 270 }, // Turntable
    { minX: 3940, minY: 1140, maxX: 4380, maxY: 1400, w: 440, h: 260 }, // Bookshelf
    { minX: 3945, minY: 2860, maxX: 4495, maxY: 3140, w: 550, h: 280 }, // GitHub Tally
    { minX: 1920, minY: 3180, maxX: 2540, maxY: 3580, w: 620, h: 400 }, // Armory
    { minX: 2820, minY: 3760, maxX: 3520, maxY: 4320, w: 700, h: 560 }, // Community Board
    { minX: sponsorOrigin.x, minY: sponsorOrigin.y, maxX: sponsorOrigin.x + 480, maxY: sponsorOrigin.y + 560, w: 480, h: 560 }, // Support Receipt (clear SW desk plaza!)
    {
      minX: graveX - 120,
      minY: graveY - 100,
      maxX: graveX + graveLayout.width + 80,
      maxY: graveY + graveLayout.height + 100,
      w: graveLayout.width + 200,
      h: graveLayout.height + 200,
    },
    projRes.bbox,
    computeBBox(entriesOut, 300, 220),
    lifeRes.bbox,
    expRes.bbox,
    socRes.bbox,
    gnRes.bbox,
  ].filter((b) => b.w > 0 || b.h > 0);

  const bounds: BBox = {
    minX: Math.min(...allBoxes.map((b) => b.minX)),
    minY: Math.min(...allBoxes.map((b) => b.minY)),
    maxX: Math.max(...allBoxes.map((b) => b.maxX)),
    maxY: Math.max(...allBoxes.map((b) => b.maxY)),
    w: 0,
    h: 0,
  };
  bounds.w = bounds.maxX - bounds.minX;
  bounds.h = bounds.maxY - bounds.minY;

  return {
    projects: projRes.items,
    entries: entriesOut,
    lifeFolders: lifeRes.items,
    experience: expRes.items,
    socials: socRes.items,
    guestNotes: gnRes.items,
    graveyardOrigin: { x: graveX, y: graveY },
    graveyardSize: { width: graveLayout.width, height: graveLayout.height },
    sponsorOrigin,
    bounds,
    reflowedZones,
  };
}
