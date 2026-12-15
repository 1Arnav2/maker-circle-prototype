# CHANGE 02: The Talking Map (final demo, Dec 16)

Owner: Arnav Ambre. Status: approved, build now. Deadline: deployed and tested on Dec 15.

This replaces the stool story with the story in our final film (Film v3, "The Talking Map"). The prototype must show all three How-to-Wins as one journey, and the demo must feel like the film, only better, because people can touch it.

Read first: `CLAUDE.md`, `docs/01_PRD.md`, `docs/03_Design_System.md`, `docs/PATHS.md`, `docs/STATUS.md`, `src/lib/types.ts`, `src/data/seed.ts`. Keep everything that already works (one project record, reset, offline, DEMO_MODE, PhoneFrame on desktop, tests). Change the story, add the visual Idea Visualizer, add Nudgy's skill-fit intro, add the project board and the talking map.

## 1. The story the demo tells (same as the film)
1. The neighborhood library posts a paid commission: a map of New York you can touch and hear. Press a block and a small speaker plays a short story about that place.
2. Maya knits. She has never touched electronics.
3. **Idea Visualizer (start making):** she describes the map, sees 3 visual versions in yarn she already owns, tweaks one, and the Visualizer flags the missing piece: touch to play needs electronics.
4. **Nudgy (keep making):** at her bench, Nudgy remembers the last working step and gives one hint when asked. At the electronics step it spots that Leo just built a touch sensor and asks permission to introduce them.
5. **Maker Circle (make together, the lead):** on Thursday, the map's parts sit on a project board. Leo takes the touch switch, Jo and Priya take blocks. They test it square by square.
6. **Unveil:** the finished map is on screen and actually talks. Tap the bodega block and hear the owner's story. Each maker is paid for their part. Then: "Want to help someone next Thursday?" Count me in. The city map lights up with Circles.

Closing line: MAKING ALONE STALLS. MAKING TOGETHER FINISHES.

## 2. Screens and the click path
Stepper on every screen: **Idea · See it · Build · Circle · Unveil**. One primary button per screen, bottom-sticky on phone. Every screen has a back link and the footer Reset demo.

### 2.1 Start `/`
- Title: "What do you want to make?"
- A highlighted **open request card** from the library (red card): "OPEN REQUEST · Neighborhood library. A map of New York you can touch and hear. Paid per part." Button: **Take this on** (fills the demo).
- Below: idea box (prefilled by the card: "A knitted map of NYC. Press a block and it tells a story about that place."), Add photo of what I have (demo art: Maya's yarn shelf), skill chips (New / Some / Experienced, demo = Some for knitting).
- Two separate optional questions, as chips (from the strategy brief): "Make with others?" Yes / Just me. "Get paid for my part?" Yes / Not now. Demo: Yes, Yes. Store both on the project; they change copy later (for example, no pay card if Not now).
- Primary: **SHOW ME WHAT I COULD MAKE**. Empty idea: disabled with "Describe your idea to continue."
- Keep "Use demo project" as a small link for presenters.

### 2.2 See it (Idea Visualizer) `/visualize` (keep `/scope` redirecting here)
- Thinking state, 1.2 s: "Reading your idea... Checking your yarn..." with a small knitting animation.
- **Three concept cards, drawn as SVG knitted maps** (no image model, works offline): WARM (mustard and cream), COOL (teal and navy), PATCHWORK (mixed). Same five-borough shape in all three. Each card shows a row of 3 yarn swatches from her shelf under it.
- Pick one (outlined in red). Then **tweak chips** that redraw the SVG live: colors (swap a swatch from her owned yarn), size (Small 60 cm / Medium 90 cm / Large 120 cm), blocks (12 / 24 / 48). Changing chips updates the drawing and the plan.
- **What you have vs what you need** (two columns): Have: 6 yarn colors, needles, a stitch marker set. Need: conductive yarn, a touch and sound board, a small speaker. Each need has a source chip: Borrow at the Circle / A maker nearby / Buy (about $25).
- **Missing piece callout**, red, with the selected map's Brooklyn block pulsing: "MISSING PIECE: touch to play needs electronics. You knit the map. Someone else can make it talk." This is the bridge to Nudgy and the Circle.
- **Build plan** preview, 6 steps (see 2.3).
- Primary: **BUILD WITH NUDGY**. Secondary: Change my idea.
- `/api/scope` still exists behind DEMO_MODE; in demo it returns the cached map result. Update `scopePrompt` and the Zod schema so a live answer can include `concepts` (3 palettes) and `missingPiece`.

### 2.3 Build with Nudgy `/build`
Steps for the PATCHWORK version (other versions use the same steps with their own palette name):
1. Knit the Manhattan blocks
2. Knit the Brooklyn blocks, including the bodega block
3. Stitch a touch pad in conductive yarn on one test block (risky)
4. Make the touch pad play a sound (electronics, risky, this is where Maya gets stuck)
5. Record the neighbors' stories
6. Join all blocks and mount the speaker
- Nudgy card (lamp, one lens, red glow when helping) keeps its three rules: quiet by default, help level Hint / Explain / Show, "Show me the last thing that worked" always there (checkpoint after step 2: "Brooklyn blocks done. Bodega block has its awning.").
- At step 4, Nudgy shows one hint ("Conductive yarn pads connect to a touch board. Test one pad before stitching the rest.") and then the **skill-fit suggestion** card: "Nudgy knows enough to get you started, and knows who to call. Leo, 2 km away, just built a touch sensor. Want me to introduce you?" Buttons: **Introduce us** / Not now. Introduce us shows "Asking Leo..." 1.2 s, then "Leo said yes. He can try his sensor on your map Thursday." Not now keeps a "Bring it to the Circle" button.
- Also on step 4: **Share this part** turns the step into an open part on the project board ("Needs: a touch switch that works through thick knit").
- I'm stuck / Keep going / Save checkpoint keep working as today.

### 2.4 Thursday Maker Circle `/circle`
- Header: THURSDAY MAKER CIRCLE · Shared workshop, Brooklyn · Thu 7 to 9 pm · "15 min welcome, 60 min making, 15 min share".
- **Project board for the map** (the shipping container idea: one big project, standard parts): columns OPEN PARTS / IN PROGRESS / DONE. Cards: "Touch switch through knit" (needs electronics, sensors), "Wire 12 blocks to the board" (electronics), "Knit 6 Queens blocks" (knitting), "Stitch pads on 8 blocks" (sewing), "Record 4 neighbor stories" (voice). Maya's own knitting parts already DONE.
- **Matching**, two kinds, both labeled: Skills match ("your part snaps into mine": Leo, electronics, sensors) and Creative match (shared style: Jo, knits in the same patchwork style). Helper cards show asks left tonight (bounded asks: "2 asks left tonight"); a full helper is never offered; a small favor note: "A small favor never commits anyone to the whole project."
- Tap a part, Ask Leo / Ask Jo / Ask Priya moves it to IN PROGRESS, then Mark done moves it to DONE. A **mini map** at the top fills block by block as parts finish. When all parts are done: "MAP FINISHED. TOGETHER." and primary **UNVEIL AT THE LIBRARY**.
- Keep today's matching rules in `src/lib/match.ts` (skills overlap plus capacity); add the creative match as a second, simple rule on a `style` tag.

### 2.5 Unveil `/finish`
- The big moment: the finished knitted map (same SVG, selected palette) fills the card. Caption: "Tap a block."
- **The map talks.** At least 4 tappable blocks with a glow, a speaker ring pulse and a story: Bodega (Brooklyn): "My father opened this bodega in 1987. The whole block came here for coffee and news." Laundromat (Queens), Library (Bronx), Park bench (Manhattan), each one short line from a fictional neighbor. Play audio with pre-generated clips in `public/stories/*.mp3` if available, otherwise the browser speech API; always show the caption so it works with sound off.
- **Paid for your part** card (only if the maker chose "Get paid"): "Commissioned by the neighborhood library. Each maker is paid for their part." List: Maya · 18 blocks knitted, Leo · touch switch, Jo · 6 Queens blocks, Priya · wiring. Mark it clearly as a demo (no real amounts, no bank details).
- Recap timeline from the record: Idea seen in 3 versions · Nudgy saved 2 checkpoints · Introduced to Leo · 4 makers at Thursday's Circle · Unveiled.
- **"Want to help someone next Thursday?"** Count me in / Maybe later. Count me in: "You're on next week's helper list." then a short city view: Circles lighting up across NYC (SVG dots appearing borough by borough), and the closing line. Start over under it.

## 3. Data
- New `src/data/projects/map.ts` with everything above (idea, concepts, palettes, have and need, steps with help texts and tags, checkpoint note, helpers Leo / Jo / Priya / Sam with skills, style and asks, board parts, stories). Make it the default.
- Move the stool data to `src/data/projects/stool.ts`; `?project=stool` loads it, so the app is project-agnostic. Pages read the active project; no story text hard-coded in components.
- Cast and look must match the film: Maya (curly high bun, teal headband, gold hoops, mustard sweater, navy apron, watch on her left wrist), Leo (buzz cut, headphones round his neck, charcoal hoodie), Jo (older, gray hair, mustard cardigan), Priya (long braid, goggles on her head). Redraw avatars only where they differ.
- Film images to reuse: `../Film/Film_v3_Final_Clips/` has clips, not stills. If you want a hero image, grab a frame with ffmpeg from `shot18_library_unveiling.mp4` or `shot23_city_wave.mp4` into `public/art/` and keep it under 200 KB.

## 4. Design and quality bar (senior UI/UX)
- Only the tokens in `docs/03_Design_System.md` (cream `#EEECE1`, surface `#FAF9F5`, red `#C0504D`, ink `#0D0D0D`). Red is for the one thing that matters on each screen: primary button, selected concept, missing piece, Nudgy helping, the talking block.
- Phone first at 390x844; desktop shows the PhoneFrame centered with a short caption beside it for the projector. Tap targets 44 px. Each screen understandable in 10 seconds without narration.
- Motion: short and purposeful (concept cards pop in, block glow, speaker ring, board card moving columns). Respect reduced motion.
- Every state designed: loading, empty, error (live API fails falls back silently), disabled with a reason.
- Copy: plain words, no em dashes anywhere, sentence case except the existing uppercase labels.

## 5. Done means
- Main path works start to finish in under 75 s at 900 ms per click, online and offline after first load: Take this on, SHOW ME WHAT I COULD MAKE, pick PATCHWORK, tweak one chip, BUILD WITH NUDGY, steps 1 to 3, stuck on 4, Introduce us, Circle, move every part to DONE, UNVEIL, tap the bodega block, Count me in.
- Every alternate path ends on Unveil with no dead end: Not now at the intro, the other two concepts, Just me (no Circle pay card, still can bring a part to the Circle), Not now to pay, Change my idea, Start over, `?project=stool`.
- Update `docs/PATHS.md` with every new button, and `e2e/paths.spec.ts` with one test per path at 390x844 and 1440x900, failing on any console error. Update unit tests in `src/lib`. `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run e2e` all pass.
- Update `npm run film` to record three new clips (Visualizer concepts, Nudgy intro to Leo, the talking map) into `artifacts/film/` and copy them to `../Film/screen recordings/`.
- Update README, `docs/DEMO_GUIDE.md` (the 60 to 90 second live demo script) and `docs/STATUS.md`.
- Commit in small steps on `main` with plain messages. **No Claude attribution anywhere: no Co-Authored-By lines, no "Generated with" lines, in commits, PRs or files.** Push, deploy with `vercel --prod`, open the live URL in a fresh browser, run `e2e/paths.spec.ts` against it, and report the URL and results.
