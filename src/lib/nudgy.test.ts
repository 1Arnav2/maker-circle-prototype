import { describe, expect, it } from "vitest";
import { helpText, introLine, introYesLine, LAST_WORKED_EMPTY, lastWorking, onAskNudgy, onMarkStuck, onStartStep, skillFitIntro } from "./nudgy";
import { cp, helper, step } from "./fixtures.test-helpers";
import { initialCircle } from "@/data/seed";
import { MAP_SCOPE } from "@/data/projects/map";

describe("nudgy", () => {
  it("stays quiet when a non-risky step starts", () => {
    expect(onStartStep(step({ risky: false }))).toBeNull();
  });
  it("offers a risky check when a risky step starts", () => {
    expect(onStartStep(step({ id: "s3", risky: true }))).toEqual({ kind: "risky_check", stepId: "s3" });
  });
  it("always offers a hand-off when stuck", () => {
    expect(onMarkStuck(step({ id: "s4" }))).toEqual({ kind: "handoff", stepId: "s4" });
  });
  it("always shows help when asked", () => {
    expect(onAskNudgy(step({ id: "s2" }))).toEqual({ kind: "show_help", stepId: "s2" });
  });
  it("returns help text at the chosen level", () => {
    const s = step({ help: { hint: "H", explain: "E", show: "S" } });
    expect(helpText(s, "hint")).toBe("H");
    expect(helpText(s, "explain")).toBe("E");
    expect(helpText(s, "show")).toBe("S");
  });
  it("lastWorking picks the latest working checkpoint and ignores broken ones", () => {
    const a = cp({ id: "a", at: "2026-12-16T19:00:00.000Z" });
    const b = cp({ id: "b", at: "2026-12-16T21:00:00.000Z" });
    const c = cp({ id: "c", works: false, at: "2026-12-16T22:00:00.000Z" });
    expect(lastWorking([a, b, c])?.id).toBe("b");
    expect(lastWorking([])).toBeNull();
    expect(LAST_WORKED_EMPTY).toBe("Nothing saved yet. Finish a step, then tap Save checkpoint.");
  });
});

describe("skill-fit intro", () => {
  const m4 = MAP_SCOPE.options[0].steps.find((s) => s.id === "m4")!;
  const helpers = initialCircle("map").helpers;
  it("finds Leo for the touch pad step, 2 km away, who just built a touch sensor", () => {
    const leo = skillFitIntro(m4, helpers, true)!;
    expect(leo.name).toBe("Leo");
    expect(introLine(leo)).toBe("Leo, 2 km away, just built a touch sensor. Want me to introduce you?");
    expect(introYesLine(leo)).toBe("Leo said yes. He can try his sensor on your map Thursday.");
  });
  it("is offered when the question was not answered, never after Just me", () => {
    expect(skillFitIntro(m4, helpers, undefined)?.name).toBe("Leo");
    expect(skillFitIntro(m4, helpers, false)).toBeNull();
  });
  it("needs a skill overlap, something recent, and asks left", () => {
    expect(skillFitIntro(step({ tags: ["knitting"] }), helpers, true)).toBeNull();
    expect(skillFitIntro(m4, [helper({ skills: ["electronics"] })], true)).toBeNull();
    expect(skillFitIntro(m4, helpers.map((h) => ({ ...h, asksLeft: 0 })), true)).toBeNull();
  });
  it("the hint at step 4 is the one in the brief", () => {
    expect(m4.help.hint).toBe("Conductive yarn pads connect to a touch board. Test one pad before stitching the rest.");
  });
});
