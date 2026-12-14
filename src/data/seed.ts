import cached from "./scope.cached.json";
import { parseScope } from "@/lib/schema";
import type { CircleNight, Project, ScopeResult, Skill } from "@/lib/types";

const scope = parseScope(cached);
if (!scope) throw new Error("scope.cached.json does not match ScopeResultSchema");
export const CACHED_SCOPE: ScopeResult = scope;

export const DEMO_IDEA = "A small wooden stool for my reading corner.";
export const DEMO_PARTS_PHOTO = "parts-maya";
export const DEMO_SKILL: Skill = "some";

/** Prefilled checkpoint notes in the demo, by step id. */
export const CHECKPOINT_NOTES: Record<string, string> = {
  s3: "Dry fit stands level.",
};

/** Scripted fix lines, by "<stepId>:<helperId>". Other pairs get a plain line naming the helper. */
export const SEED_FIXES: Record<string, string> = {
  "s4:h-sam": "Sam: set it on a flat bench, found the high leg, trimmed 2 mm. Solid now.",
};

export { MAYA_POST_ID } from "@/lib/board";

export function initialProject(): Project {
  return {
    idea: "",
    steps: [],
    checkpoints: [],
    helpLevel: "hint",
    stage: "start",
    volunteered: false,
  };
}

export function initialCircle(): CircleNight {
  return {
    title: "THURSDAY MAKER CIRCLE",
    venue: "Shared workshop · Brooklyn",
    time: "Thu · 7 to 9 pm",
    helpers: [
      { id: "h-sam", name: "Sam", skills: ["woodworking", "furniture", "tools"], asksLeft: 2, avatar: "sam" },
      { id: "h-priya", name: "Priya", skills: ["electronics", "soldering"], asksLeft: 3, avatar: "priya" },
      { id: "h-leo", name: "Leo", skills: ["3d printing", "woodworking"], asksLeft: 0, avatar: "leo" },
      { id: "h-dana", name: "Dana", skills: ["sewing", "textiles"], asksLeft: 2, avatar: "dana" },
    ],
    posts: [
      { id: "p-jo", owner: "jo", title: "Desk light strip flickers after soldering.", tried: "", tags: ["electronics"], status: "need_eyes" },
      { id: "p-ravi", owner: "ravi", title: "Sanding a guitar body. Just here to work.", tried: "", tags: ["finishing"], status: "heads_down" },
      {
        id: "p-kim", owner: "kim", title: "Tote bag strap fixed. Box stitch, not straight.", tried: "", tags: ["sewing"],
        status: "unblocked", helperId: "h-dana", fix: "Dana: switched to a box stitch at the strap.",
      },
    ],
  };
}

/** Display names for post owners. */
export const OWNER_NAMES: Record<string, string> = { maya: "Maya", jo: "Jo", ravi: "Ravi", kim: "Kim" };
