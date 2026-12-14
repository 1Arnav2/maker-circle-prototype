import { describe, expect, it } from "vitest";
import { advanceStage, allStepsDone, guardRedirect, skippedStages, stepperState, STEPPER } from "./stage";
import { initialProject } from "@/data/seed";

describe("stage", () => {
  it("advanceStage never goes backwards", () => {
    expect(advanceStage("build", "scope")).toBe("build");
    expect(advanceStage("scope", "circle")).toBe("circle");
  });
  it("stepper marks current, done and future", () => {
    expect(STEPPER.map((s) => s.label)).toEqual(["SCOPE", "BUILD", "CIRCLE", "FINISH"]);
    expect(stepperState("/build", "circle")).toEqual(["done", "current", "done", "future"]);
    expect(stepperState("/", "start")).toEqual(["future", "future", "future", "future"]);
    expect(stepperState("/scope", "scope")).toEqual(["current", "future", "future", "future"]);
  });
  it("guards send each screen back when its data is missing", () => {
    const p = initialProject();
    expect(guardRedirect("/", p)).toBeNull();
    expect(guardRedirect("/scope", p)).toBe("/");
    expect(guardRedirect("/build", { ...p, idea: "x", stage: "scope" })).toBe("/scope");
    expect(guardRedirect("/circle", { ...p, idea: "x", stage: "build" })).toBe("/build");
    expect(guardRedirect("/finish", { ...p, idea: "x", stage: "circle", circlePostId: "p-maya" })).toBe("/circle");
  });
  it("finish is reachable straight from Build when every step is done", () => {
    const step = { id: "s1", title: "T", risky: false, tags: [], help: { hint: "h", explain: "e", show: "s" } };
    const built = { ...initialProject(), idea: "x", optionId: "mini" as const, stage: "build" as const, steps: [{ ...step, status: "done" as const }] };
    expect(allStepsDone(built)).toBe(true);
    expect(allStepsDone({ ...built, steps: [{ ...step, status: "doing" as const }] })).toBe(false);
    expect(allStepsDone({ ...built, steps: [] })).toBe(false);
    expect(guardRedirect("/finish", built)).toBe("/build");
    const finished = { ...built, stage: "finish" as const, finishedAt: "2026-12-16T20:00:00.000Z" };
    expect(guardRedirect("/finish", finished)).toBeNull();
    expect(skippedStages(finished)).toEqual(["circle"]);
    expect(stepperState("/finish", "finish", skippedStages(finished))).toEqual(["done", "done", "future", "current"]);
    expect(skippedStages({ ...finished, circlePostId: "p-maya" })).toEqual([]);
  });
});
