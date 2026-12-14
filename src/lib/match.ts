import type { Helper, Post } from "./types";

/** Skills shared by the post and the helper, in the post's tag order. */
export function overlap(post: Post, helper: Helper): string[] {
  return post.tags.filter((t) => helper.skills.includes(t));
}

/** Best available helper by skill overlap, then asks left, then name. */
export function suggestHelper(post: Post, helpers: Helper[]): Helper | null {
  const ranked = helpers
    .filter((h) => h.asksLeft > 0)
    .map((h) => ({ h, n: overlap(post, h).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || b.h.asksLeft - a.h.asksLeft || a.h.name.localeCompare(b.h.name));
  return ranked[0]?.h ?? null;
}

export interface Pick {
  helper: Helper;
  /** shared skills; empty when nobody's skills match and this is the fallback */
  skills: string[];
  exact: boolean;
}

/** Helpers who can still be asked tonight: most asks left first, then by name. */
export function availableHelpers(helpers: Helper[]): Helper[] {
  return helpers.filter((h) => h.asksLeft > 0).sort((a, b) => b.asksLeft - a.asksLeft || a.name.localeCompare(b.name));
}

/** The suggestion for a post: best skill match, else anyone with asks left, else null (everyone is full). */
export function pickHelper(post: Post, helpers: Helper[]): Pick | null {
  const best = suggestHelper(post, helpers);
  if (best) return { helper: best, skills: overlap(post, best), exact: true };
  const any = availableHelpers(helpers)[0];
  return any ? { helper: any, skills: [], exact: false } : null;
}

/** Everyone else who can be asked instead of the suggestion. */
export function otherHelpers(helpers: Helper[], exceptId?: string): Helper[] {
  return availableHelpers(helpers).filter((h) => h.id !== exceptId);
}

/** The line under Maya's card naming the suggestion. */
export function suggestionLine(pick: Pick): string {
  return `Suggested: ${pick.helper.name} · ${pick.exact ? pick.skills.join(", ") : "free to help tonight"}`;
}
