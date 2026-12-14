# STATUS: Maker Circle prototype
Last updated: 2026-12-13 (build session 1)

## Where things stand
Phase: 2 · Current slice: S0 · Overall: in progress

## How to run it
npm install · npm run dev → http://localhost:3000 · Reset: footer link or ?reset=1

## Slices
- [ ] S0 Shell, theme, store, stage guards (G1 to G6)
- [ ] S1 Start + Scope, cached result, 1.2 s thinking state (S-1 to S-3, SC-1 to SC-7)
- [ ] S2 Build, Nudgy rules, checkpoints, help level (B-1 to B-8)
- [ ] S3 Circle board, helpers, match, unblock (C-1 to C-8)
- [ ] S4 Finish (F-1 to F-4)
- [ ] S5 Live /api/scope with fallback (SC-8, P1)
- [ ] S6 E2E, screenshots, recording, deploy

## P0 checklist (PRD id · pass/fail · proof screenshot)
(filled in as slices pass)

## Decisions made during build
- Skills (mattpocock-skills, frontend-design, webapp-testing) not installed: the slice loop in WORKFLOW §4 covers tdd, code review and screenshot checks manually. Avoids pulling third-party code mid-build.
- Scaffold made in the session scratch folder instead of /tmp (same effect).
- Next.js 16.5 scaffold enabled `cacheComponents` and `partialPrefetching`; both removed. All screens are client components reading a local store, so there is nothing to cache on the server. `experimental.staleTimes` set to 3600 s so prefetched pages survive going offline.
- `@types/node` bumped to 24 so Vitest 5 installs without peer conflicts.
- shadcn now ships Base UI primitives (style `base-nova`); restyled with our tokens.

## Doc conflicts found (resolved PRD > TRD > design > seed)
- Deck says "NUDGEY"; PRD and TRD say "Nudgy". Using "Nudgy" (PRD wins).
- Deck "7 POWERS" tags are solid red; design system says pill tags are red outline. Using outline (design doc is the spec; avoids extra solid red).
- PRD G2 "current step solid red" plus "at most one solid red card per screen": the stepper segment and primary button are not cards, so they do not count against the one-red-card rule.

## Known limits
(none yet)

## Independent review findings and fixes
(Phase 6)

## For Arnav (only things a person must do)
(none yet)
