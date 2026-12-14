# 00 · Workflow: autonomous end-to-end build

Mode: **unattended.** Arnav will not answer questions during the build. Every decision is already in the docs; anything left over is decided by the rule in PRD §10 and logged in `docs/STATUS.md`.

Goal: a demo-ready prototype, verified and recorded, in this folder. Final presentation: Wed Dec 16, 2026.

Principle: **build in thin vertical slices, prove each slice with tests and screenshots you actually look at, and finish with an independent review.**

---

## 1. Roles (one session plays all four, in this order for every slice)
| Role | Job | Never |
|---|---|---|
| **Product lead** | Reads the slice ticket and its PRD ids, decides the smallest version that meets them | Adds features not in the PRD |
| **Designer** | Applies `03_Design_System.md` tokens and compares screenshots with `docs/reference/deck-slide-*.png` | Invents colors, fonts, shadows or gradients |
| **Engineer** | Writes pure logic in `src/lib/` test-first, then the UI | Puts rules inside components; uses `any` |
| **QA** | Runs checks, takes screenshots at 390x844 and 1440x900, looks at them, fixes what's wrong | Marks a slice done from a passing build alone |

At the very end, a **separate reviewer subagent** with no build context does a cold review (Phase 6). It is the only check that doesn't grade its own work.

---

## 2. Skills
| Skill | Source | Use |
|---|---|---|
| `tdd` | Matt Pocock (`mattpocock-skills`) | `src/lib/` only |
| `to-tickets` | Matt Pocock | Phase 2, writes local ticket files |
| `code-review` | Matt Pocock | Each slice diff, against the PRD ids |
| `handoff` | Matt Pocock | If context runs long: write `docs/HANDOFF.md`, continue in a fresh session |
| `frontend-design` | Anthropic (`anthropics/skills`) | Read once before S0 |
| `webapp-testing` | Anthropic | Ad-hoc screenshots and console checks while building |

Not used: `grill-me` (needs a person to answer; the PRD decisions are already closed), Superpowers (overlaps), parallel subagents for building (screens share one store).

**Install (Phase 0):**
```bash
claude plugin install mattpocock-skills@claude-plugins-official
npx skills add https://github.com/anthropics/skills --skill frontend-design
npx skills add https://github.com/anthropics/skills --skill webapp-testing
```
If any install fails or needs approval that isn't given, **continue without that skill**: the slice loop in §4 contains everything the skills would add. Log it in STATUS.md. Do not stop.

---

## 3. Phases
| # | Phase | Time | Done when |
|---|---|---|---|
| 0 | Setup | 30 min | See §3.1. `npm run dev` serves a page; `docs/STATUS.md` created |
| 1 | Read + plan | 15 min | All docs read; STATUS.md lists the slices and any doc conflicts found (resolve by PRD > TRD > design > seed) |
| 2 | Tickets | 15 min | `docs/tickets/S0.md` to `S6.md`, matching TRD §9, acceptance criteria copied from the PRD |
| 3 | S0 shell + theme | 60 min | Self-check below passes |
| 4 | S1 to S4 | 4 to 5 hrs | Each slice passes §4 |
| 5 | S5 live Scope (P1) | 45 min | Skip if Phase 4 ended after 6 hours of total build time; log it |
| 6 | Verify + independent review | 60 min | §5 passes |
| 7 | Record + deploy | 30 min | `artifacts/demo.webm`, screenshots, optional Vercel (PRD §10.6) |

### 3.1 Setup details (do exactly this)
1. This folder already contains `CLAUDE.md`, `docs/`, `assets/`. `create-next-app` refuses non-empty folders, so scaffold in a temp folder and copy in:
   ```bash
   cd /tmp && npx create-next-app@latest mc-scaffold --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes
   rsync -a --exclude node_modules --exclude .git --ignore-existing /tmp/mc-scaffold/ "<this folder>/"
   cd "<this folder>" && npm install
   ```
   `--ignore-existing` keeps our `CLAUDE.md` and `docs/` untouched. Remove the scaffold's default page content, not our files.
2. Install: `zustand zod motion lucide-react ai @ai-sdk/google @ai-sdk/anthropic`; dev: `vitest @vitest/coverage-v8 @playwright/test`; then `npx playwright install chromium`; then `npx shadcn@latest init -d` and `npx shadcn@latest add button card toggle-group sheet badge`. Restyle them with our tokens.
3. Copy `assets/incraftibles-logo-*.png` to `public/img/`.
4. Add npm scripts: `typecheck`, `test`, `e2e`, `record` (TRD §10).
5. `git init`, `.gitignore` includes `node_modules`, `.next`, `.env*.local`, `artifacts/`, `*.zip`. First commit: `slice 0: scaffold`.
6. Create `docs/STATUS.md` from the template in §6.

### 3.2 S0 self-check (replaces a human look check)
Take screenshots of the empty shell at 390x844 and 1440x900. Open `docs/reference/deck-slide-11.png` and `deck-slide-13.png`. Confirm in STATUS.md, one line each:
- Background is cream `#EEECE1`, cards `#FAF9F5`, one solid red `#C0504D` element at most.
- Headings render in Bungee, body in Space Mono (check computed font-family in Playwright, not by eye alone).
- Stepper matches the deck's "one solid red card, others off-white" pattern.
- Wordmark image shows in the footer, sharp, not stretched.
Fix anything that fails before S1.

---

## 4. The slice loop (every slice, no exceptions)
1. **Product lead:** read `docs/tickets/SN.md` and the PRD ids it lists.
2. **Engineer:** for `src/lib/` logic, write failing tests first, then code until green.
3. **Engineer + Designer:** build the UI with tokens only. Copy all text from `04` exactly.
4. **QA:** `npm run typecheck && npm run lint && npm test`. All green.
5. **QA:** screenshots of changed screens at 390x844 and 1440x900 into `artifacts/screens/`. Open each one and check it against the PRD ids and `03`. Check for: clipped text, Bungee wrapping to 3 lines, overlapping elements, more than one solid red card, any em dash, console errors.
6. **QA:** `code-review` on the diff (or a manual review against the PRD ids if the skill is unavailable).
7. Fix, re-run 4 and 5 until clean. Then commit `slice N: <what>`, tick the ticket, update STATUS.md.

If the same failure survives 3 fix attempts: take the simplest version that meets the PRD id, log it under "Known limits" in STATUS.md, and move on.

---

## 5. Final verification (Phase 6)
1. `npm run build` succeeds. `npm run start` serves it.
2. `npm run e2e` runs the full click path in `04` §2 **twice in a row** with zero failures and zero console errors.
3. Offline run: same path with `context.setOffline(true)` after first load.
4. Time the path with Playwright at human speed (900 ms between clicks). Must be under 75 s.
5. Search the source and seed for the em dash character (Unicode U+2014). Zero results.
6. Every P0 id in the PRD has a line in STATUS.md: pass, with the screenshot file that proves it.
7. **Independent review:** start a fresh subagent with only this prompt: *"You are a strict QA reviewer who has not seen this code. Read docs/01_PRD.md, docs/03_Design_System.md, docs/04_Demo_Script_and_Seed_Data.md and the screenshots in artifacts/screens/. Run npm run e2e. List every P0 requirement that fails or looks wrong, with the file and the fix. Do not praise. Do not fix anything."* Fix everything it lists, re-run steps 2 to 5, and paste its findings and your fixes into STATUS.md.

---

## 6. `docs/STATUS.md` template
```md
# STATUS: Maker Circle prototype
Last updated: <time>
## Where things stand
Phase: <n> · Current slice: <Sn> · Overall: in progress | done
## How to run it
npm install · npm run dev → http://localhost:3000 · Reset: footer link or ?reset=1
## Slices
- [ ] S0 ... - [ ] S6
## P0 checklist (PRD id · pass/fail · proof screenshot)
## Decisions made during build
## Known limits
## Independent review findings and fixes
## For Arnav (only things a person must do)
```

---

## 7. Definition of done
- [ ] All P0 ids pass with screenshot proof in STATUS.md.
- [ ] Demo path under 75 s, twice in a row, online and offline.
- [ ] Independent review findings fixed.
- [ ] `artifacts/demo.webm` and `artifacts/screens/*.png` exist.
- [ ] Clean git history, one commit per slice, no AI attribution in any commit.
- [ ] STATUS.md "For Arnav" lists only things a person must do (for example, a Vercel login).
