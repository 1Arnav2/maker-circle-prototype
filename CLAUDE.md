# CLAUDE.md: Maker Circle prototype

Read this file first, every session. Then read `docs/00` to `docs/04` in order before writing code. Then read `docs/STATUS.md` if it exists: it says where the last session stopped.

## Mode: unattended
Arnav will not answer questions during this build. Do not stop to ask. Every decision is in the docs; for anything not covered, pick the simplest option that keeps the demo path in `docs/04` working, and log it in `docs/STATUS.md` under "Decisions made during build". Stop only if the machine itself blocks you (no Node, no disk, no network for npm); then write what is needed under "For Arnav" in STATUS.md.

## What this is
A demo-grade web prototype for the Incraftibles' Design Strategies final (NYU Tandon, presented Dec 16, 2026). It shows one maker (Maya) moving through three How-to-Wins with a single project record:
Scope (Idea Visualizer) → Build (Nudgy) → Circle (Maker Circles, the lead) → Finish.

The one idea it must prove: **you describe your project once, and it carries you from idea to finished build, with a person stepping in at the step you can't do alone.**

## Source of truth (if two disagree, the earlier one wins)
1. `docs/01_PRD.md`: what to build, P0 ids, decisions (§10).
2. `docs/02_TRD_Architecture.md`: stack, data model, rules, slices.
3. `docs/03_Design_System.md`: colors, fonts, components. `docs/reference/` has deck slide images to match.
4. `docs/04_Demo_Script_and_Seed_Data.md`: the demo click path and all copy. Copy text exactly.
5. `docs/00_WORKFLOW.md`: phases, roles, slice loop, final verification.

## Hard rules
- Build P0 first, all of it, verified. P1 only after every P0 passes.
- The demo works with no network and no API key (`DEMO_MODE=true` uses the cached Scope result).
- Nudgy is rule-based. The only LLM call is `/api/scope` (P1).
- Design tokens only. No new colors, gradients or shadows. At most one solid red card visible per screen.
- Fonts: Bungee (headings, labels), Space Mono (body). The team wordmark is the PNG in `public/img/`, never typeset.
- No em dashes anywhere in UI copy or seed text.
- No login, database, real-time sync, payments, marketplace, camera vision, or external images.
- Seed people are fictional. No real makerspace named as a partner.
- TypeScript strict, no `any`. All rules in `src/lib/` as pure functions with Vitest tests.
- A slice is done only after you have **looked at** its screenshots at 390x844 and 1440x900.

## Git rules
- Local repository only. Do not create a remote. Do not push.
- One commit per finished slice or fix: `slice N: <what changed>`.
- Never add `Co-Authored-By`, "Generated with Claude", or any AI attribution to commit messages.

## Commands
- `npm run dev` (port 3000) · `npm run build` · `npm run start`
- `npm run typecheck` · `npm run lint` · `npm test` (Vitest)
- `npm run e2e`: demo-path test + screenshots to `artifacts/screens/`
- `npm run record`: video of the demo path to `artifacts/demo.webm`

## Long sessions
If context gets long, run `handoff` (or write `docs/HANDOFF.md` yourself): current phase and slice, what passed, what is open, the exact next step. Then continue in a fresh session from CLAUDE.md.
