import { describe, expect, it } from "vitest";
import { helpText, LAST_WORKED_EMPTY, lastWorking, onAskNudgy, onMarkStuck, onStartStep } from "./nudgy";
import { cp, step } from "./fixtures.test-helpers";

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
  it("lastWorking ignores checkpoints that do not work", () => {
    const a = cp({ id: "a", works: true, at: "2026-12-16T19:00:00.000Z" });
    const b = cp({ id: "b", works: false, at: "2026-12-16T20:00:00.000Z" });
    expect(lastWorking([a, b])?.id).toBe("a");
  });
  it("lastWorking picks the latest working checkpoint", () => {
    const a = cp({ id: "a", at: "2026-12-16T19:00:00.000Z" });
    const b = cp({ id: "b", at: "2026-12-16T21:00:00.000Z" });
    const c = cp({ id: "c", at: "2026-12-16T20:00:00.000Z" });
    expect(lastWorking([a, b, c])?.id).toBe("b");
  });
  it("lastWorking is null with no checkpoints", () => {
    expect(lastWorking([])).toBeNull();
  });
  it("has an empty state for the last-worked sheet before any checkpoint", () => {
    expect(lastWorking([])).toBeNull();
    expect(LAST_WORKED_EMPTY).toBe("Nothing saved yet. Finish a step, then tap Save checkpoint.");
  });
});
