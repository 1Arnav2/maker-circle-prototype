import { describe, expect, it } from "vitest";
import { advanceStage, guardRedirect, stepperState, STEPPER } from "./stage";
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
    expect(guardRedirect("/finish", { ...p, idea: "x", stage: "circle" })).toBe("/circle");
  });
});
