# CHANGE 02 plan: The Talking Map

Source: `docs/CHANGE_02_TALKING_MAP.md`. Written Dec 15 before any code.

## Shape of the change
One project record, five screens, one primary button each. Stepper: IDEA · SEE IT · BUILD · CIRCLE · UNVEIL.
Story text lives in a project pack (`src/data/projects/map.ts`, default; `stool.ts` behind `?project=stool`). Components read the active pack, so no story copy is hard-coded in a component.

## Data and rules (first, with tests)
- `types.ts`: `ProjectPack` (request card, demo idea, yarn shelf, concepts, tweaks, have/need with sources, missing piece, steps via the cached scope, checkpoint notes, helpers with skills, style, asks, distance and recent build, board parts, stories, pay labels, captions). `Project` gains `packId`, `withOthers`, `getPaid`, `requestTaken`, `conceptId`, `tweaks`, `intro`, `sharedPartIds`, `circleJoined`. Posts are replaced by board parts.
- `schema.ts`: options become 1 to 3 with free ids; optional `concepts` (3 palettes) and `missingPiece`, so a live answer can carry them.
- `visualize.ts`: palette after the color tweak, block count, size label, plan summary line.
- `nudgy.ts`: keeps the three rules; adds `skillFitIntro` (a helper whose skills match the stuck step and who just built something relevant, only when the maker said "Make with others").
- `match.ts`: keeps skills overlap plus capacity; adds `pickForPart` with a second, simple creative rule on a `style` tag.
- `board.ts`: parts board (OPEN PARTS / IN PROGRESS / DONE), ask, mark done, do it myself, progress for the mini map, share a step's part.
- `recap.ts`: recap lines from the record, pay lines (only when the maker chose Get paid on a commission).
- `stage.ts`: five stepper segments, `/visualize` replaces `/scope` (redirect kept), guards for the new fields.
- Storage key bumps to `mc-demo-v2` so an old stool record can not break the new screens.

## Screens
1. Start `/`: red OPEN REQUEST card with Take this on, idea box, yarn shelf photo, skill chips, two optional chip questions, SHOW ME WHAT I COULD MAKE, small Use demo project link.
2. See it `/visualize`: 1.2 s knitting thinking state, three SVG knitted maps (WARM, COOL, PATCHWORK) with yarn swatches, tweak chips that redraw live, have vs need with source chips, red missing piece callout with the bodega block pulsing, 6-step plan, BUILD WITH NUDGY, Change my idea.
3. Build `/build`: six steps, Nudgy rules kept, checkpoint note after step 2, step 4 hint then the skill-fit intro to Leo (Introduce us / Not now), Share this part.
4. Circle `/circle`: header, mini map filling block by block, parts board with Ask {name} and Mark done, skills and creative match labels, asks left, favor note, MAP FINISHED. TOGETHER. and UNVEIL AT THE LIBRARY.
5. Unveil `/finish`: full map, four talking blocks (pre-generated mp3 in `public/stories/`, speech API fallback, caption always), pay card, recap, Count me in, city of Circles, closing line, Start over.

## Art (inline SVG, tokens only)
`KnittedMap` (five boroughs, block grid, knit stitches, landmarks), `StoolArt`, `YarnShelfArt`, `CityCircles`, knitting needles for the thinking state. Avatars: small touches for Maya (apron), Leo (hoodie), Jo (older, cardigan).

## Color decision
The change doc names mustard, teal and navy yarn, but docs/03 and the hard rules allow only the eight tokens, and the earlier doc wins. Palettes are built from tokens only: WARM (brick red, rust, cream), COOL (charcoal, slate, stone), PATCHWORK (all of them mixed). Each yarn is a token color plus a stitch pattern, so the three versions stay easy to tell apart. No film still is used (it would bring outside colors).

## Tests and docs
- Unit tests for every new rule; old tests updated where the shape changed.
- `docs/PATHS.md` rewritten; `e2e/paths.spec.ts` one test per path at 390x844 and 1440x900, failing on console errors; `demo.spec` and `globals.spec` updated; `npm run film` records the three new clips.
- README, DEMO_GUIDE, STATUS updated.

## Commits (small, on main, plain messages, no attribution)
1. plan  2. data and rules with tests  3. start  4. visualizer  5. build  6. circle  7. unveil and audio  8. e2e and paths  9. film  10. docs  11. deploy notes.
