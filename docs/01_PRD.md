# 01 · PRD: Maker Circle prototype

Owner: Arnav Ambre (The Incraftibles, Group 2) · Status: Approved for build (Dec 13) · Deadline: deployed by Dec 14, presented Dec 16, 2026

## 1. Why this exists
The final presentation is graded on a vibe-coded killer-feature prototype (rubric 2C, 15 points) and on how well the strategy hangs together (1A, 10 points). This prototype does both jobs: it shows the killer feature working, and it shows the three How-to-Wins as one journey instead of three separate tools.

## 2. Problem (from our interviews)
| Problem | Evidence |
|---|---|
| Makers can't tell if an idea is buildable with what they have, so they stall before starting | Aisha (MP-13): "Someone to help me make the idea small enough." "A session where it's okay to be at zero." |
| Makers lose the last working setup and keep changing things | MP-10: "Stop. Show me the last thing that worked." Three code versions, two mechanisms, no way back |
| Free open nights give a room, not a matched helper; helpers burn out on open-ended asks | Sofia (MP-11): "If I'm coming mainly to help, I wouldn't pay a membership." Unbounded troubleshooting would drive her away |
| Every tool makes you re-explain your project | MP-10: "If I have to explain the entire project and upload everything, I'm already tired." Daniel (MP-12): "Another place to update." |
| The build breaks at the physical step the plan didn't foresee | Daniel's bracket fit in CAD, not on the robot. Greg robot servo modeled "without any wires." |

## 3. The one idea to prove
**Describe your project once. It carries you from idea to finished build, and a person steps in at the step you can't do alone.**

Killer feature: **the Stuck-Step Board**, where a stuck step arrives with its full build context and is matched to a helper who has a limit on how much they're asked.

## 4. Users
- **Primary (demo persona): Maya**, a hobbyist with some electronics experience, building a light-up desk flower (based on MP-10). Uses the app on her phone at the bench.
- **Secondary: Sam**, an experienced maker who comes to the circle mainly to help (based on Sofia). Appears as a helper card; no separate helper app in P0.
- **Audience:** classmates and professors watching on a projector. They must understand each screen in about 10 seconds without narration.

## 5. Goals and non-goals
**Goals**
1. Show the three How-to-Wins connected by one project record.
2. Make the Stuck-Step Board feel real and specific.
3. Show Nudgy helping without taking over (quiet by default, maker chooses help level).
4. Run reliably live, offline, in under 75 seconds.

**Non-goals (do not build)**
Login and accounts · database or backend storage · real-time sync between devices · real helper matching or messaging · payments, tickets, pricing · marketplace or selling · camera vision or hardware · notifications · settings · multiple projects · onboarding tours.

## 6. User journey (demo path)
Start → Scope → Build → Circle → Finish. Full click-by-click script in `04_Demo_Script_and_Seed_Data.md`.

## 7. Requirements by screen
Priority: **P0** = must ship for the demo. **P1** = only if P0 is done and verified.

### 7.0 Global
- **G1 (P0)** Phone-frame layout: app renders in a 390x844 frame centered on a cream page at desktop widths; full-bleed on real phones.
- **G2 (P0)** Stepper at top with four steps: SCOPE · BUILD · CIRCLE · FINISH. Current step solid red, done steps red outline with a check, future steps gray. Tapping a done step navigates back. Going back never resets progress; steps are regenerated only if the maker picks a different option.
- **G3 (P0)** One shared project record persisted in the browser. Refreshing keeps state.
- **G4 (P0)** Reset demo: a small "Reset demo" text button in the frame footer, plus `?reset=1` URL. Returns to the seeded start state.
- **G5 (P0)** Works offline after first load. No external fonts or images at runtime.
- **G6 (P0)** No em dashes anywhere in copy.

### 7.1 Start screen (`/`)
- **S-1 (P0)** Heading "WHAT ARE YOU MAKING?", one multiline text box, a parts photo picker, and a 3-option skill picker: New · Some experience · Experienced.
- **S-2 (P0)** "Use demo project" button fills Maya's seed text, a seed parts photo, and "Some experience" in one tap.
- **S-3 (P0)** Primary button "CHECK IF I CAN BUILD IT" is disabled until text is entered. On tap, saves to the project record and goes to Scope.
- **S-4 (P1)** Parts photo from the phone camera (file input with `capture`), compressed under 300 KB.

### 7.2 Scope screen (`/scope`), Idea Visualizer
- **SC-1 (P0)** Verdict card, solid red, one of four levels: BUILDABLE · BUILDABLE WITH CHANGES · HEAVY LIFT · NOT YET. One-line reason below.
- **SC-2 (P0)** Two option cards (mini and full), each with name, time estimate and one line. Tapping one selects it (red outline). Exactly one can be selected.
- **SC-3 (P0)** Parts list in two groups: HAVE (check icon) and NEED (plus icon).
- **SC-4 (P0)** Risky steps list, each with the red lamp icon and the label "Hard to undo".
- **SC-5 (P0)** First step card: "YOUR FIRST STEP" plus one sentence.
- **SC-6 (P0)** Primary button "START BUILDING" is disabled until an option is selected. On tap, generates the step list for the chosen option and goes to Build.
- **SC-7 (P0)** In `DEMO_MODE`, the response is the cached seed and appears after a 1.2 s "Checking your parts..." state, so the audience sees it think.
- **SC-8 (P1)** Live response from `/api/scope` when not in demo mode, validated against the schema; on any error or timeout over 12 s, fall back to the cache silently.

### 7.3 Build screen (`/build`), Nudgy
- **B-1 (P0)** Step checklist for the chosen option. Risky steps show the lamp icon. Each step has states: todo · doing · done · stuck.
- **B-2 (P0)** Help level toggle at the top: HINT · EXPLAIN · SHOW ME. Default HINT. Persisted.
- **B-3 (P0)** "Save checkpoint" on a done step: adds a checkpoint with a note (prefilled in demo) and the step's photo, marked "Works". Shows a small "Checkpoint saved" confirmation.
- **B-4 (P0)** Nudgy rule 1, risky step: when the maker taps Start on a risky step, a Nudgy card slides up: "This one's hard to undo. Want a quick check first?" with buttons "Yes, check" and "I've got it". "Yes, check" shows the help text at the current help level. Nudgy never appears on non-risky steps unless asked.
- **B-5 (P0)** Nudgy rule 2, last working: a persistent "Show me the last thing that worked" button, visible once at least one checkpoint exists. Opens the most recent checkpoint marked Works (photo, note, time).
- **B-6 (P0)** Nudgy rule 3, hand off to a person: when a step is marked Stuck, Nudgy card: "This might need a second pair of eyes. Bring it to Thursday's circle?" with "Bring to circle" and "Not yet".
- **B-7 (P0)** "Bring to circle" creates a circle post auto-filled from the record (question from the stuck step, last checkpoint photo, what was tried) and navigates to Circle. The maker types nothing.
- **B-8 (P0)** A small "Ask Nudgy" button always available; opens help for the current step at the chosen level. This is the "only when asked" path.

### 7.4 Circle screen (`/circle`), Maker Circle (lead)
- **C-1 (P0)** Header card: "THURSDAY MAKER CIRCLE" plus seed venue line and time.
- **C-2 (P0)** Three columns (or stacked sections on phone): NEED EYES · HEADS DOWN · UNBLOCKED. Seed cards from other makers populate each.
- **C-3 (P0)** Maya's post appears first in NEED EYES with a red "Yours" tag, showing the question, checkpoint thumbnail, and "Tried: ..." line.
- **C-4 (P0)** Helpers strip: "TONIGHT'S HELPERS". Each card: name, skills as pill tags, and "N asks left tonight". A helper with 0 asks is shown grayed as "Full tonight" and cannot be chosen.
- **C-5 (P0)** Suggested match: Maya's card shows "Suggested: Sam · electronics, servos" in red, chosen by skill overlap with the post's tags and available capacity.
- **C-6 (P0)** "Ask Sam" moves the card to a MATCHED state (stays at the top of NEED EYES with a red outline and "Sam is on it"), and decrements Sam's asks by 1.
- **C-7 (P0)** "Mark unblocked" on a matched card moves it to UNBLOCKED and adds a "What fixed it" line (seed text in demo).
- **C-8 (P0)** Once Maya's card is unblocked, primary button "FINISH MY BUILD" goes to Finish.
- **C-9 (P1)** Toggle "Helper view" that shows the same board from Sam's side (claim one ask at a time).

### 7.5 Finish screen (`/finish`)
- **F-1 (P0)** "FIRST FINISH" badge in the deck's line-art style.
- **F-2 (P0)** Build recap timeline built from the record: scoped (option name) → checkpoints (count) → helped by (helper name) → finished (date).
- **F-3 (P0)** Prompt card: "Want to help someone next Thursday?" with "Count me in" (shows "You're on next week's helper list") and "Maybe later".
- **F-4 (P0)** Closing line in the deck's display font: "MAKING ALONE STALLS. MAKING TOGETHER FINISHES."

## 8. Success criteria
- A first-time viewer can say what each screen does after one pass (Arnav tests this on 2 teammates after the build).
- Demo path completes in under 75 seconds with no errors, twice in a row, on the deployed URL.
- Visual match with the deck: a teammate looking at a screenshot next to a slide says it's the same project.

## 9. Risks and mitigations
| Risk | Mitigation |
|---|---|
| Live LLM output is slow or malformed during the demo | `DEMO_MODE` uses cached JSON; live call is P1 with silent fallback |
| Venue Wi-Fi fails | Offline after first load; recorded `demo.webm` backup |
| Looks generic, not like the deck | Self-check S0 screenshots against `03` and the deck slide images before any feature slice; an independent reviewer agent checks again at the end |
| Scope creep from "one more feature" | Non-goals list; P1 only after P0 verified |
| Grader asks "is the matching real?" | Say so plainly: matching is seeded; the stuck-step night tests real matching |

## 10. Decisions (formerly open questions, closed Dec 13 so the build can run unattended)
1. Fonts: Bungee for headings and labels, Space Mono for body, team wordmark as an image. See `03` §2.
2. Helper name: Sam (also used in the film).
3. Venue line: generic, `Shared workshop · Brooklyn`. No named partner.
4. Live Scope call: built as P1 behind `DEMO_MODE`; the stage demo always uses the cached result.
5. Layout: phone frame at every width, including the projector.
6. Deploy: Vercel only if the CLI is already logged in on this machine; otherwise skip and leave one command for Arnav in `docs/STATUS.md`.
7. Git: local repository only. No remote is created and nothing is pushed.

Anything not covered here or elsewhere in the docs: choose the simplest option that keeps the demo path in `04` working, and log the choice in `docs/STATUS.md` under "Decisions made during build".
