# CHANGE 01: Maya builds a wooden stool, not a desk flower

Decided by Arnav, Dec 13. Applies to the prototype and the film. Unattended mode still applies: do not ask, apply this, verify, log it in STATUS.md.

## Why
A light-up flower needs explaining. A wooden stool doesn't. Everyone knows "measure twice, cut once", so the irreversible step (cutting, gluing legs) and the stuck moment (a wobble) read instantly. It also ties back to Make-Path's furniture origin and our evidence: the $80 walnut miscut, and Daniel's part that fit in CAD but not in reality.

## What changes (content only, no logic changes)
1. `src/data/scope.cached.json`: replace with §2 below.
2. `src/data/seed.ts`: idea text, checkpoint prefill, helpers, other posts, fix text per §3.
3. `src/components/art/PartsArt.tsx`: pine board, hand saw, drill, wood glue bottle, a few screws, sandpaper. Same line style.
4. `src/components/art/CheckpointArt.tsx`: a square stool seat with four legs clamped on, standing level, short spark lines.
5. `src/components/art/FinishBadge.tsx`: unchanged.
6. `e2e/demoPath.ts`: follow the new click path in §4.
7. Tests in `src/lib/*.test.ts` that use flower fixtures: swap to stool tags (`woodworking`) so they still prove the same rules. Do not change the rules.
8. `docs/04_Demo_Script_and_Seed_Data.md`: replace its §1 to §7 content with this file's content so the docs match the code. In `docs/01_PRD.md` §4 change the persona line to: "Maya, a hobbyist building her first piece of furniture, a small wooden stool. Uses the app on her phone at the bench."
9. Grep for `flower`, `petal`, `servo`, `LED` in `src/`, `e2e/`, `docs/04`: zero results afterwards (except in this file).

## 1. The story (presenter)
> "This is Maya. She's building her first stool.
> She describes it once, and the Idea Visualizer checks it against the wood and tools she has, and gives her a version she can finish this weekend.
> At the bench, Nudgy stays quiet until a cut she can't undo. It remembers what worked.
> When the stool wobbles and she's stuck, one tap brings it to Thursday's Maker Circle, already explained, and matches her to Sam, who has asks left tonight.
> She finishes, and the app asks if she'll help someone next week."

## 2. Cached Scope result (`src/data/scope.cached.json`)
```json
{
  "verdict": "buildable_with_changes",
  "reason": "You have the wood and tools. Angled legs are hard with a hand saw, so start with straight legs.",
  "options": [
    {
      "id": "mini",
      "name": "SIMPLE STOOL",
      "time": "This weekend · about 4 hrs",
      "summary": "A square seat with four straight legs.",
      "steps": [
        { "id": "s1", "title": "Measure and mark the seat and four legs", "risky": false, "tags": ["woodworking"],
          "help": { "hint": "Mark all four legs from the same end.", "explain": "Measuring every leg from one reference edge keeps them the same length.", "show": "Clamp the board, measure 45 cm from the squared end four times, and mark each line with a square." } },
        { "id": "s2", "title": "Cut the four legs", "risky": true, "tags": ["woodworking"],
          "help": { "hint": "Measure twice before the first cut.", "explain": "A cut can't be undone, so checking the marks now saves the board.", "show": "Re-measure each mark, clamp the board, and saw on the waste side of the line." } },
        { "id": "s3", "title": "Dry-fit the legs to the seat with clamps", "risky": false, "tags": ["woodworking"],
          "help": { "hint": "Test it before any glue.", "explain": "A dry fit shows a short or long leg while you can still fix it.", "show": "Clamp all four legs to the seat, set it on a flat surface, and press each corner." } },
        { "id": "s4", "title": "Glue and screw the legs to the seat", "risky": true, "tags": ["woodworking", "furniture"],
          "help": { "hint": "Is it still level on a flat surface?", "explain": "Once the glue sets, a wobble is locked in, so check level one last time.", "show": "Set the clamped stool on a flat bench, check all four corners, then glue and screw one leg at a time." },
          "stuckQuestion": "Stool wobbles. One leg sits higher than the others.",
          "tried": "Re-measured every leg, sanded the long one, still rocks." },
        { "id": "s5", "title": "Sand and finish", "risky": false, "tags": ["finishing"],
          "help": { "hint": "Go with the grain.", "explain": "Sanding along the grain avoids scratches that show through the finish.", "show": "Sand with 120 then 220 grit along the grain, wipe the dust, and apply one coat of oil." } }
      ]
    },
    {
      "id": "full",
      "name": "ANGLED-LEG STOOL",
      "time": "2 weekends",
      "summary": "Splayed legs and a rounded seat.",
      "steps": [
        { "id": "f1", "title": "Build the simple stool first", "risky": false, "tags": ["woodworking"],
          "help": { "hint": "Straight legs before angled ones.", "explain": "The simple stool teaches every joint the angled one uses.", "show": "Follow the simple stool steps, then return here." } },
        { "id": "f2", "title": "Make an angle guide for the saw", "risky": false, "tags": ["woodworking"],
          "help": { "hint": "Test the angle on scrap first.", "explain": "A guide keeps all four angled cuts identical.", "show": "Cut a 10 degree wedge from scrap and clamp it beside your saw line." } },
        { "id": "f3", "title": "Cut the four angled legs", "risky": true, "tags": ["woodworking"],
          "help": { "hint": "Cut one, test, then cut three.", "explain": "One tested leg becomes the template for the rest.", "show": "Cut one leg with the guide, check it against the seat, then cut the other three." } },
        { "id": "f4", "title": "Drill angled holes and glue the legs", "risky": true, "tags": ["woodworking", "furniture"],
          "help": { "hint": "Drill a test hole in scrap.", "explain": "An angled hole drilled wrong can't be moved.", "show": "Drill at 10 degrees in scrap, test the fit, then drill the seat." } },
        { "id": "f5", "title": "Round the seat and finish", "risky": false, "tags": ["finishing"],
          "help": { "hint": "Mark the curve with a plate.", "explain": "Tracing a plate gives an even curve without tools.", "show": "Trace a plate on each corner, sand to the line, then oil." } }
      ]
    }
  ],
  "partsHave": ["Pine board", "Hand saw", "Drill", "Wood glue", "Screws", "Sandpaper"],
  "partsNeed": ["Two clamps", "A carpenter's square"],
  "riskySteps": ["Cut the four legs", "Glue and screw the legs to the seat"],
  "firstStep": "Measure and mark all four legs from the same end, before any cut."
}
```

## 3. Seed changes (`src/data/seed.ts`)
- Idea text: `A small wooden stool for my reading corner.`
- Parts photo: art key `parts-maya` (now the wood and tools in PartsArt)
- Skill: `some`
- Checkpoint prefill (saved after step 3): note `Dry fit stands level.` · photo art key `checkpoint-s3`
- Helpers:

| id | Name | Skills | Asks left |
|---|---|---|---|
| h-sam | Sam | woodworking, furniture, tools | 2 |
| h-priya | Priya | electronics, soldering | 3 |
| h-leo | Leo | 3d printing, woodworking | 0 (Full tonight) |
| h-dana | Dana | sewing, textiles | 2 |

Expected suggestion for Maya's post (tags `woodworking, furniture`): Sam (overlap 2) beats Leo (overlap 1, and full).

- Other posts:

| Status | Owner | Title | Tags |
|---|---|---|---|
| need_eyes | Jo | `Desk light strip flickers after soldering.` | electronics |
| heads_down | Ravi | `Sanding a guitar body. Just here to work.` | finishing |
| unblocked | Kim | `Tote bag strap fixed. Box stitch, not straight.` (fix shown) | sewing |

- Fix text for Maya (on Mark unblocked): `Sam: set it on a flat bench, found the high leg, trimmed 2 mm. Solid now.`
- Finish recap: `Scoped · SIMPLE STOOL` → `Checkpoints · 1 saved` → `Helped by · Sam at Thursday's circle` → `Finished · <today's date>`

## 4. New click path (`e2e/demoPath.ts`)
| # | Screen | Action | Expect |
|---|---|---|---|
| 1 | Start | Tap "Use demo project" | Stool text, parts art, "Some experience" |
| 2 | Start | Tap "CHECK IF I CAN BUILD IT" | "Checking your parts..." 1.2 s |
| 3 | Scope | (wait) | "BUILDABLE WITH CHANGES" |
| 4 | Scope | Tap "SIMPLE STOOL" | Option outlined, START BUILDING enabled |
| 5 | Scope | Tap "START BUILDING" | 5 steps; steps 2 and 4 show the lamp icon |
| 6 | Build | Step 1 Start, Done | Step 1 checked |
| 7 | Build | Step 2 Start | Nudgy: "This one's hard to undo. Want a quick check first?" |
| 8 | Build | "Yes, check" | Hint: "Measure twice before the first cut." |
| 9 | Build | Close, step 2 Done; step 3 Start, Done, "Save checkpoint" | "Checkpoint saved"; "Show me the last thing that worked" appears |
| 10 | Build | Step 4 Start | Nudgy risky check; tap "I've got it" |
| 11 | Build | "Show me the last thing that worked", close | Checkpoint sheet: "Dry fit stands level." |
| 12 | Build | Step 4 "I'm stuck" | Nudgy: "This might need a second pair of eyes. Bring it to Thursday's circle?" |
| 13 | Build | "Bring to circle" | Maya's card first in NEED EYES, "Yours" tag |
| 14 | Circle | (look) | "Suggested: Sam · woodworking, furniture"; Leo "Full tonight" |
| 15 | Circle | "Ask Sam" | Matched, "Sam is on it", Sam "1 ask left tonight" |
| 16 | Circle | "Mark unblocked" | Moves to UNBLOCKED with fix line; FINISH MY BUILD |
| 17 | Circle | "FINISH MY BUILD" | FIRST FINISH badge, recap |
| 18 | Finish | "Count me in" | "You're on next week's helper list." |

## 5. Verify
Run the full slice loop checks (typecheck, lint, tests, screenshots at both sizes, look at them), then `npm run e2e` twice in a row, then re-record `artifacts/demo.webm`. Commit as `change 01: stool instead of flower`. Add a line to STATUS.md under "Decisions made during build".
