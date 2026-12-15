import { describe, expect, it } from "vitest";
import { blockCount, buildTitle, paletteFor, planSummary, sizeScale, tweakValue, weekendsFor } from "./visualize";
import { MAP_PACK } from "@/data/projects/map";
import { STOOL_PACK } from "@/data/projects/stool";

const concept = (id: string) => MAP_PACK.scope.concepts!.find((c) => c.id === id)!;

describe("idea visualizer", () => {
  it("draws each concept from yarn on Maya's shelf", () => {
    expect(paletteFor(MAP_PACK, concept("patchwork"), {}).map((y) => y.name)).toEqual(["Brick", "Slate", "Cream"]);
    expect(paletteFor(MAP_PACK, concept("cool"), {}).map((y) => y.name)).toEqual(["Charcoal", "Slate", "Stone"]);
  });
  it("the color chip swaps the accent swatch", () => {
    expect(paletteFor(MAP_PACK, concept("patchwork"), { accent: "rust" }).map((y) => y.id)).toEqual(["brick", "slate", "rust"]);
    expect(paletteFor(MAP_PACK, concept("patchwork"), { accent: "not-on-shelf" })[2].id).toBe("cream");
  });
  it("every yarn is a design token", () => {
    const tokens = ["red", "red-deep", "ink", "ink-muted", "line", "disabled", "surface", "bg"];
    for (const y of [...MAP_PACK.shelf, ...STOOL_PACK.shelf]) expect(tokens, y.id).toContain(y.token);
  });
  it("blocks and size chips change the drawing and the plan", () => {
    expect(blockCount({}, MAP_PACK)).toBe(24);
    expect(blockCount({ blocks: "48" }, MAP_PACK)).toBe(48);
    expect(sizeScale({ size: "s" }, MAP_PACK)).toBeLessThan(sizeScale({ size: "l" }, MAP_PACK));
    expect(planSummary(MAP_PACK, concept("patchwork"), {})).toBe("PATCHWORK · Medium 90 cm · 24 blocks · about 3 weekends");
    expect(planSummary(MAP_PACK, concept("warm"), { size: "l", blocks: "48" })).toBe("WARM · Large 120 cm · 48 blocks · about 5 weekends");
    expect(weekendsFor(12)).toBe(2);
  });
  it("ignores a tweak value that is not one of its options", () => {
    expect(tweakValue({ size: "xl" }, MAP_PACK.tweaks[1])).toBe("m");
  });
  it("names the build after the concept", () => {
    expect(buildTitle(MAP_PACK, concept("patchwork"))).toBe("PATCHWORK MAP");
    expect(buildTitle(STOOL_PACK, STOOL_PACK.scope.concepts![0])).toBe("SIMPLE STOOL");
    expect(planSummary(STOOL_PACK, STOOL_PACK.scope.concepts![0], {})).toBe("SIMPLE STOOL · Medium 45 cm");
  });
});
