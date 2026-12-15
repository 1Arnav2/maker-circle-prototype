import { describe, expect, it } from "vitest";
import { canMove, currentStep, ensureSteps, setStatus, stepsForOption, stepsReplaced } from "./steps";
import { MAP_SCOPE } from "@/data/projects/map";
import { STOOL_SCOPE } from "@/data/projects/stool";
import { step } from "./fixtures.test-helpers";

const NOW = "2026-12-16T19:00:00.000Z";

describe("steps", () => {
  it("copies the map's six steps as todo, risky on 3 and 4", () => {
    const s = stepsForOption(MAP_SCOPE, "map");
    expect(s).toHaveLength(6);
    expect(s.every((x) => x.status === "todo")).toBe(true);
    expect(s.filter((x) => x.risky).map((x) => x.id)).toEqual(["m3", "m4"]);
    expect(s.find((x) => x.id === "m4")?.partId).toBe("p-switch");
  });
  it("the stool still has five steps, risky on 2 and 4", () => {
    expect(stepsForOption(STOOL_SCOPE, "mini").filter((x) => x.risky).map((x) => x.id)).toEqual(["s2", "s4"]);
  });
  it.each([
    ["todo", "doing"], ["doing", "done"], ["doing", "stuck"], ["stuck", "doing"], ["stuck", "done"],
  ] as const)("allows %s to %s", (from, to) => {
    const out = setStatus([step({ status: from })], "s1", to, NOW);
    expect(out[0].status).toBe(to);
  });
  it("throws on a disallowed move or an unknown step", () => {
    expect(() => setStatus([step({ status: "todo" })], "s1", "done", NOW)).toThrow();
    expect(() => setStatus([step()], "nope", "doing", NOW)).toThrow();
  });
  it("stamps startedAt and doneAt without mutating the input", () => {
    const input = [step()];
    const a = setStatus(input, "s1", "doing", NOW);
    expect(a[0].startedAt).toBe(NOW);
    expect(setStatus(a, "s1", "done", NOW)[0].doneAt).toBe(NOW);
    expect(input[0].status).toBe("todo");
  });
  it("keeps progress when the same option is chosen again (all three map concepts share it)", () => {
    const doing = setStatus(stepsForOption(MAP_SCOPE, "map"), "m1", "doing", NOW);
    expect(ensureSteps(MAP_SCOPE, "map", doing)).toBe(doing);
    expect(stepsReplaced(doing, ensureSteps(MAP_SCOPE, "map", doing))).toBe(false);
  });
  it("regenerates steps when a different option is chosen", () => {
    const mini = stepsForOption(STOOL_SCOPE, "mini");
    expect(ensureSteps(STOOL_SCOPE, "full", mini)[0].id).toBe("f1");
    expect(stepsReplaced([], mini)).toBe(false);
    expect(stepsReplaced(mini, ensureSteps(STOOL_SCOPE, "full", mini))).toBe(true);
  });
  it("currentStep is the first step that is not done", () => {
    const s = [step({ id: "a", status: "done" }), step({ id: "b", status: "stuck" }), step({ id: "c" })];
    expect(currentStep(s)?.id).toBe("b");
    expect(currentStep([step({ status: "done" })])).toBeNull();
    expect(canMove("stuck", "doing")).toBe(true);
  });
});
