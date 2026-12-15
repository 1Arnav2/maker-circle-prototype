import { describe, expect, it } from "vitest";
import { VERDICT_LABEL } from "./scope";
import { parseScope } from "./schema";
import { MAP_SCOPE } from "@/data/projects/map";
import { STOOL_SCOPE } from "@/data/projects/stool";

describe("scope", () => {
  it("has a label for each of the four verdicts", () => {
    expect(Object.values(VERDICT_LABEL)).toEqual(["BUILDABLE", "BUILDABLE WITH CHANGES", "HEAVY LIFT", "NOT YET"]);
  });
  it("both cached scopes match the schema", () => {
    expect(parseScope(MAP_SCOPE)).not.toBeNull();
    expect(parseScope(STOOL_SCOPE)).not.toBeNull();
  });
  it("the map has three concepts and a missing piece", () => {
    expect(MAP_SCOPE.concepts?.map((c) => c.name)).toEqual(["WARM", "COOL", "PATCHWORK"]);
    expect(MAP_SCOPE.missingPiece?.title).toBe("MISSING PIECE: touch to play needs electronics.");
    expect(MAP_SCOPE.missingPiece?.text).toBe("You knit the map. Someone else can make it talk.");
  });
  it("rejects a malformed scope", () => {
    expect(parseScope({ verdict: "maybe" })).toBeNull();
    expect(parseScope({ ...MAP_SCOPE, options: [] })).toBeNull();
    const bad = { ...MAP_SCOPE, concepts: MAP_SCOPE.concepts?.map((c) => ({ ...c, optionId: "nope" })) };
    expect(parseScope(bad)).toBeNull();
    expect(parseScope({ ...MAP_SCOPE, concepts: [{ ...MAP_SCOPE.concepts![0], palette: ["a"] }, MAP_SCOPE.concepts![1]] })).toBeNull();
  });
  it("a live answer without concepts is still valid", () => {
    const { concepts, missingPiece, ...rest } = MAP_SCOPE;
    void concepts; void missingPiece;
    expect(parseScope(rest)).not.toBeNull();
  });
});
