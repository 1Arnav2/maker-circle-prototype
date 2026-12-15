/** A stylized five-borough New York in a 300x300 box, cut into knitted blocks. */

export type BoroughId = "bronx" | "manhattan" | "queens" | "brooklyn" | "staten";
export type Pt = [number, number];

export const BOROUGHS: { id: BoroughId; name: string; points: Pt[] }[] = [
  { id: "bronx", name: "Bronx", points: [[150, 18], [214, 12], [242, 52], [218, 94], [166, 92], [152, 62]] },
  { id: "manhattan", name: "Manhattan", points: [[150, 62], [164, 92], [152, 130], [134, 180], [114, 174], [128, 120]] },
  { id: "queens", name: "Queens", points: [[172, 100], [226, 98], [276, 122], [284, 182], [242, 210], [196, 196], [168, 160]] },
  { id: "brooklyn", name: "Brooklyn", points: [[140, 186], [168, 166], [196, 200], [236, 214], [226, 264], [170, 282], [134, 250]] },
  { id: "staten", name: "Staten Island", points: [[38, 222], [94, 206], [110, 242], [86, 286], [44, 282], [28, 250]] },
];

export function polygonPath(points: Pt[]): string {
  return `M${points.map((p) => p.join(",")).join("L")}Z`;
}

export function area(points: Pt[]): number {
  let a = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % points.length];
    a += x1 * y2 - x2 * y1;
  }
  return Math.abs(a) / 2;
}

export function inside([x, y]: Pt, points: Pt[]): boolean {
  let hit = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

function centroid(points: Pt[]): Pt {
  const n = points.length;
  return [points.reduce((s, p) => s + p[0], 0) / n, points.reduce((s, p) => s + p[1], 0) / n];
}

export interface Block {
  /** order the blocks fill in: borough by borough, top to bottom */
  index: number;
  x: number;
  y: number;
  size: number;
  borough: BoroughId;
  row: number;
  col: number;
}

const LAND = BOROUGHS.reduce((s, b) => s + area(b.points), 0);
const cache = new Map<number, Block[]>();

/**
 * About `n` square blocks on one grid, each assigned to the borough its center falls in.
 * Every borough gets at least one block. Blocks are clipped to the borough shape when drawn.
 */
export function mapBlocks(n: number): Block[] {
  const hit = cache.get(n);
  if (hit) return hit;
  // Edge blocks count too, so grow the block size until the count is close to n.
  let size = Math.sqrt(LAND / n);
  let blocks = cut(size);
  for (let i = 0; i < 40 && blocks.length > n; i++) blocks = cut((size *= 1.03));
  cache.set(n, blocks);
  return blocks;
}

function cut(size: number): Block[] {
  const out: Omit<Block, "index">[] = [];
  for (const b of BOROUGHS) {
    const xs = b.points.map((p) => p[0]);
    const ys = b.points.map((p) => p[1]);
    const c0 = Math.floor(Math.min(...xs) / size);
    const c1 = Math.ceil(Math.max(...xs) / size);
    const r0 = Math.floor(Math.min(...ys) / size);
    const r1 = Math.ceil(Math.max(...ys) / size);
    const mine: Omit<Block, "index">[] = [];
    for (let row = r0; row <= r1; row++) {
      for (let col = c0; col <= c1; col++) {
        // A block belongs to a borough when its center, or enough of it, is on land; clipping trims the edge.
        const probes: Pt[] = [[0.5, 0.5], [0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8]].map(([u, v]) => [(col + u) * size, (row + v) * size]);
        const hits = probes.filter((p) => inside(p, b.points)).length;
        if (inside(probes[0], b.points) || hits >= 2) mine.push({ x: col * size, y: row * size, size, borough: b.id, row, col });
      }
    }
    if (mine.length === 0) {
      const [cx, cy] = centroid(b.points);
      const col = Math.floor(cx / size);
      const row = Math.floor(cy / size);
      mine.push({ x: cx - size / 2, y: cy - size / 2, size, borough: b.id, row, col });
    }
    out.push(...mine);
  }
  return out.map((b, index) => ({ ...b, index }));
}

/** The block a point (in % of the map box) falls in, or the nearest one. */
export function blockAt(blocks: Block[], xPct: number, yPct: number): Block {
  const x = (xPct / 100) * 300;
  const y = (yPct / 100) * 300;
  let best = blocks[0];
  let dBest = Infinity;
  for (const b of blocks) {
    const d = (b.x + b.size / 2 - x) ** 2 + (b.y + b.size / 2 - y) ** 2;
    if (d < dBest) { dBest = d; best = b; }
  }
  return best;
}

const BASE: Record<BoroughId, number> = { bronx: 0, manhattan: 2, queens: 1, brooklyn: 0, staten: 1 };
const ORDER: BoroughId[] = ["bronx", "manhattan", "queens", "brooklyn", "staten"];

/**
 * Which of the three palette yarns a block is knit in.
 * Patchwork: every block a different yarn. Other styles: one yarn per borough, a few accent blocks.
 */
export function blockYarn(block: Block, style: string): number {
  if (style === "patchwork") return (block.row * 2 + block.col + ORDER.indexOf(block.borough)) % 3;
  if ((block.row + block.col) % 5 === 0) return 2;
  return BASE[block.borough];
}
