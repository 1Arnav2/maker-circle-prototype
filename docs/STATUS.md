# STATUS: Maker Circle prototype
Last updated: 2026-12-13 (build session 1)

## Where things stand
Phase: 6 · Current slice: independent review · Overall: in progress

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

## Verification (production build, `E2E_PROD=1 npx playwright test`)
- `npm run typecheck` · `npm run lint` · `npm test` (48 unit tests): all green.
- `npm run build` succeeds; `npm run start` serves it.
- Demo path (docs/04 §2) at 390x844 and 1440x900: run 1 online, run 2 online, run 1 offline, run 2 offline. Zero failures, zero console errors, zero requests to any host but localhost.
- Timed run at 900 ms per click: **23.3 s** (limit 75 s).
- Em dash (U+2014) search over src, e2e, public, scripts: 0 results (also enforced by `src/lib/copy.test.ts` and checked on every screen in the e2e path).
- At most one solid red card per screen: asserted at every screenshot step.
- `artifacts/demo.webm`: 26 s recording of the path at 390x844.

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
| B-3 save checkpoint | pass | `07-build-checkpoint-saved-phone.png` |
| B-4 risky Nudgy | pass | `08-build-nudgy-risky-phone.png`, `09-build-nudgy-hint-phone.png`, `10-build-nudgy-risky-s4-phone.png`; quiet on steps 1 and 2 (asserted) |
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
- "Maybe later" hides the volunteer card. Checkpoint note for steps other than s2: "<step title>. It works."
- Typing a different idea and resubmitting clears scope, steps and checkpoints; the same idea keeps all progress.
- Finish screen body is `--red-deep` with cream text (design §1 "Finish screen background"); closing line set at 20 px on two lines so it never wraps to three.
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
(pending)

## For Arnav (only things a person must do)
- Vercel deploy was skipped: the Vercel CLI is not logged in on this machine (PRD §10.6). To deploy: `npx vercel login`, then `npx vercel --prod` from this folder. DEMO_MODE defaults to true, so no env vars are needed.
