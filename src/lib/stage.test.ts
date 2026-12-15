import { describe, expect, it } from "vitest";
import { advanceStage, allStepsDone, canonicalPath, guardRedirect, skippedStages, stepperState, STEPPER } from "./stage";
import { initialProject } from "@/data/seed";
import { packFromSearch } from "./pack";

describe("stage", () => {
  it("advanceStage never goes backwards", () => {
    expect(advanceStage("build", "scope")).toBe("build");
    expect(advanceStage("scope", "circle")).toBe("circle");
  });
  it("stepper has five segments and marks current, done and future", () => {
    expect(STEPPER.map((s) => s.label)).toEqual(["IDEA", "SEE IT", "BUILD", "CIRCLE", "UNVEIL"]);
    expect(stepperState("/build", "circle")).toEqual(["done", "done", "current", "done", "future"]);
    expect(stepperState("/", "start")).toEqual(["current", "future", "future", "future", "future"]);
    expect(stepperState("/visualize", "scope")).toEqual(["done", "current", "future", "future", "future"]);
    expect(stepperState("/scope", "scope")).toEqual(["done", "current", "future", "future", "future"]);
  });
  it("/scope is an old name for /visualize", () => {
    expect(canonicalPath("/scope")).toBe("/visualize");
    expect(canonicalPath("/build")).toBe("/build");
  });
  it("guards send each screen back when its data is missing", () => {
    const p = initialProject();
    expect(guardRedirect("/", p)).toBeNull();
    expect(guardRedirect("/visualize", p)).toBe("/");
    expect(guardRedirect("/scope", p)).toBe("/");
    expect(guardRedirect("/build", { ...p, idea: "x", stage: "scope" })).toBe("/visualize");
    expect(guardRedirect("/circle", { ...p, idea: "x", stage: "build" })).toBe("/build");
    expect(guardRedirect("/finish", { ...p, idea: "x", stage: "circle", circleJoined: true })).toBe("/circle");
  });
  it("Unveil is reachable straight from Build when every step is done", () => {
    const step = { id: "m1", title: "T", risky: false, tags: [], help: { hint: "h", explain: "e", show: "s" } };
    const built = { ...initialProject(), idea: "x", conceptId: "patchwork", stage: "build" as const, steps: [{ ...step, status: "done" as const }] };
    expect(allStepsDone(built)).toBe(true);
    expect(allStepsDone({ ...built, steps: [] })).toBe(false);
    expect(guardRedirect("/build", built)).toBeNull();
    expect(guardRedirect("/finish", built)).toBe("/build");
    const finished = { ...built, stage: "finish" as const, finishedAt: "2026-12-16T20:00:00.000Z" };
    expect(guardRedirect("/finish", finished)).toBeNull();
    expect(skippedStages(finished)).toEqual(["circle"]);
    expect(stepperState("/finish", "finish", skippedStages(finished))).toEqual(["done", "done", "done", "future", "current"]);
    expect(skippedStages({ ...finished, circleJoined: true })).toEqual([]);
  });
  it("?project= picks a pack, anything else is ignored", () => {
    expect(packFromSearch("?project=stool")).toBe("stool");
    expect(packFromSearch("?project=map&reset=1")).toBe("map");
    expect(packFromSearch("?project=rocket")).toBeNull();
    expect(packFromSearch("")).toBeNull();
  });
});
