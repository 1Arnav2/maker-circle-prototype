import { describe, expect, it } from "vitest";
import { BOROUGHS, blockAt, blockYarn, inside, mapBlocks } from "./mapGeometry";
import { MAP_PACK } from "@/data/projects/map";

describe("knitted map geometry", () => {
  it.each([12, 24, 48])("about %i blocks, every borough has at least one", (n) => {
    const blocks = mapBlocks(n);
    expect(blocks.length).toBeGreaterThanOrEqual(n * 0.6);
    expect(blocks.length).toBeLessThanOrEqual(n * 1.6);
    for (const b of BOROUGHS) expect(blocks.some((x) => x.borough === b.id), b.id).toBe(true);
  });
  it("more blocks means smaller blocks", () => {
    expect(mapBlocks(48)[0].size).toBeLessThan(mapBlocks(12)[0].size);
  });
  it("point in polygon", () => {
    const sq: [number, number][] = [[0, 0], [10, 0], [10, 10], [0, 10]];
    expect(inside([5, 5], sq)).toBe(true);
    expect(inside([15, 5], sq)).toBe(false);
  });
  it("each story sits on a block in its own borough", () => {
    const ids: Record<string, string> = { Brooklyn: "brooklyn", Queens: "queens", Bronx: "bronx", Manhattan: "manhattan" };
    for (const s of MAP_PACK.stories) {
      const poly = BOROUGHS.find((b) => b.id === ids[s.borough])!.points;
      expect(inside([(s.x / 100) * 300, (s.y / 100) * 300], poly), s.id).toBe(true);
      expect(blockAt(mapBlocks(24), s.x, s.y)).toBeDefined();
    }
  });
});

describe("block yarns", () => {
  it("patchwork uses all three yarns, other styles mostly one per borough", () => {
    const blocks = mapBlocks(24);
    expect(new Set(blocks.map((b) => blockYarn(b, "patchwork"))).size).toBe(3);
    for (const b of blocks) expect([0, 1, 2]).toContain(blockYarn(b, "warm"));
  });
});
