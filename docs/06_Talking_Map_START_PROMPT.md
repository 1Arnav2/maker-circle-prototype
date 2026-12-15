Read docs/CHANGE_02_TALKING_MAP.md and do all of it, end to end, without stopping to ask me unless something is impossible.

It upgrades this Maker Circle prototype from the stool story to the Talking Map story from our final film: the library's paid commission, a visual Idea Visualizer with 3 knitted map concepts, Nudgy's skill-fit intro to Leo, the Thursday Circle project board, and an Unveil screen where the map really talks when you tap a block.

Before you write code, read CLAUDE.md, docs/01_PRD.md, docs/03_Design_System.md, docs/PATHS.md, docs/STATUS.md, src/lib/types.ts and src/data/seed.ts, then write a short plan in docs/tickets/CHANGE_02_PLAN.md. Keep everything that already works.

Rules: only the colors in docs/03_Design_System.md, no em dashes anywhere, works offline after first load, every path ends on Unveil with no console errors, all checks pass (typecheck, lint, test, build, e2e). Commit in small steps on main with plain messages and no Claude attribution of any kind (no Co-Authored-By, no "Generated with"). Then push, deploy with vercel --prod, test the live URL, and update docs/STATUS.md with the URL and the results.
