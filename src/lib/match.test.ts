import { describe, expect, it } from "vitest";
import { availableHelpers, otherHelpers, overlap, pickHelper, suggestHelper, suggestionLine } from "./match";
import { helper, post } from "./fixtures.test-helpers";
import { initialCircle } from "@/data/seed";

describe("suggestHelper", () => {
  it("never suggests a full helper", () => {
    const full = helper({ id: "full", skills: ["furniture", "woodworking"], asksLeft: 0 });
    expect(suggestHelper(post({ tags: ["furniture", "woodworking"] }), [full])).toBeNull();
  });
  it("picks the best skill overlap", () => {
    const a = helper({ id: "a", name: "A", skills: ["furniture"] });
    const b = helper({ id: "b", name: "B", skills: ["furniture", "woodworking"] });
    expect(suggestHelper(post({ tags: ["furniture", "woodworking"] }), [a, b])?.id).toBe("b");
  });
  it("breaks ties by more asks left, then name", () => {
    const a = helper({ id: "a", name: "Zed", skills: ["furniture"], asksLeft: 1 });
    const b = helper({ id: "b", name: "Yan", skills: ["furniture"], asksLeft: 3 });
    const c = helper({ id: "c", name: "Abe", skills: ["furniture"], asksLeft: 3 });
    expect(suggestHelper(post({ tags: ["furniture"] }), [a, b, c])?.id).toBe("c");
  });
  it("returns null when no skills overlap", () => {
    expect(suggestHelper(post({ tags: ["sewing"] }), [helper({ skills: ["code"] })])).toBeNull();
  });
  it("suggests Sam for Maya's seed post", () => {
    const sam = suggestHelper(post({ tags: ["woodworking", "furniture"] }), initialCircle().helpers);
    expect(sam?.name).toBe("Sam");
  });
  it("overlap lists shared skills in post tag order", () => {
    expect(overlap(post({ tags: ["woodworking", "furniture"] }), helper({ skills: ["furniture", "code", "woodworking"] })))
      .toEqual(["woodworking", "furniture"]);
  });
  it("falls back to anyone with asks left when no skills match", () => {
    const helpers = initialCircle().helpers;
    const pick = pickHelper(post({ tags: ["finishing"] }), helpers);
    expect(pick).toMatchObject({ exact: false, skills: [] });
    expect(pick?.helper.name).toBe("Priya");
    expect(suggestionLine(pick!)).toBe("Suggested: Priya · free to help tonight");
  });
  it("names the shared skills for an exact match", () => {
    const pick = pickHelper(post({ tags: ["woodworking", "furniture"] }), initialCircle().helpers)!;
    expect(suggestionLine(pick)).toBe("Suggested: Sam · woodworking, furniture");
  });
  it("returns null only when every helper is full", () => {
    const full = initialCircle().helpers.map((h) => ({ ...h, asksLeft: 0 }));
    expect(pickHelper(post({ tags: ["woodworking"] }), full)).toBeNull();
    expect(availableHelpers(full)).toEqual([]);
  });
  it("offers everyone else with asks left, never a full helper", () => {
    const names = otherHelpers(initialCircle().helpers, "h-sam").map((h) => h.name);
    expect(names).toEqual(["Priya", "Dana"]);
  });
});
