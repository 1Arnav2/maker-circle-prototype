import type { BoardPart, Helper } from "./types";

/** Anything with skill tags: a board part or a build step. */
export interface Tagged {
  tags: string[];
}

/** Skills shared by the part and the helper, in the part's tag order. */
export function overlap(item: Tagged, helper: Helper): string[] {
  return item.tags.filter((t) => helper.skills.includes(t));
}

/** Best available helper by skill overlap, then asks left, then name. */
export function suggestHelper(item: Tagged, helpers: Helper[]): Helper | null {
  const ranked = helpers
    .filter((h) => h.asksLeft > 0)
    .map((h) => ({ h, n: overlap(item, h).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || b.h.asksLeft - a.h.asksLeft || a.h.name.localeCompare(b.h.name));
  return ranked[0]?.h ?? null;
}

export type MatchKind = "skills" | "creative" | "free";

export interface Pick {
  helper: Helper;
  /** shared skills; empty when nobody's skills match and this is the fallback */
  skills: string[];
  kind: MatchKind;
}

/** Helpers who can still be asked tonight: most asks left first, then by name. */
export function availableHelpers(helpers: Helper[]): Helper[] {
  return helpers.filter((h) => h.asksLeft > 0).sort((a, b) => b.asksLeft - a.asksLeft || a.name.localeCompare(b.name));
}

/**
 * The suggestion for a part. Rule 1, skills match: the most shared skills, then asks left.
 * Rule 2, creative match: among those with the same skill overlap, a helper who shares the
 * project's style wins and the match is labeled creative. Else anyone with asks left; else null.
 */
export function pickForPart(part: Tagged, helpers: Helper[], style?: string): Pick | null {
  const ranked = helpers
    .filter((h) => h.asksLeft > 0)
    .map((h) => ({ h, n: overlap(part, h).length, same: Boolean(style) && h.style === style }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || Number(b.same) - Number(a.same) || b.h.asksLeft - a.h.asksLeft || a.h.name.localeCompare(b.h.name));
  const best = ranked[0];
  if (best) return { helper: best.h, skills: overlap(part, best.h), kind: best.same ? "creative" : "skills" };
  const any = availableHelpers(helpers)[0];
  return any ? { helper: any, skills: [], kind: "free" } : null;
}

/** Everyone else who can be asked instead of the suggestion. */
export function otherHelpers(helpers: Helper[], exceptId?: string): Helper[] {
  return availableHelpers(helpers).filter((h) => h.id !== exceptId);
}

export const MATCH_LABEL: Record<MatchKind, string> = {
  skills: "Skills match",
  creative: "Creative match",
  free: "Free to help tonight",
};

/** The line under a part naming the suggestion. */
export function suggestionLine(pick: Pick): string {
  if (pick.kind === "free") return `Suggested: ${pick.helper.name} · free to help tonight`;
  return `Suggested: ${pick.helper.name} · ${MATCH_LABEL[pick.kind].toLowerCase()} · ${pick.skills.join(", ")}`;
}

/** The two kinds of match shown on the Circle screen, picked from tonight's helpers and parts. */
export function matchExamples(parts: BoardPart[], helpers: Helper[], style?: string): { skills?: Pick & { part: BoardPart }; creative?: Pick & { part: BoardPart } } {
  const out: { skills?: Pick & { part: BoardPart }; creative?: Pick & { part: BoardPart } } = {};
  for (const part of parts) {
    if (part.status === "done") continue;
    const pick = pickForPart(part, helpers, style);
    if (!pick) continue;
    if (pick.kind === "skills" && !out.skills) out.skills = { ...pick, part };
    if (pick.kind === "creative" && !out.creative) out.creative = { ...pick, part };
  }
  return out;
}
