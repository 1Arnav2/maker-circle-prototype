import type { Concept, ProjectPack, Tweak, Yarn } from "./types";

/** The chosen option for a tweak, or its default. */
export function tweakValue(tweaks: Record<string, string>, tweak: Tweak): string {
  const v = tweaks[tweak.id];
  return v !== undefined && tweak.options.some((o) => o.id === v) ? v : tweak.default;
}

export function tweakLabel(tweaks: Record<string, string>, tweak: Tweak): string {
  const v = tweakValue(tweaks, tweak);
  return tweak.options.find((o) => o.id === v)?.label ?? "";
}

/** The concept's three yarns after the accent tweak; unknown ids fall back to the first shelf yarn. */
export function paletteFor(pack: ProjectPack, concept: Concept, tweaks: Record<string, string>): Yarn[] {
  const ids = [...concept.palette];
  const accent = pack.accentTweak ? tweaks[pack.accentTweak] : undefined;
  if (accent && pack.shelf.some((y) => y.id === accent)) ids[2] = accent;
  return ids.map((id) => pack.shelf.find((y) => y.id === id) ?? pack.shelf[0]);
}

/** Number of blocks from the BLOCKS tweak (map), or 24. */
export function blockCount(tweaks: Record<string, string>, pack: ProjectPack): number {
  const t = pack.tweaks.find((x) => x.id === "blocks");
  const n = t ? Number(tweakValue(tweaks, t)) : 24;
  return Number.isFinite(n) && n > 0 ? n : 24;
}

const SIZE_SCALE: Record<string, number> = { s: 0.78, m: 0.89, l: 1 };

/** Drawing scale for the SIZE or HEIGHT tweak: small maps draw smaller. */
export function sizeScale(tweaks: Record<string, string>, pack: ProjectPack): number {
  const t = pack.tweaks.find((x) => x.id === "size" || x.id === "height");
  return t ? SIZE_SCALE[tweakValue(tweaks, t)] ?? 1 : 1;
}

/** Weekends of knitting, from the block count: 12 blocks is 2, 24 is 3, 48 is 5. */
export function weekendsFor(blocks: number): number {
  if (blocks <= 12) return 2;
  if (blocks <= 24) return 3;
  return 5;
}

/** "PATCHWORK · Medium 90 cm · 24 blocks · about 3 weekends" */
export function planSummary(pack: ProjectPack, concept: Concept, tweaks: Record<string, string>): string {
  const parts = [concept.name];
  for (const t of pack.tweaks) {
    if (t.id === pack.accentTweak) continue;
    const label = tweakLabel(tweaks, t);
    parts.push(t.id === "blocks" ? `${label} blocks` : label);
  }
  if (pack.tweaks.some((t) => t.id === "blocks")) parts.push(`about ${weekendsFor(blockCount(tweaks, pack))} weekends`);
  return parts.join(" · ");
}

/** Build screen title: "PATCHWORK MAP", or the concept's own name when it already says what it is. */
export function buildTitle(pack: ProjectPack, concept: Concept | undefined): string {
  if (!concept) return pack.noun.toUpperCase();
  return concept.name.includes(pack.noun.toUpperCase()) ? concept.name : `${concept.name} ${pack.noun.toUpperCase()}`;
}
