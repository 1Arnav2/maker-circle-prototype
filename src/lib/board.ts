import type { BoardPart, CircleNight, Helper, PartStatus, Project, StepSeed } from "./types";

/** The project board (CHANGE 02 §2.4): one big project, standard parts. */

export const MAYA = "maya";

export const PART_COLUMNS: { id: PartStatus; label: string }[] = [
  { id: "open", label: "OPEN PARTS" },
  { id: "in_progress", label: "IN PROGRESS" },
  { id: "done", label: "DONE" },
];

export function partsByColumn(parts: BoardPart[]): Record<PartStatus, BoardPart[]> {
  return {
    open: parts.filter((p) => p.status === "open"),
    in_progress: parts.filter((p) => p.status === "in_progress"),
    done: parts.filter((p) => p.status === "done"),
  };
}

function update(circle: CircleNight, partId: string, fn: (p: BoardPart) => BoardPart): CircleNight {
  return { ...circle, parts: circle.parts.map((p) => (p.id === partId ? fn(p) : p)) };
}

/** Ask a helper to take an open part: it moves to IN PROGRESS and the helper has one ask less tonight. */
export function askForPart(circle: CircleNight, partId: string, helperId: string): CircleNight {
  const part = circle.parts.find((p) => p.id === partId);
  const helper = circle.helpers.find((h) => h.id === helperId);
  if (!part || part.status !== "open") throw new Error("Part is not open");
  if (!helper || helper.asksLeft <= 0) throw new Error("Helper is full tonight");
  const next = update(circle, partId, (p) => ({ ...p, status: "in_progress", ownerId: helperId }));
  return { ...next, helpers: next.helpers.map((h) => (h.id === helperId ? { ...h, asksLeft: h.asksLeft - 1 } : h)) };
}

/** Maya takes an open part herself (when every helper is full), so the board never dead-ends. */
export function takePartMyself(circle: CircleNight, partId: string): CircleNight {
  const part = circle.parts.find((p) => p.id === partId);
  if (!part || part.status !== "open") throw new Error("Part is not open");
  return update(circle, partId, (p) => ({ ...p, status: "in_progress", ownerId: MAYA }));
}

export function markPartDone(circle: CircleNight, partId: string): CircleNight {
  const part = circle.parts.find((p) => p.id === partId);
  if (!part || part.status !== "in_progress") throw new Error("Part is not in progress");
  return update(circle, partId, (p) => ({ ...p, status: "done" }));
}

export function allPartsDone(circle: CircleNight): boolean {
  return circle.parts.length > 0 && circle.parts.every((p) => p.status === "done");
}

/** Blocks finished and blocks in all, for the mini map. */
export function boardProgress(circle: CircleNight): { done: number; total: number } {
  const total = circle.parts.reduce((n, p) => n + p.blocks, 0);
  const done = circle.parts.filter((p) => p.status === "done").reduce((n, p) => n + p.blocks, 0);
  return { done, total };
}

/** The note on a part Maya put on the board from her bench. */
export function sharedNote(step: StepSeed): string {
  return step.stuckQuestion ? `From Maya's bench · ${step.stuckQuestion}` : `From Maya's bench · ${step.title}`;
}

/** Mark the parts Maya shared from Build, so the board shows where they came from. */
export function applyShared(circle: CircleNight, project: Project): CircleNight {
  const notes = new Map<string, string>();
  for (const s of project.steps) if (s.partId && project.sharedPartIds.includes(s.partId)) notes.set(s.partId, sharedNote(s));
  return { ...circle, parts: circle.parts.map((p) => (notes.has(p.id) ? { ...p, sharedNote: notes.get(p.id) } : p)) };
}

/** Everyone who finished a part, Maya first, each with what they made. */
export function makersOf(circle: CircleNight): { id: string; labels: string[] }[] {
  const out = new Map<string, string[]>();
  out.set(MAYA, []);
  for (const p of circle.parts) {
    if (p.status !== "done" || !p.ownerId) continue;
    out.set(p.ownerId, [...(out.get(p.ownerId) ?? []), p.payLabel]);
  }
  return [...out.entries()].map(([id, labels]) => ({ id, labels }));
}

export function asksLabel(n: number): string {
  if (n <= 0) return "Full tonight";
  return `${n} ${n === 1 ? "ask" : "asks"} left tonight`;
}

export function ownerName(ownerId: string | undefined, helpers: Helper[]): string {
  if (ownerId === MAYA) return "Maya";
  return helpers.find((h) => h.id === ownerId)?.name ?? "";
}

export const FAVOR_NOTE = "A small favor never commits anyone to the whole project.";
export const EVERYONE_BUSY = "Everyone is busy tonight.";
