import { describe, expect, it } from "vitest";
import { payLines, recapLines } from "./recap";
import { askForPart, markPartDone } from "./board";
import { pickForPart } from "./match";
import { initialCircle, initialProject } from "@/data/seed";
import { MAP_PACK, MAP_SCOPE } from "@/data/projects/map";
import { STOOL_PACK } from "@/data/projects/stool";
import { cp } from "./fixtures.test-helpers";
import type { CircleNight, Project } from "./types";

function finishedBoard(): CircleNight {
  let c = initialCircle("map");
  for (const p of c.parts.filter((x) => x.status === "open")) {
    c = markPartDone(askForPart(c, p.id, pickForPart(p, c.helpers, "patchwork")!.helper.id), p.id);
  }
  return c;
}

const together: Project = {
  ...initialProject("map"), idea: "x", scope: MAP_SCOPE, conceptId: "patchwork", requestTaken: true, getPaid: true, withOthers: true,
  checkpoints: [cp({ id: "a" }), cp({ id: "b" })], intro: { helperId: "h-leo", stepId: "m4", state: "accepted" },
  circleJoined: true, finishedAt: "2026-12-17T20:00:00.000Z", stage: "finish",
};

describe("recap", () => {
  it("tells the whole story from the record", () => {
    expect(recapLines(together, finishedBoard())).toEqual([
      { label: "Idea", value: "seen in 3 versions, picked PATCHWORK" },
      { label: "Nudgy", value: "saved 2 checkpoints" },
      { label: "Introduced to", value: "Leo" },
      { label: "Circle", value: "4 makers at Thursday's Circle" },
      { label: "Unveiled", value: "Dec 17, 2026" },
    ]);
  });
  it("solo: no intro line, made on my own, one checkpoint", () => {
    const solo = { ...together, intro: undefined, circleJoined: false, checkpoints: [cp()] };
    const lines = recapLines(solo, initialCircle("map"));
    expect(lines.map((l) => l.label)).toEqual(["Idea", "Nudgy", "Circle", "Unveiled"]);
    expect(lines[1].value).toBe("saved 1 checkpoint");
    expect(lines[2].value).toBe("made it on my own");
  });
  it("a declined intro is not in the recap", () => {
    const lines = recapLines({ ...together, intro: { helperId: "h-leo", stepId: "m4", state: "declined" } }, finishedBoard());
    expect(lines.some((l) => l.label === "Introduced to")).toBe(false);
  });
});

describe("pay card", () => {
  it("pays each maker for their part", () => {
    expect(payLines(together, finishedBoard(), MAP_PACK)).toEqual([
      { name: "Maya", part: "18 blocks knitted" },
      { name: "Leo", part: "touch switch" },
      { name: "Priya", part: "wiring, 8 touch pads" },
      { name: "Jo", part: "6 Queens blocks, 4 neighbor stories" },
    ]);
  });
  it("only when the maker chose Get paid on a request she took", () => {
    expect(payLines({ ...together, getPaid: false }, finishedBoard(), MAP_PACK)).toBeNull();
    expect(payLines({ ...together, getPaid: undefined }, finishedBoard(), MAP_PACK)).toBeNull();
    expect(payLines({ ...together, requestTaken: false }, finishedBoard(), MAP_PACK)).toBeNull();
    expect(payLines(together, finishedBoard(), STOOL_PACK)).toBeNull();
  });
  it("solo: Maya is paid for the whole map", () => {
    expect(payLines({ ...together, circleJoined: false }, initialCircle("map"), MAP_PACK)).toEqual([{ name: "Maya", part: "the whole map" }]);
  });
});
