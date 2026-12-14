import { describe, expect, it } from "vitest";
import { IDEA_REQUIRED, ideaError } from "./start";

describe("ideaError", () => {
  it("blocks an empty or blank idea with a clear message", () => {
    expect(ideaError("")).toBe(IDEA_REQUIRED);
    expect(ideaError("   \n ")).toBe(IDEA_REQUIRED);
  });
  it("lets any real idea through", () => {
    expect(ideaError("A small wooden stool for my reading corner.")).toBeNull();
  });
});
