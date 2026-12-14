import { lastWorking } from "./nudgy";
import type { CircleNight, Helper, Post, PostStatus, Project, StepSeed } from "./types";

export const MAYA_POST_ID = "p-maya";

export function createPostFromProject(project: Project, stuckStep: StepSeed, now: string): Post {
  void now;
  const photo = lastWorking(project.checkpoints)?.photo;
  const post: Post = {
    id: MAYA_POST_ID,
    owner: "maya",
    title: stuckStep.stuckQuestion ?? `Stuck on: ${stuckStep.title}`,
    tried: stuckStep.tried ?? "",
    tags: [...stuckStep.tags],
    status: "need_eyes",
    stepId: stuckStep.id,
  };
  if (photo) post.photo = photo;
  return post;
}

/** Put the post first, replacing any older post with the same id. */
export function upsertPost(circle: CircleNight, post: Post): CircleNight {
  return { ...circle, posts: [post, ...circle.posts.filter((p) => p.id !== post.id)] };
}

/** Remove a post, e.g. Maya's old card after she switches to a different version. */
export function removePost(circle: CircleNight, postId: string): CircleNight {
  return { ...circle, posts: circle.posts.filter((p) => p.id !== postId) };
}

export function askHelper(circle: CircleNight, postId: string, helperId: string): CircleNight {
  const post = circle.posts.find((p) => p.id === postId);
  const helper = circle.helpers.find((h) => h.id === helperId);
  if (!post || post.status !== "need_eyes") throw new Error("Post is not waiting for eyes");
  if (!helper || helper.asksLeft <= 0) throw new Error("Helper is full tonight");
  return {
    ...circle,
    helpers: circle.helpers.map((h) => (h.id === helperId ? { ...h, asksLeft: Math.max(0, h.asksLeft - 1) } : h)),
    posts: circle.posts.map((p) => (p.id === postId ? { ...p, status: "matched", helperId } : p)),
  };
}

export function markUnblocked(circle: CircleNight, postId: string, fix: string): CircleNight {
  const post = circle.posts.find((p) => p.id === postId);
  if (!post || post.status !== "matched") throw new Error("Post is not matched yet");
  return { ...circle, posts: circle.posts.map((p) => (p.id === postId ? { ...p, status: "unblocked", fix } : p)) };
}

export const SELF_FIX = "Maya: took a break, came back, and sorted it out.";
export const EVERYONE_BUSY = "Everyone is busy tonight.";

/** The "what fixed it" line: the scripted fix for that step and helper, else a plain one naming the helper. */
export function fixFor(post: Post, helper: Helper | undefined, seedFixes: Record<string, string>): string {
  if (!helper) return SELF_FIX;
  return seedFixes[`${post.stepId}:${helper.id}`] ?? `${helper.name}: looked at it with Maya at the bench. Back on track.`;
}

/** No helper has asks left: Maya can still unblock her own card, so the night never dead-ends. */
export function selfUnblock(circle: CircleNight, postId: string): CircleNight {
  const post = circle.posts.find((p) => p.id === postId);
  if (!post || post.status !== "need_eyes") throw new Error("Post is not waiting for eyes");
  return { ...circle, posts: circle.posts.map((p) => (p.id === postId ? { ...p, status: "unblocked", fix: SELF_FIX } : p)) };
}

export type Column = Exclude<PostStatus, "matched">;
export const COLUMNS: { id: Column; label: string }[] = [
  { id: "need_eyes", label: "NEED EYES" },
  { id: "heads_down", label: "HEADS DOWN" },
  { id: "unblocked", label: "UNBLOCKED" },
];

/** Matched posts stay at the top of NEED EYES. */
export function postsByColumn(posts: Post[]): Record<Column, Post[]> {
  return {
    need_eyes: [...posts.filter((p) => p.status === "matched"), ...posts.filter((p) => p.status === "need_eyes")],
    heads_down: posts.filter((p) => p.status === "heads_down"),
    unblocked: posts.filter((p) => p.status === "unblocked"),
  };
}

export function asksLabel(n: number): string {
  if (n <= 0) return "Full tonight";
  return `${n} ${n === 1 ? "ask" : "asks"} left tonight`;
}
