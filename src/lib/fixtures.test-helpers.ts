import type { BoardPart, Checkpoint, Helper, Step } from "./types";

export function step(over: Partial<Step> = {}): Step {
  return {
    id: "s1", title: "Do a thing", risky: false, tags: ["code"], status: "todo",
    help: { hint: "h", explain: "e", show: "s" },
    ...over,
  };
}
export function cp(over: Partial<Checkpoint> = {}): Checkpoint {
  return { id: "c1", stepId: "s1", note: "n", photo: "p", works: true, at: "2026-12-16T19:00:00.000Z", ...over };
}
export function helper(over: Partial<Helper> = {}): Helper {
  return { id: "h1", name: "Hal", skills: [], asksLeft: 1, avatar: "sam", ...over };
}
export function part(over: Partial<BoardPart> = {}): BoardPart {
  return { id: "p1", title: "t", tags: [], needs: "", status: "open", blocks: 1, payLabel: "a part", ...over };
}
