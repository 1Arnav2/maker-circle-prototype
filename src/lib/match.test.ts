import { describe, expect, it } from "vitest";
import { overlap, suggestHelper } from "./match";
import { helper, post } from "./fixtures.test-helpers";
import { initialCircle } from "@/data/seed";

describe("suggestHelper", () => {
  it("never suggests a full helper", () => {
    const full = helper({ id: "full", skills: ["servos", "electronics"], asksLeft: 0 });
    expect(suggestHelper(post({ tags: ["servos", "electronics"] }), [full])).toBeNull();
  });
  it("picks the best skill overlap", () => {
    const a = helper({ id: "a", name: "A", skills: ["servos"] });
    const b = helper({ id: "b", name: "B", skills: ["servos", "electronics"] });
    expect(suggestHelper(post({ tags: ["servos", "electronics"] }), [a, b])?.id).toBe("b");
  });
  it("breaks ties by more asks left, then name", () => {
    const a = helper({ id: "a", name: "Zed", skills: ["servos"], asksLeft: 1 });
    const b = helper({ id: "b", name: "Yan", skills: ["servos"], asksLeft: 3 });
    const c = helper({ id: "c", name: "Abe", skills: ["servos"], asksLeft: 3 });
    expect(suggestHelper(post({ tags: ["servos"] }), [a, b, c])?.id).toBe("c");
  });
  it("returns null when no skills overlap", () => {
    expect(suggestHelper(post({ tags: ["sewing"] }), [helper({ skills: ["code"] })])).toBeNull();
  });
  it("suggests Sam for Maya's seed post", () => {
    const sam = suggestHelper(post({ tags: ["electronics", "servos"] }), initialCircle().helpers);
    expect(sam?.name).toBe("Sam");
  });
  it("overlap lists shared skills in post tag order", () => {
    expect(overlap(post({ tags: ["electronics", "servos"] }), helper({ skills: ["servos", "code", "electronics"] })))
      .toEqual(["electronics", "servos"]);
  });
});
