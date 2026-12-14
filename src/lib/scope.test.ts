import { describe, expect, it } from "vitest";
import { VERDICT_LABEL } from "./scope";
import { parseScope } from "./schema";
import { CACHED_SCOPE } from "@/data/seed";

describe("scope", () => {
  it("has a label for each of the four verdicts", () => {
    expect(Object.values(VERDICT_LABEL)).toEqual(["BUILDABLE", "BUILDABLE WITH CHANGES", "HEAVY LIFT", "NOT YET"]);
  });
  it("the cached scope matches the schema", () => {
    expect(parseScope(CACHED_SCOPE)).not.toBeNull();
    expect(CACHED_SCOPE.verdict).toBe("buildable_with_changes");
  });
  it("rejects a malformed scope", () => {
    expect(parseScope({ verdict: "maybe" })).toBeNull();
    expect(parseScope({ ...CACHED_SCOPE, options: [CACHED_SCOPE.options[0]] })).toBeNull();
  });
});
