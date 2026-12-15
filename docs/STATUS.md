# STATUS: Maker Circle prototype
Last updated: 2026-12-15 (CHANGE 02: the Talking Map)

## Dec 15: CHANGE 02, the Talking Map
**State: done.** The default demo is now the library's knitted map of New York (`docs/CHANGE_02_TALKING_MAP.md`, plan in `docs/tickets/CHANGE_02_PLAN.md`). The stool story still runs at `/?project=stool`.

**Live URL:** https://maker-circle-prototype.vercel.app

What changed:
- Start: the library's OPEN REQUEST card with **Take this on**, five-step stepper (IDEA, SEE IT, BUILD, CIRCLE, UNVEIL), "Make with others?" and "Get paid for my part?", projector captions beside the phone at 1440x900.
- Idea Visualizer (`/visualize`, `/scope` redirects): three knitted map concepts drawn in SVG from Maya's yarn shelf, a big preview, tweak chips (accent yarn, size, blocks) that redraw the map and the plan summary, have and need, the MISSING PIECE card.
- Build: Nudgy's skill-fit intro to Leo on step 4 (Introduce us, Asking Leo..., Leo said yes), Not now, Share this part, Bring it to the Circle.
- Circle: Thursday Circle project board (OPEN PARTS, IN PROGRESS, DONE), mini map that fills in, two kinds of match (skills and creative), Ask someone else, I'll do it myself.
- Unveil: the map talks (four blocks, recorded voices, captions), PAID FOR YOUR PART (demo only), recap, Count me in with the city of circles, Start over.
- Rules in `src/lib` (visualize, mapGeometry, board, match, nudgy, recap, stage) with Vitest tests. Store key `mc-demo-v2`.
- Film: `npm run film` records `film_visualizer.webm` (10.9 s), `film_nudgy_intro.webm` (7.7 s), `film_talking_map.webm` (8.9 s) to `artifacts/film/` and `../Film/screen recordings/`. The CHANGE 01 clips there were left in place.
- Docs: PATHS.md (P01 to P22), README, DEMO_GUIDE.md (60 to 90 s live script), a CHANGE 02 note at the top of docs/04.

Test results (Dec 15):
- `npm run typecheck`, `npm run lint`: clean. `npm test`: 83 passed (12 files). `npm run build`: succeeds.
- `npm run e2e` (local production build): 81 passed, 0 failed, 15 skipped by design (phone-only checks skip at 1440x900). No console errors on any path. Main path at 900 ms per click: 32.6 s (limit 75 s), online and offline both pass.
- Fixed during this run: the phone frame was 345 px wide at 320 px (sideways scroll on Build); a doubled "THURSDAY MAKER CIRCLE" text match in the demo test.
- Deployed with `vercel --prod` (status Ready, aliased to https://maker-circle-prototype.vercel.app), after pushing `main` to GitHub.
- `BASE_URL=https://maker-circle-prototype.vercel.app npx playwright test e2e/paths.spec.ts`: 56 passed, 0 failed, 2 skipped by design (the offline test only runs locally).
- Live, fresh logged-out browser: heading visible in 256 ms (390x844) and 223 ms (1440x900), the library request card shows, Reset demo returns to Start, 0 console errors. `/stories/bodega.mp3` serves (200, 42 KB).

Decisions made during CHANGE 02:
- Concept palettes use only design tokens: WARM brick, cream, rust; COOL charcoal, slate, stone; PATCHWORK mixed. Yarn names map to token colors with stitch patterns (knit, stripe, dots) so the three read differently without new colors.
- No still from the film is used: the art is inline SVG, so the app stays offline and has no external images.
- The map's four voice clips are generated on this Mac with `say` and ffmpeg (`npm run stories`), 25 to 42 KB each, preloaded as blob URLs on first load so they play offline. If audio cannot play, the caption still shows.
- "Just me" means no intro from Nudgy and a solo finish is possible; Maya can still bring a part to the Circle if she wants. With Just me the pay card shows "Maya · the whole map".
- The pay card shows only for the library request with "Get paid" Yes. It says "Demo only. No real payments or bank details."
- Reset demo keeps the current story (map or stool); `?project=` switches.
- `/scope` is a client redirect to `/visualize` so old links and the stool tests still work.
- Skill chips read New, Some, Experienced.
- Map blocks are laid out on a probe grid inside each borough; asking for 48 gives about 45 that fit.
- The phone frame wrapper is full width on phones: it was sized to its content's min-content, so one long button label widened every screen past 320 px.
- Port 3000 on this Mac is held by an older server that is not part of this work; previews ran on 3100 (`.claude/launch.json` "dev3100") and e2e on 3200 (`E2E_PORT=3200`).

## Dec 14: every path ends on Finish, published
**Live URL:** https://maker-circle-prototype.vercel.app (Vercel, Hobby, account arnavambre2003-5960, `DEMO_MODE=true` for Production) · **GitHub:** https://github.com/1Arnav2/maker-circle-prototype (public, branch `main`, connected to the Vercel project)

Test results (Dec 14):
- `npm run typecheck`, `npm run lint`: clean. `npm test`: 62 passed. `npm run build`: succeeds.
- `npm run e2e` (local production build): 78 passed, 0 failed, 14 skipped by design (phone-only checks skip at 1440x900). Demo path at 900 ms per click: 23.4 s.
- `e2e/paths.spec.ts` against the live URL: 54 passed, 0 failed, 2 skipped by design (offline only runs locally). No console errors on any path.
- Live, fresh logged-out browser: heading visible in 291 ms (390x844) and 223 ms (1440x900); Reset demo returns to an empty Start.
- How to deploy again: `vercel --prod` from this folder, or push to `main` (the GitHub repo is connected).

What changed (one commit per fix):
- `docs/PATHS.md` maps every screen, button and route. `e2e/paths.spec.ts` has one test per path, each ending on Finish, at 390x844 and 1440x900, failing on any console error; the main path also runs offline.
- Start: an empty or blank idea shows "Describe your idea to continue." under the disabled button (`src/lib/start.ts`).
- Scope: "Change my idea" goes back to Start. Picking the other version after building regenerates steps and clears old checkpoints and Maya's old circle card (`stepsReplaced`, `removePost`).
- Build: "Show me the last thing that worked" is always there; before any checkpoint it shows "Nothing saved yet. Finish a step, then tap Save checkpoint." A stuck step has "Keep going". Finishing every step shows ALL STEPS DONE and FINISH MY BUILD (from Dec 13).
- Circle: if no skills match (e.g. stuck on Sand and finish) the card suggests any helper with asks left: "Suggested: Priya · free to help tonight". "Ask someone else" lists every other helper with asks left; full helpers are never offered. The fix line names whoever helped (Sam's scripted line only for step 4). If every helper is full, "Everyone is busy tonight." with "I fixed it myself" (`pickHelper`, `otherHelpers`, `fixFor`, `selfUnblock`).
- Finish: "Start over" under the closing line.
- 62 unit tests (13 new). README rewritten. Branch renamed from `master` to `main`. `docs/DEMO_GUIDE.md` for the team.

## Final summary
**State: done. CHANGE 01 is applied: Maya builds a small wooden stool. Arnav confirmed in chat on Dec 13.**

**How to run it**
- `npm install`, then `npm run dev` and open http://localhost:3000. Reset any time with the footer "Reset demo" link or `?reset=1`.
- For the stage: `npm run build && npm run start` (port 3000). Load the page once; after that the whole demo works with the network off.
- Checks: `npm run typecheck`, `npm run lint`, `npm test` (48 unit tests), `npm run e2e` (builds and serves production, runs the demo path online twice and offline twice at both sizes, plus the global checks), `npm run record` (writes `artifacts/demo.webm`), `npm run film` (writes the three film clips, needs ffmpeg).
- If something already holds port 3000, prefix any Playwright command with `E2E_PORT=3100`. It then builds into `.next-e2e/`, so a server running from `.next` is not touched.

**What was built**
- All 37 P0 requirements from the PRD, each with proof in the table below: Start, Scope (Idea Visualizer), Build (Nudgy's three rules), Circle (Stuck-Step Board with skill and capacity matching), Finish. One project record in localStorage carries Maya through all four steps.
- P1: phone-camera parts photo with compression under 300 KB (S-4), and `/api/scope` behind `DEMO_MODE` with silent fallback to the cached result (SC-8).
- CHANGE 01 (stool): new cached Scope result (SIMPLE STOOL / ANGLED-LEG STOOL), seed, parts and checkpoint art, e2e click path (risky steps 2 and 4, checkpoint after step 3), test fixtures, docs/04, the PRD persona line, plus the flower leftovers in docs/02, docs/03 and the S3 ticket. No rule in `src/lib` changed.
- Avatars redrawn to match the film characters: Maya (curly high bun, headband, hoops), Sam (beanie, round glasses, short beard, striped overshirt), Priya (long braid, goggles on her head), Leo (buzz cut, headphones round his neck), Dana (chin-length bob, headband), Jo (short curls, round glasses).
- Film clips at 390x844, app content only (no phone frame, no demo footer), 1200 ms between actions: `artifacts/film/film_scope.webm` (8.1 s), `film_last_worked.webm` (4.8 s), `film_circle.webm` (7.5 s). Also copied to `../Film/screen recordings/`.
- Demo path at 900 ms per click: 23.4 s and 23.3 s (limit 75 s). `npm run e2e` passed twice in a row after the review fixes (18 passed, 10 skipped by design, 0 failed each run).

**Dec 13, later: end to end without getting stuck, and phone layout**
- Finishing every step on Build now shows "ALL STEPS DONE" and a FINISH MY BUILD button, which goes straight to Finish (recap says "Helped by · On my own"). The stepper then shows CIRCLE as not visited. The stuck path through the circle is unchanged.
- Phone: safe-area padding for notch and home bar (`viewport-fit=cover`), 16 px idea box so iOS does not zoom on tap, hidden scrollbar, no page bounce, each screen opens at its top, closing line scales down on narrow phones. e2e checks no sideways scroll on every screen at 320x640, 360x740 and 430x932.
- To open it on a phone on the same Wi-Fi: http://192.168.1.9:3000 (the address `npm run start` prints under Network).

**What was cut and why**
- C-9 Helper view (P1): not needed for the demo path.
- Vercel deploy: the Vercel CLI is not logged in here, so per PRD §10.6 it was skipped.
- The live Scope call never ran against a real model: no API key on this machine. Its fallbacks were checked with curl.
- Jo's curls are drawn as cream-filled outlines rather than gray: docs/03 allows no fill but cream.

**For Arnav to do yourself**
- Optional: turn on two-factor authentication for the Vercel account (the CLI suggested it at login).
- PRD §8: try the click path on 2 teammates.

## Where things stand
Phase: 7 · Overall: done (CHANGE 01 applied)

## How to run it
npm install · npm run dev → http://localhost:3000 · Reset: footer link or ?reset=1

## Slices
- [x] S0 Shell, theme, store, stage guards (G1 to G6)
- [x] S1 Start + Scope, cached result, 1.2 s thinking state (S-1 to S-3, SC-1 to SC-7)
- [x] S2 Build, Nudgy rules, checkpoints, help level (B-1 to B-8)
- [x] S3 Circle board, helpers, match, unblock (C-1 to C-8)
- [x] S4 Finish (F-1 to F-4)
- [x] S5 Live /api/scope with fallback (SC-8, P1)
- [x] S6 E2E, screenshots, recording (Vercel skipped, see For Arnav)

## Verification (`npm run e2e`, production build)
- `npm run typecheck` · `npm run lint` · `npm test` (48 unit tests): all green.
- `npm run build` succeeds; `npm run start` serves it.
- Demo path (docs/04 §2) at 390x844 and 1440x900: run 1 online, run 2 online, run 1 offline, run 2 offline. Zero failures, zero console errors, zero requests to any host but localhost.
- Timed run at 900 ms per click: **23.3 s** (stool path: 23.4 s and 23.3 s) (limit 75 s). Full `npm run e2e` passed twice in a row after the review fixes.
- Em dash (U+2014) search over src, e2e, public, scripts: 0 results (also enforced by `src/lib/copy.test.ts` and checked on every screen in the e2e path).
- At most one solid red card per screen: asserted at every screenshot step.
- `artifacts/demo.webm`: 26 s recording of the stool path at 390x844 (re-recorded after CHANGE 01).

## P0 checklist (PRD id · pass/fail · proof)
Screenshots are in `artifacts/screens/` as `NN-name-{phone,projector}.png` (390x844 and 1440x900).
| ID | Result | Proof |
|---|---|---|
| G1 phone frame | pass | any `*-projector.png` (framed 390x844 on cream), any `*-phone.png` (full-bleed); `globals.spec` G1 |
| G2 stepper | pass | `05-build-phone.png` (SCOPE done, BUILD current, rest gray), `17-finish-phone.png`; `globals.spec` G2 (back keeps progress, other option regenerates) |
| G3 persisted record | pass | `globals.spec` G3 (reload keeps step status and help level, `mc-demo-v1` in localStorage) |
| G4 reset | pass | `00-start-empty-phone.png` (footer link); `globals.spec` G4 (footer and `?reset=1`) |
| G5 offline | pass | `*-offline.png`, `demo.spec` offline runs; fonts self-hosted by next/font, art is inline SVG |
| G6 no em dash | pass | `copy.test.ts`, per-screen check in e2e |
| S-1 start fields | pass | `00-start-empty-phone.png` |
| S-2 use demo project | pass | `01-start-filled-phone.png` |
| S-3 check button | pass | `00-start-empty-phone.png` (disabled), `globals.spec` S-3 |
| SC-1 verdict card | pass | `03-scope-verdict-phone.png` |
| SC-2 option cards | pass | `04-scope-option-phone.png` |
| SC-3 parts have/need | pass | `04b-scope-details-phone.png` |
| SC-4 risky steps | pass | `04b-scope-details-phone.png` |
| SC-5 first step | pass | `04b-scope-details-phone.png` |
| SC-6 start building | pass | `03-scope-verdict-projector.png` (disabled), `05-build-phone.png` |
| SC-7 thinking 1.2 s | pass | `02-scope-thinking-phone.png` |
| B-1 steps + lamps | pass | `05-build-phone.png` (5 steps, lamps on 3 and 4) |
| B-2 help level | pass | `05-build-phone.png` (HINT default), `globals.spec` G3 (persisted) |
| B-3 save checkpoint | pass | `09-build-checkpoint-saved-phone.png` |
| B-4 risky Nudgy | pass | `07-build-nudgy-risky-phone.png`, `08-build-nudgy-hint-phone.png`, `10-build-nudgy-risky-s4-phone.png`; quiet on steps 1 and 3 (asserted) |
| B-5 last thing that worked | pass | `07-...` (button appears), `11-build-last-worked-phone.png` |
| B-6 hand-off Nudgy | pass | `12-build-nudgy-handoff-phone.png` |
| B-7 bring to circle | pass | `13-circle-phone.png` (auto-filled post, nothing typed) |
| B-8 ask Nudgy | pass | `globals.spec` B-8 |
| C-1 header | pass | `13-circle-phone.png` |
| C-2 three sections | pass | `13-...`, `16-circle-unblocked-projector.png` |
| C-3 Maya's post | pass | `14-circle-suggested-phone.png` |
| C-4 helpers | pass | `14-circle-suggested-phone.png` (Leo grayed, Full tonight) |
| C-5 suggested match | pass | `14-circle-suggested-phone.png` |
| C-6 ask Sam | pass | `15-circle-matched-phone.png` (Sam is on it, 1 ask left tonight) |
| C-7 mark unblocked | pass | `16-circle-unblocked-phone.png` |
| C-8 finish my build | pass | `16-circle-unblocked-phone.png` |
| F-1 badge | pass | `17-finish-phone.png` |
| F-2 recap | pass | `17-finish-phone.png` |
| F-3 volunteer prompt | pass | `17-...`, `18-finish-volunteered-phone.png` |
| F-4 closing line | pass | `17-finish-phone.png` |
| P1 S-4 camera photo | pass | `globals.spec` S-4 (2400x1800 image compressed under 300 KB) |
| P1 SC-8 live scope | built | route verified for demo-mode, no-key and bad-request fallbacks with curl; live call not exercised (no API key on this machine) |
| P1 C-9 helper view | cut | not built (time; not needed for the demo path) |

## Decisions made during build
- Finish is reachable from Build once every step is done (guard: `/finish` needs `finishedAt`; it sends back to Circle only when a post exists, else to Build). The stepper marks an unvisited circle as future, not done.
- CHANGE 01 (Dec 13): Maya builds a wooden stool, not a desk flower. Applied on Arnav's instruction in chat. Content only; rules in `src/lib` unchanged.
- Film clips: the demo footer (wordmark, Reset demo) is hidden in the clips because it is a demo control, not app content. Each clip is cut with ffmpeg from one paced recording.
- `E2E_PORT` (default 3000) lets Playwright run beside another server; with it set, the build goes to `.next-e2e/` (`NEXT_DIST_DIR`).
- Skills (mattpocock-skills, frontend-design, webapp-testing) not installed: the slice loop in WORKFLOW §4 covers tdd, code review and screenshot checks by hand. Avoids pulling third-party code mid-build.
- Scaffold made in the session scratch folder instead of /tmp (same effect).
- Next.js 16.5 scaffold enabled `cacheComponents` and `partialPrefetching`; both removed. All screens are client components reading a local store. `experimental.staleTimes` set to 3600 s and every route is prefetched on first load so navigation works offline.
- Motion lazy-loads its layout feature; `preloadFeatures()` is called on first load, otherwise the Circle board fetched two JS chunks mid-demo and failed offline.
- Phone frame uses `overflow: clip` (not hidden): opening a sheet moved focus and scrolled a hidden-overflow frame, pushing the stepper off screen.
- `@types/node` bumped to 24 so Vitest 5 installs without peer conflicts.
- shadcn now ships Base UI primitives (style `base-nova`); Button, Card, Badge, Sheet and ToggleGroup restyled with tokens. Sheet renders inside the phone frame, not over the page.
- All rules (including stepper state, stage guards, recap lines, asks label, verdict labels) are pure functions in `src/lib/` with Vitest tests. Rules were written test-first in one pass before S0 UI because the store needs them all.
- Small labels not in docs/04 were added to orient the audience: eyebrows "IDEA VISUALIZER", "NUDGY · AT THE BENCH", "MAKER CIRCLE · COME WORK WITH US" (deck names); field labels "YOUR IDEA", "YOUR PARTS", "YOUR SKILL"; "CAN YOU BUILD IT?", "PICK A VERSION", "HAVE", "NEED", "RISKY STEPS", "HOW MUCH HELP", "YOUR BUILD", "WHAT FIXED IT", "THE LAST THING THAT WORKED", buttons "Start", "Done", "I'm stuck", "Got it", "Close", "Add photo".
- Kim's seed post needs a fix line; used `Dana: switched to a box stitch at the strap.` (same "Helper: fix" shape as Maya's).
- Helper cards are display only; the one way to ask is "Ask Sam" on Maya's card, so a full helper can never be chosen (C-4). An earlier per-helper Ask button made two "Ask Sam" buttons on screen.
- Helpers shown as a 2x2 grid so Leo's "Full tonight" and Maya's suggestion are visible together at 390x844.
- "Maybe later" hides the volunteer card. Checkpoint note for steps other than s3: "<step title>. It works."
- Typing a different idea and resubmitting clears scope, steps and checkpoints; the same idea keeps all progress.
- Finish screen body is `--red-deep` with cream text (design §1 "Finish screen background"); closing line set at 20 px on two lines so it never wraps to three.
- No skill is preselected on Start, so "Use demo project" visibly fills all three fields (PRD S-2). `Project.skill` is optional; the API gets "some" if none was picked.
- Finish badge is cream line art on red-deep (design §1 background); the footer wordmark hides on Finish so only one shows.
- DEMO_MODE defaults to true. The client gets it at build time (`NEXT_PUBLIC_DEMO_MODE`); in demo mode the Scope screen makes no network call at all. Live model default `claude-haiku-5-5` (Anthropic) or `gemini-flash-latest` (Google), override with `LLM_MODEL`.

## Doc conflicts found (resolved PRD > TRD > design > seed)
- Deck says "NUDGEY"; PRD and TRD say "Nudgy". Using "Nudgy".
- Deck "7 POWERS" tags are solid red; design system says pill tags are red outline. Using outline. The "Yours" tag is a small solid red pill (PRD C-3 says "red tag"); it is a tag, not a card.
- "Current step solid red" plus "at most one solid red card per screen": stepper segments and buttons are not cards.

## Known limits
- Chrome snaps the 1.5 px frame border to 1 px at device-pixel-ratio 1; it is 1.5 px on retina screens.
- A full page reload while offline fails (no service worker). Everything after first load works offline, which is what G5 asks.
- The live `/api/scope` call was never run against a real model (no key here). It falls back to the cache on any error.
- C-9 helper view (P1) not built.

## Independent review findings and fixes
**CHANGE 01 review (Dec 13): no blockers.** Fixed: `var(--line)` fills on Leo and Jo changed to cream (docs/03 §5); 1.4 px detail strokes raised to 2 px in the avatars and both art pieces; flower text in docs/02, docs/03 and tickets/S3 updated; the Avatar key check uses `Object.hasOwn`; the film spec fails early without ffmpeg; e2e with `E2E_PORT` builds into a separate folder so it cannot break a server running from `.next`. Kept: the film copy to `../Film/screen recordings/`, which Arnav asked for. Also found by me: the first film recording used a 2x video size and put the page in one quarter of the frame. It is now recorded at native 390x844.

A fresh subagent with only the WORKFLOW §5.7 prompt reviewed the build. Its findings and what was done:
1. `npm run e2e` failed offline because it ran against the dev server (dev compiles routes on request, so nothing is prefetched). **Fixed:** `playwright.config.ts` now builds and serves production by default (`E2E_DEV=1` for the dev server). It then passed twice in a row.
2. `docs/CHANGE_01_STOOL.md` not applied. **Not applied on purpose**, see the open question in the Final summary.
3. Closing line at 20 px, below the 24 to 30 px display range. **Kept, logged:** Bungee at 24 px cannot fit "MAKING TOGETHER FINISHES." on one line in 350 px, and design §2 also says display lines stay at 2 lines max. 20 px on two lines meets the 2-line rule.
4. "Some experience" was preselected, so "Use demo project" showed no skill change. **Fixed:** no skill is selected until the maker picks one; e2e now asserts it is unpressed before the tap.
5. Wordmark used WebP copies. **Fixed:** the PNGs from `public/img/` are used directly; WebP copies deleted.
6. Two wordmarks on Finish. **Fixed:** the footer wordmark is hidden on `/finish`.
7. Dead `normal-case` class on "Show me the last thing that worked". **Fixed:** removed; buttons are caps per design §4.
8. Red-card check only counted `Card` highlights. **Fixed:** e2e now counts any visible block over 120x60 px with a red or red-deep background that is not a button, link, the stepper or the screen background.
9. Finish badge draws cream on red-deep, not red on cream. **Kept, logged:** design §1 makes red-deep the Finish background, so red strokes would not show.

## For Arnav (only things a person must do)
- Deploys: `vercel --prod` from this folder, or push to `main` (the GitHub repo is connected). DEMO_MODE defaults to true, so no env vars are needed.
