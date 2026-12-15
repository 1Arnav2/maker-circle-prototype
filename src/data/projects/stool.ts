import cached from "./stool.scope.json";
import { parseScope } from "@/lib/schema";
import type { CircleNight, ProjectPack, ScopeResult } from "@/lib/types";

/** The small wooden stool (CHANGE 01). Loaded with ?project=stool. Every person here is fictional. */

const scope = parseScope(cached);
if (!scope) throw new Error("stool.scope.json does not match ScopeResultSchema");
export const STOOL_SCOPE: ScopeResult = scope;

function circle(): CircleNight {
  return {
    title: "THURSDAY MAKER CIRCLE",
    venue: "Shared workshop, Brooklyn",
    time: "Thu 7 to 9 pm",
    agenda: "15 min welcome, 60 min making, 15 min share",
    helpers: [
      { id: "h-sam", name: "Sam", skills: ["woodworking", "furniture", "tools"], asksLeft: 2, avatar: "sam", style: "shaker" },
      { id: "h-priya", name: "Priya", skills: ["electronics", "soldering"], asksLeft: 3, avatar: "priya", style: "bold" },
      { id: "h-leo", name: "Leo", skills: ["3d printing", "woodworking"], asksLeft: 0, avatar: "leo", style: "minimal" },
      { id: "h-dana", name: "Dana", skills: ["sewing", "textiles", "finishing"], asksLeft: 2, avatar: "dana", style: "plain" },
    ],
    parts: [
      { id: "p-maya", title: "Cut the legs and dry-fit the seat", tags: ["woodworking"], needs: "woodworking", status: "done", ownerId: "maya", blocks: 3, payLabel: "legs and seat" },
      { id: "p-wobble", title: "Fix the wobble: one leg sits high", tags: ["woodworking", "furniture"], needs: "woodworking, furniture", status: "open", blocks: 2, payLabel: "level legs" },
      { id: "p-oil", title: "Sand and oil the seat", tags: ["finishing"], needs: "finishing", status: "open", blocks: 2, payLabel: "finish" },
      { id: "p-cushion", title: "Sew a seat cushion", tags: ["sewing", "textiles"], needs: "sewing", status: "open", blocks: 1, payLabel: "cushion" },
    ],
  };
}

export const STOOL_PACK: ProjectPack = {
  id: "stool",
  art: "stool",
  noun: "stool",
  makesVerb: "builds",
  demoIdea: "A small wooden stool for my reading corner.",
  demoPhoto: "parts-maya",
  demoSkill: "some",
  photoLabel: "Maya's wood and tools",
  shelf: [
    { id: "pine", name: "Pine", token: "line", stitch: "stripe" },
    { id: "walnut", name: "Walnut oil", token: "ink-muted", stitch: "stripe" },
    { id: "red-paint", name: "Red paint", token: "red", stitch: "plain" },
    { id: "black-paint", name: "Black paint", token: "ink", stitch: "plain" },
  ],
  accentTweak: "accent",
  tweaks: [
    {
      id: "accent", label: "SEAT EDGE", default: "",
      options: [{ id: "red-paint", label: "Red paint" }, { id: "black-paint", label: "Black paint" }, { id: "pine", label: "Bare pine" }],
    },
    { id: "height", label: "HEIGHT", default: "m", options: [{ id: "s", label: "Low 30 cm" }, { id: "m", label: "Medium 45 cm" }, { id: "l", label: "Tall 60 cm" }] },
  ],
  have: STOOL_SCOPE.partsHave,
  need: [
    { name: "Two clamps", source: "Borrow at the Circle" },
    { name: "A carpenter's square", source: "A maker nearby" },
  ],
  thinking: ["Reading your idea...", "Checking your parts..."],
  scope: STOOL_SCOPE,
  checkpointNotes: { s3: "Dry fit stands level." },
  circle,
  mayaParts: ["p-maya"],
  stories: [],
  finishedLine: "STOOL FINISHED. TOGETHER.",
  unveilButton: "SHOW IT OFF",
  unveilCaption: "Ready for the reading corner.",
  captions: {
    start: "Maya wants a stool for her reading corner. First furniture build.",
    scope: "Idea Visualizer: two versions with the wood she has, and the step she can't do alone.",
    build: "Nudgy: quiet at the bench, one hint when asked.",
    circle: "Thursday Maker Circle: one project, small parts, small favors.",
    finish: "Finished together.",
  },
  cityLine: "Thursday Circles lighting up across NYC",
};
