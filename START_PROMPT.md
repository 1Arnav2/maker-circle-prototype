# Start prompt for Claude Code

How to start: open Claude Code on **this folder** (`Prototype`, the one that contains `CLAUDE.md`, not its parent). Pick auto mode or accept-edits so it isn't waiting on approvals. Paste everything in the box below.

```
You are building the Maker Circle prototype end to end, unattended. I will not answer questions until you are finished, so do not stop to ask.

1. Read CLAUDE.md, then docs/00_WORKFLOW.md, docs/01_PRD.md, docs/02_TRD_Architecture.md, docs/03_Design_System.md, docs/04_Demo_Script_and_Seed_Data.md, and look at the images in docs/reference/. If docs/STATUS.md exists, read it and resume from where it says.

2. Work through docs/00_WORKFLOW.md phases 0 to 7 in order. For every slice, play the four roles in section 1 (product lead, designer, engineer, QA) and follow the slice loop in section 4 exactly. A slice is not done until you have looked at its screenshots at 390x844 and 1440x900.

3. Keep docs/STATUS.md updated after every slice: what passed, proof screenshots, decisions you made, known limits.

4. Rules that matter most:
   - Build every P0 requirement in the PRD and prove each one. P1 only after all P0 pass.
   - Copy all on-screen text exactly from docs/04. No em dashes anywhere.
   - Use only the design tokens, Bungee and Space Mono, and the wordmark PNG.
   - The demo must work offline with DEMO_MODE=true.
   - Local git only, one commit per slice, no AI attribution in any commit message, never push.

5. Finish with phase 6: the full demo path passing twice in a row online and offline, under 75 seconds, then the independent reviewer subagent from section 5 step 7, then fix everything it finds.

6. When everything in the Definition of done (section 7) is checked, write a final summary at the top of docs/STATUS.md: how to run it, what was built, what was cut and why, and anything I must do myself.

Begin with phase 0 now.
```

## When it finishes, check
1. `docs/STATUS.md`: the summary at the top.
2. `artifacts/demo.webm`: the recorded demo.
3. `npm run dev`, then open http://localhost:3000 and click through once.
