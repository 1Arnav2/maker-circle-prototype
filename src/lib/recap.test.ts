import { describe, expect, it } from "vitest";
import { formatDate, recapLines } from "./recap";
import { cp, helper } from "./fixtures.test-helpers";
import { CACHED_SCOPE, initialProject } from "@/data/seed";

describe("recap", () => {
  it("builds the four recap lines from the record", () => {
    const project = {
      ...initialProject(), scope: CACHED_SCOPE, optionId: "mini" as const, checkpoints: [cp()],
      helpedBy: "h-sam", finishedAt: "2026-12-16T21:00:00.000Z",
    };
    const lines = recapLines(project, [helper({ id: "h-sam", name: "Sam" })]);
    expect(lines.map((l) => `${l.label} · ${l.value}`)).toEqual([
      "Scoped · ONE-PETAL TEST",
      "Checkpoints · 1 saved",
      "Helped by · Sam at Thursday's circle",
      `Finished · ${formatDate("2026-12-16T21:00:00.000Z")}`,
    ]);
  });
  it("formats a date without dashes", () => {
    expect(formatDate("2026-12-16T12:00:00.000Z")).toMatch(/^Dec 1[56], 2026$/);
  });
});
