import { describe, expect, it } from "vitest";
import { askHelper, asksLabel, fixFor, removePost, selfUnblock, SELF_FIX, createPostFromProject, markUnblocked, postsByColumn, upsertPost } from "./board";
import { cp, helper, post, step } from "./fixtures.test-helpers";
import { initialCircle, initialProject } from "@/data/seed";
import type { CircleNight } from "./types";

const NOW = "2026-12-16T19:00:00.000Z";

function circleWith(): CircleNight {
  return { title: "T", venue: "V", time: "X", helpers: [helper({ id: "h", asksLeft: 1 })], posts: [post({ id: "p" })] };
}

describe("board", () => {
  it("creates a post from the stuck step and the last working checkpoint", () => {
    const project = { ...initialProject(), checkpoints: [cp({ photo: "checkpoint-s3" })] };
    const p = createPostFromProject(project, step({ id: "s4", tags: ["woodworking", "furniture"], stuckQuestion: "Q?", tried: "T." }), NOW);
    expect(p).toMatchObject({ owner: "maya", title: "Q?", tried: "T.", tags: ["woodworking", "furniture"], photo: "checkpoint-s3", status: "need_eyes" });
  });
  it("falls back when the step has no seed question", () => {
    const p = createPostFromProject(initialProject(), step({ title: "Glue it" }), NOW);
    expect(p.title).toBe("Stuck on: Glue it");
    expect(p.tried).toBe("");
    expect(p.photo).toBeUndefined();
  });
  it("happy path: ask then unblock", () => {
    const a = askHelper(circleWith(), "p", "h");
    expect(a.posts[0]).toMatchObject({ status: "matched", helperId: "h" });
    expect(a.helpers[0].asksLeft).toBe(0);
    const b = markUnblocked(a, "p", "Fixed.");
    expect(b.posts[0]).toMatchObject({ status: "unblocked", fix: "Fixed." });
  });
  it("throws when asking a full helper, and asks never go below 0", () => {
    const c = circleWith();
    c.helpers[0].asksLeft = 0;
    expect(() => askHelper(c, "p", "h")).toThrow();
    expect(c.helpers[0].asksLeft).toBe(0);
  });
  it("throws when asking for a post that is not need_eyes", () => {
    const a = askHelper(circleWith(), "p", "h");
    expect(() => askHelper(a, "p", "h")).toThrow();
  });
  it("throws when unblocking before a match", () => {
    expect(() => markUnblocked(circleWith(), "p", "x")).toThrow();
  });
  it("upsertPost puts the post first and replaces an old one with the same id", () => {
    const c = initialCircle();
    const once = upsertPost(c, post({ id: "p-maya" }));
    const twice = upsertPost(once, post({ id: "p-maya", title: "new" }));
    expect(twice.posts[0]).toMatchObject({ id: "p-maya", title: "new" });
    expect(twice.posts.filter((p) => p.id === "p-maya")).toHaveLength(1);
  });
  it("groups posts into columns with matched at the top of need eyes", () => {
    const c: CircleNight = { ...circleWith(), posts: [
      post({ id: "a", status: "need_eyes" }), post({ id: "b", status: "matched" }),
      post({ id: "c", status: "heads_down" }), post({ id: "d", status: "unblocked" }),
    ] };
    const cols = postsByColumn(c.posts);
    expect(cols.need_eyes.map((p) => p.id)).toEqual(["b", "a"]);
    expect(cols.heads_down.map((p) => p.id)).toEqual(["c"]);
    expect(cols.unblocked.map((p) => p.id)).toEqual(["d"]);
  });
  it("asksLabel uses singular for one", () => {
    expect(asksLabel(1)).toBe("1 ask left tonight");
    expect(asksLabel(2)).toBe("2 asks left tonight");
    expect(asksLabel(0)).toBe("Full tonight");
  });
  it("removes a post by id", () => {
    expect(removePost(circleWith(), "p").posts).toEqual([]);
  });
  it("uses the scripted fix for Sam on step 4, a plain line for anyone else", () => {
    const seed = { "s4:h-sam": "Scripted." };
    const sam = helper({ id: "h-sam", name: "Sam" });
    const priya = helper({ id: "h-priya", name: "Priya" });
    expect(fixFor(post({ stepId: "s4" }), sam, seed)).toBe("Scripted.");
    expect(fixFor(post({ stepId: "s1" }), sam, seed)).toBe("Sam: looked at it with Maya at the bench. Back on track.");
    expect(fixFor(post({ stepId: "s4" }), priya, seed)).toBe("Priya: looked at it with Maya at the bench. Back on track.");
    expect(fixFor(post({ stepId: "s4" }), undefined, seed)).toBe(SELF_FIX);
  });
  it("lets Maya unblock her own card when nobody can be asked", () => {
    const c = selfUnblock(circleWith(), "p");
    expect(c.posts[0]).toMatchObject({ status: "unblocked", fix: SELF_FIX });
    expect(() => selfUnblock(c, "p")).toThrow();
  });
  it("records which step a post is about", () => {
    expect(createPostFromProject(initialProject(), step({ id: "s5" }), NOW).stepId).toBe("s5");
  });
});
