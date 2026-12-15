import { parseScope } from "@/lib/schema";
import type { CircleNight, ProjectPack, ScopeResult, StepSeed } from "@/lib/types";

/**
 * The Talking Map (CHANGE 02, Film v3). Maya knits a map of New York for the
 * neighborhood library. Press a block and a small speaker tells a story about that place.
 * Every person here is fictional.
 */

const steps: StepSeed[] = [
  {
    id: "m1", title: "Knit the Manhattan blocks", risky: false, tags: ["knitting"],
    help: {
      hint: "Same stitch count on every block.",
      explain: "Blocks that match in size join flat later, so count each one.",
      show: "Cast on 20 stitches, knit 28 rows in stockinette, bind off, and pin each block to 10 cm.",
    },
  },
  {
    id: "m2", title: "Knit the Brooklyn blocks, including the bodega block", risky: false, tags: ["knitting"],
    help: {
      hint: "Work the awning in your accent yarn.",
      explain: "The bodega block is the one people press first, so it should stand out.",
      show: "Knit the block as usual, then add 4 rows of accent stripes at the top for the awning.",
    },
  },
  {
    id: "m3", title: "Stitch a touch pad in conductive yarn on one test block", risky: true, tags: ["sewing", "knitting"],
    help: {
      hint: "Try it on a spare block first.",
      explain: "Conductive yarn is hard to pick out once it is sewn in, so test on a spare.",
      show: "Sew a 3 cm square of conductive yarn on a spare block and leave a 15 cm tail for the board.",
    },
  },
  {
    id: "m4", title: "Make the touch pad play a sound", risky: true, tags: ["electronics", "sensors"], partId: "p-switch",
    stuckQuestion: "The pad works through thin cotton but not through thick knit.",
    tried: "Tied the tail to the board, pressed hard, still silent.",
    help: {
      hint: "Conductive yarn pads connect to a touch board. Test one pad before stitching the rest.",
      explain: "A touch board senses a hand through the pad. Thick knit can block it, so test one pad first.",
      show: "Clip the pad's tail to pin 1, load one sound, and press. If it stays silent, the board needs a more sensitive setting.",
    },
  },
  {
    id: "m5", title: "Record the neighbors' stories", risky: false, tags: ["voice", "storytelling"],
    help: {
      hint: "One short story per block.",
      explain: "Short clips keep people pressing more blocks.",
      show: "Ask each neighbor one question, record 15 seconds on your phone, and name the file after the block.",
    },
  },
  {
    id: "m6", title: "Join all blocks and mount the speaker", risky: false, tags: ["sewing", "electronics"],
    help: {
      hint: "Join in rows, then rows together.",
      explain: "Rows keep the borough shapes lined up as the map grows.",
      show: "Mattress stitch each row, join the rows, then sew a pocket on the back for the board and speaker.",
    },
  },
];

const scope = parseScope({
  verdict: "buildable_with_changes",
  reason: "You can knit every block. Touch to play needs electronics, so bring that part to the Circle.",
  options: [
    { id: "map", name: "TALKING MAP", time: "3 weekends · plus one Thursday", summary: "Knitted blocks, a touch pad in each, one small speaker.", steps },
  ],
  partsHave: ["6 yarn colors", "Needles", "A stitch marker set"],
  partsNeed: ["Conductive yarn", "A touch and sound board", "A small speaker"],
  riskySteps: ["Stitch a touch pad in conductive yarn on one test block", "Make the touch pad play a sound"],
  firstStep: "Knit one Manhattan block and pin it to 10 cm.",
  concepts: [
    { id: "warm", name: "WARM", style: "warm", summary: "Brick and cream, like old brownstones.", palette: ["brick", "cream", "rust"], optionId: "map" },
    { id: "cool", name: "COOL", style: "cool", summary: "Charcoal and slate, like the river at night.", palette: ["charcoal", "slate", "stone"], optionId: "map" },
    { id: "patchwork", name: "PATCHWORK", style: "patchwork", summary: "Every block a different yarn, like the city.", palette: ["brick", "slate", "cream"], optionId: "map" },
  ],
  missingPiece: {
    title: "MISSING PIECE: touch to play needs electronics.",
    text: "You knit the map. Someone else can make it talk.",
  },
});
if (!scope) throw new Error("map scope does not match ScopeResultSchema");
export const MAP_SCOPE: ScopeResult = scope;

function circle(): CircleNight {
  return {
    title: "THURSDAY MAKER CIRCLE",
    venue: "Shared workshop, Brooklyn",
    time: "Thu 7 to 9 pm",
    agenda: "15 min welcome, 60 min making, 15 min share",
    helpers: [
      {
        id: "h-leo", name: "Leo", skills: ["electronics", "sensors"], asksLeft: 2, avatar: "leo", style: "minimal",
        distance: "2 km away", recentBuild: "just built a touch sensor",
        introYes: "Leo said yes. He can try his sensor on your map Thursday.",
      },
      { id: "h-jo", name: "Jo", skills: ["knitting", "storytelling"], asksLeft: 2, avatar: "jo", style: "patchwork" },
      { id: "h-priya", name: "Priya", skills: ["electronics", "wiring", "sewing"], asksLeft: 2, avatar: "priya", style: "bold" },
      { id: "h-sam", name: "Sam", skills: ["voice", "woodworking"], asksLeft: 0, avatar: "sam", style: "classic" },
    ],
    parts: [
      { id: "p-maya", title: "Knit 18 Manhattan and Brooklyn blocks", tags: ["knitting"], needs: "knitting", status: "done", ownerId: "maya", blocks: 12, payLabel: "18 blocks knitted" },
      { id: "p-switch", title: "Touch switch through knit", tags: ["electronics", "sensors"], needs: "electronics, sensors", status: "open", blocks: 3, payLabel: "touch switch" },
      { id: "p-wire", title: "Wire 12 blocks to the board", tags: ["electronics", "wiring"], needs: "electronics", status: "open", blocks: 3, payLabel: "wiring" },
      { id: "p-queens", title: "Knit 6 Queens blocks", tags: ["knitting"], needs: "knitting", status: "open", blocks: 3, payLabel: "6 Queens blocks" },
      { id: "p-pads", title: "Stitch pads on 8 blocks", tags: ["sewing"], needs: "sewing", status: "open", blocks: 2, payLabel: "8 touch pads" },
      { id: "p-stories", title: "Record 4 neighbor stories", tags: ["voice", "storytelling"], needs: "voice", status: "open", blocks: 1, payLabel: "4 neighbor stories" },
    ],
  };
}

export const MAP_PACK: ProjectPack = {
  id: "map",
  art: "map",
  noun: "map",
  makesVerb: "knits",
  request: {
    from: "Neighborhood library",
    text: "A map of New York you can touch and hear.",
    pay: "Paid per part.",
    commission: "Commissioned by the neighborhood library. Each maker is paid for their part.",
  },
  demoIdea: "A knitted map of NYC. Press a block and it tells a story about that place.",
  demoPhoto: "yarn-shelf",
  demoSkill: "some",
  photoLabel: "Maya's yarn shelf",
  shelf: [
    { id: "brick", name: "Brick", token: "red", stitch: "knit" },
    { id: "rust", name: "Rust", token: "red-deep", stitch: "stripe" },
    { id: "cream", name: "Cream", token: "bg", stitch: "knit" },
    { id: "charcoal", name: "Charcoal", token: "ink", stitch: "knit" },
    { id: "slate", name: "Slate", token: "ink-muted", stitch: "dots" },
    { id: "stone", name: "Stone", token: "line", stitch: "stripe" },
  ],
  accentTweak: "accent",
  tweaks: [
    {
      id: "accent", label: "ACCENT YARN", default: "",
      options: [
        { id: "brick", label: "Brick" }, { id: "rust", label: "Rust" }, { id: "cream", label: "Cream" },
        { id: "charcoal", label: "Charcoal" }, { id: "slate", label: "Slate" }, { id: "stone", label: "Stone" },
      ],
    },
    { id: "size", label: "SIZE", default: "m", options: [{ id: "s", label: "Small 60 cm" }, { id: "m", label: "Medium 90 cm" }, { id: "l", label: "Large 120 cm" }] },
    { id: "blocks", label: "BLOCKS", default: "24", options: [{ id: "12", label: "12" }, { id: "24", label: "24" }, { id: "48", label: "48" }] },
  ],
  have: ["6 yarn colors", "Needles", "A stitch marker set"],
  need: [
    { name: "Conductive yarn", source: "Borrow at the Circle" },
    { name: "A touch and sound board", source: "A maker nearby" },
    { name: "A small speaker", source: "Buy (about $25)" },
  ],
  thinking: ["Reading your idea...", "Checking your yarn..."],
  scope: MAP_SCOPE,
  checkpointNotes: {
    m1: "Manhattan blocks done. All pinned to 10 cm.",
    m2: "Brooklyn blocks done. Bodega block has its awning.",
    m3: "Test pad sewn. Tail left for the board.",
  },
  circle,
  mayaParts: ["p-maya"],
  stories: [
    { id: "bodega", place: "Bodega", borough: "Brooklyn", speaker: "Rafael, bodega owner", line: "My father opened this bodega in 1987. The whole block came here for coffee and news.", audio: "/stories/bodega.mp3", x: 60, y: 77 },
    { id: "laundromat", place: "Laundromat", borough: "Queens", speaker: "Grace, laundromat owner", line: "Saturday mornings, the whole street catches up here while the dryers spin.", audio: "/stories/laundromat.mp3", x: 77, y: 52 },
    { id: "library", place: "Library", borough: "Bronx", speaker: "Denise, volunteer reader", line: "I learned to read in this library. Now I read to kids here every Tuesday.", audio: "/stories/library.mp3", x: 65, y: 17 },
    { id: "bench", place: "Park bench", borough: "Manhattan", speaker: "Walter, retired bus driver", line: "I proposed on this bench in 1974. We still sit here every Sunday.", audio: "/stories/bench.mp3", x: 46, y: 42 },
  ],
  finishedLine: "MAP FINISHED. TOGETHER.",
  unveilButton: "UNVEIL AT THE LIBRARY",
  unveilCaption: "Tap a block.",
  captions: {
    start: "A paid request from the neighborhood library. Maya knits. She has never touched electronics.",
    scope: "Idea Visualizer: three versions in yarn she already owns, and the one piece she can't do alone.",
    build: "Nudgy: quiet at the bench, one hint when asked, and it knows who to call.",
    circle: "Thursday Maker Circle: one big project, standard parts, small favors.",
    finish: "The map talks. Every maker is paid for their part.",
  },
  cityLine: "Thursday Circles lighting up across NYC",
};
