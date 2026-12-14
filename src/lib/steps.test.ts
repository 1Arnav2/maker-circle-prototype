import { describe, expect, it } from "vitest";
import { canMove, currentStep, ensureSteps, setStatus, stepsForOption, stepsReplaced } from "./steps";
import { CACHED_SCOPE } from "@/data/seed";
import { step } from "./fixtures.test-helpers";

const NOW = "2026-12-16T19:00:00.000Z";

describe("steps", () => {
  it("copies the chosen option's steps as todo", () => {
    const s = stepsForOption(CACHED_SCOPE, "mini");
    expect(s).toHaveLength(5);
    expect(s.every((x) => x.status === "todo")).toBe(true);
    expect(s.filter((x) => x.risky).map((x) => x.id)).toEqual(["s2", "s4"]);
  });
  it.each([
    ["todo", "doing"], ["doing", "done"], ["doing", "stuck"], ["stuck", "doing"], ["stuck", "done"],
  ] as const)("allows %s to %s", (from, to) => {
    const out = setStatus([step({ status: from })], "s1", to, NOW);
    expect(out[0].status).toBe(to);
  });
  it("throws on a disallowed move", () => {
    expect(() => setStatus([step({ status: "todo" })], "s1", "done", NOW)).toThrow();
  });
  it("throws on an unknown step", () => {
    expect(() => setStatus([step()], "nope", "doing", NOW)).toThrow();
  });
  it("stamps startedAt and doneAt", () => {
    const a = setStatus([step()], "s1", "doing", NOW);
    expect(a[0].startedAt).toBe(NOW);
    const b = setStatus(a, "s1", "done", NOW);
    expect(b[0].doneAt).toBe(NOW);
  });
  it("does not mutate the input", () => {
    const input = [step()];
    setStatus(input, "s1", "doing", NOW);
    expect(input[0].status).toBe("todo");
  });
  it("keeps progress when the same option is chosen again", () => {
    const done = setStatus(stepsForOption(CACHED_SCOPE, "mini"), "s1", "doing", NOW);
    expect(ensureSteps(CACHED_SCOPE, "mini", done)).toBe(done);
  });
  it("regenerates steps when a different option is chosen", () => {
    const mini = stepsForOption(CACHED_SCOPE, "mini");
    expect(ensureSteps(CACHED_SCOPE, "full", mini)[0].id).toBe("f1");
  });
  it("currentStep is the first step that is not done", () => {
    const s = [step({ id: "a", status: "done" }), step({ id: "b", status: "stuck" }), step({ id: "c" })];
    expect(currentStep(s)?.id).toBe("b");
    expect(currentStep([step({ status: "done" })])).toBeNull();
  });
  it("a stuck step can be resumed or finished", () => {
    expect(canMove("stuck", "doing")).toBe(true);
    expect(canMove("stuck", "done")).toBe(true);
  });
  it("knows when picking another version replaced the steps", () => {
    const mini = stepsForOption(CACHED_SCOPE, "mini");
    expect(stepsReplaced([], mini)).toBe(false);
    expect(stepsReplaced(mini, ensureSteps(CACHED_SCOPE, "mini", mini))).toBe(false);
    expect(stepsReplaced(mini, ensureSteps(CACHED_SCOPE, "full", mini))).toBe(true);
  });
});
