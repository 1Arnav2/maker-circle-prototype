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
