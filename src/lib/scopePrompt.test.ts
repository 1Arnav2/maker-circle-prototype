import { describe, expect, it } from "vitest";
import { SCOPE_SYSTEM, scopePrompt, stripEmDashes, isLiveScope } from "./scopePrompt";

describe("scope prompt", () => {
  it("only goes live when DEMO_MODE is false and a key exists", () => {
    expect(isLiveScope({})).toBe(false);
    expect(isLiveScope({ DEMO_MODE: "true", ANTHROPIC_API_KEY: "k" })).toBe(false);
    expect(isLiveScope({ DEMO_MODE: "false" })).toBe(false);
    expect(isLiveScope({ DEMO_MODE: "false", ANTHROPIC_API_KEY: "k" })).toBe(true);
    expect(isLiveScope({ DEMO_MODE: "false", LLM_PROVIDER: "google", ANTHROPIC_API_KEY: "k" })).toBe(false);
    expect(isLiveScope({ DEMO_MODE: "false", LLM_PROVIDER: "google", GOOGLE_GENERATIVE_AI_API_KEY: "k" })).toBe(true);
  });
  it("builds a plain prompt", () => {
    expect(scopePrompt("A lamp", "some", true)).toBe("Idea: A lamp\nSkill level: some experience\nParts photo: attached");
    expect(scopePrompt("A map", "new", false, ["brick", "slate"])).toBe("Idea: A map\nSkill level: new\nParts photo: none\nShelf: brick, slate");
  });
  it("asks for three concepts and a missing piece", () => {
    expect(SCOPE_SYSTEM).toContain("concepts: exactly three visual versions");
    expect(SCOPE_SYSTEM).toContain("missingPiece");
  });
  it("removes em dashes from model output", () => {
    const d = String.fromCharCode(0x2014);
    expect(stripEmDashes({ a: `x${d}y`, b: [`z${d}`] })).toEqual({ a: "x, y", b: ["z, "] });
  });
});
