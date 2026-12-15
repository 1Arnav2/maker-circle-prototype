import { describe, expect, it } from "vitest";
import { allPartsDone, applyShared, askForPart, asksLabel, boardProgress, makersOf, markPartDone, ownerName, partsByColumn, sharedNote, takePartMyself } from "./board";
import { pickForPart } from "./match";
import { helper, part, step } from "./fixtures.test-helpers";
import { initialCircle, initialProject } from "@/data/seed";
import type { CircleNight } from "./types";

function small(): CircleNight {
  return { title: "T", venue: "V", time: "X", agenda: "A", helpers: [helper({ id: "h", asksLeft: 1 })], parts: [part({ id: "p" })] };
}

describe("project board", () => {
  it("ask moves an open part to in progress and uses one ask", () => {
    const a = askForPart(small(), "p", "h");
    expect(a.parts[0]).toMatchObject({ status: "in_progress", ownerId: "h" });
    expect(a.helpers[0].asksLeft).toBe(0);
    const b = markPartDone(a, "p");
    expect(b.parts[0].status).toBe("done");
    expect(allPartsDone(b)).toBe(true);
  });
  it("refuses a full helper and parts in the wrong column", () => {
    const a = askForPart(small(), "p", "h");
    expect(() => askForPart(a, "p", "h")).toThrow();
    expect(() => markPartDone(small(), "p")).toThrow();
    const full = { ...small(), helpers: [helper({ id: "h", asksLeft: 0 })] };
    expect(() => askForPart(full, "p", "h")).toThrow();
  });
  it("Maya can take a part herself when everyone is full", () => {
    const c = takePartMyself(small(), "p");
    expect(c.parts[0]).toMatchObject({ status: "in_progress", ownerId: "maya" });
    expect(c.helpers[0].asksLeft).toBe(1);
  });
  it("groups parts into the three columns", () => {
    const cols = partsByColumn(initialCircle("map").parts);
    expect(cols.done.map((p) => p.id)).toEqual(["p-maya"]);
    expect(cols.open).toHaveLength(5);
    expect(cols.in_progress).toHaveLength(0);
  });
  it("the mini map fills as parts finish", () => {
    const c = initialCircle("map");
    const before = boardProgress(c);
    expect(before.total).toBe(24);
    expect(before.done).toBe(12);
    const after = markPartDone(askForPart(c, "p-switch", "h-leo"), "p-switch");
    expect(boardProgress(after).done).toBe(15);
  });
  it("every open map part can be finished with tonight's asks", () => {
    let c = initialCircle("map");
    for (const p of c.parts.filter((x) => x.status === "open")) {
      const pick = pickForPart(p, c.helpers, "patchwork");
      expect(pick, p.id).not.toBeNull();
      c = markPartDone(askForPart(c, p.id, pick!.helper.id), p.id);
    }
    expect(allPartsDone(c)).toBe(true);
    expect(makersOf(c).map((m) => m.id)).toEqual(["maya", "h-leo", "h-priya", "h-jo"]);
  });
  it("marks a part Maya shared from her bench", () => {
    const project = { ...initialProject("map"), steps: [step({ id: "m4", partId: "p-switch", stuckQuestion: "Q?" })], sharedPartIds: ["p-switch"] };
    const c = applyShared(initialCircle("map"), project);
    expect(c.parts.find((p) => p.id === "p-switch")?.sharedNote).toBe("From Maya's bench · Q?");
    expect(sharedNote(step({ title: "Glue it" }))).toBe("From Maya's bench · Glue it");
  });
  it("labels asks left", () => {
    expect(asksLabel(0)).toBe("Full tonight");
    expect(asksLabel(1)).toBe("1 ask left tonight");
    expect(asksLabel(2)).toBe("2 asks left tonight");
  });
  it("names owners", () => {
    const c = initialCircle("map");
    expect(ownerName("maya", c.helpers)).toBe("Maya");
    expect(ownerName("h-leo", c.helpers)).toBe("Leo");
    expect(ownerName(undefined, c.helpers)).toBe("");
  });
});
