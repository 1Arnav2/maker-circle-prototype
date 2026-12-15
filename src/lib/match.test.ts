import { describe, expect, it } from "vitest";
import { availableHelpers, matchExamples, otherHelpers, overlap, pickForPart, suggestHelper, suggestionLine } from "./match";
import { helper, part } from "./fixtures.test-helpers";
import { initialCircle } from "@/data/seed";

const map = () => initialCircle("map");
const byId = (id: string) => map().parts.find((p) => p.id === id)!;

describe("skills match (rule 1)", () => {
  it("never suggests a full helper", () => {
    const full = helper({ id: "full", skills: ["furniture", "woodworking"], asksLeft: 0 });
    expect(suggestHelper(part({ tags: ["furniture", "woodworking"] }), [full])).toBeNull();
  });
  it("picks the best skill overlap", () => {
    const a = helper({ id: "a", name: "A", skills: ["furniture"] });
    const b = helper({ id: "b", name: "B", skills: ["furniture", "woodworking"] });
    expect(suggestHelper(part({ tags: ["furniture", "woodworking"] }), [a, b])?.id).toBe("b");
  });
  it("breaks ties by more asks left, then name", () => {
    const a = helper({ id: "a", name: "Zed", skills: ["furniture"], asksLeft: 1 });
    const b = helper({ id: "b", name: "Yan", skills: ["furniture"], asksLeft: 3 });
    const c = helper({ id: "c", name: "Abe", skills: ["furniture"], asksLeft: 3 });
    expect(suggestHelper(part({ tags: ["furniture"] }), [a, b, c])?.id).toBe("c");
  });
  it("overlap lists shared skills in the part's tag order", () => {
    expect(overlap(part({ tags: ["woodworking", "furniture"] }), helper({ skills: ["furniture", "code", "woodworking"] })))
      .toEqual(["woodworking", "furniture"]);
  });
  it("suggests Leo for the touch switch: your part snaps into mine", () => {
    const pick = pickForPart(byId("p-switch"), map().helpers, "patchwork")!;
    expect(pick).toMatchObject({ kind: "skills", skills: ["electronics", "sensors"] });
    expect(pick.helper.name).toBe("Leo");
    expect(suggestionLine(pick)).toBe("Suggested: Leo · skills match · electronics, sensors");
  });
  it("suggests Priya for the wiring (two shared skills beat one)", () => {
    expect(pickForPart(byId("p-wire"), map().helpers)?.helper.name).toBe("Priya");
  });
});

describe("creative match (rule 2)", () => {
  it("Jo shares the patchwork style, so the Queens blocks are a creative match", () => {
    const pick = pickForPart(byId("p-queens"), map().helpers, "patchwork")!;
    expect(pick.helper.name).toBe("Jo");
    expect(pick.kind).toBe("creative");
    expect(suggestionLine(pick)).toBe("Suggested: Jo · creative match · knitting");
  });
  it("with another style the same pick is a plain skills match", () => {
    expect(pickForPart(byId("p-queens"), map().helpers, "warm")?.kind).toBe("skills");
  });
  it("style only breaks ties; more shared skills still win", () => {
    const styled = helper({ id: "a", name: "A", skills: ["x"], style: "s" });
    const skilled = helper({ id: "b", name: "B", skills: ["x", "y"] });
    expect(pickForPart(part({ tags: ["x", "y"] }), [styled, skilled], "s")?.helper.id).toBe("b");
  });
  it("shows one example of each kind", () => {
    const ex = matchExamples(map().parts, map().helpers, "patchwork");
    expect(ex.skills?.helper.name).toBe("Leo");
    expect(ex.creative?.helper.name).toBe("Jo");
  });
});

describe("bounded asks", () => {
  it("Sam is full tonight and is never offered for the stories", () => {
    const pick = pickForPart(byId("p-stories"), map().helpers, "patchwork")!;
    expect(pick.helper.name).toBe("Jo");
  });
  it("falls back to anyone with asks left when no skills match", () => {
    const pick = pickForPart(part({ tags: ["welding"] }), map().helpers)!;
    expect(pick.kind).toBe("free");
    expect(suggestionLine(pick)).toBe(`Suggested: ${pick.helper.name} · free to help tonight`);
  });
  it("returns null only when every helper is full", () => {
    const full = map().helpers.map((h) => ({ ...h, asksLeft: 0 }));
    expect(pickForPart(part({ tags: ["knitting"] }), full)).toBeNull();
    expect(availableHelpers(full)).toEqual([]);
  });
  it("offers everyone else with asks left, never a full helper", () => {
    expect(otherHelpers(map().helpers, "h-leo").map((h) => h.name)).toEqual(["Jo", "Priya"]);
  });
  it("the stool board still suggests Sam for the wobble", () => {
    const stool = initialCircle("stool");
    const wobble = stool.parts.find((p) => p.id === "p-wobble")!;
    expect(pickForPart(wobble, stool.helpers)?.helper.name).toBe("Sam");
  });
});
