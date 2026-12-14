# Maker Circle prototype

A demo-grade web prototype by The Incraftibles for the Design Strategies final (NYU Tandon, Dec 16, 2026).

It follows one maker, Maya, building her first wooden stool. She describes the project once, and it carries her from idea to finished build, with a person stepping in at the step she can't do alone:

**Scope** (Idea Visualizer) → **Build** (Nudgy) → **Circle** (Maker Circles) → **Finish**

**Live:** https://maker-circle-prototype.vercel.app (works on phone or laptop, no login)

## Demo click path (about 60 to 75 seconds)
1. **Use demo project**, then **CHECK IF I CAN BUILD IT**: the verdict is BUILDABLE WITH CHANGES.
2. Tap **SIMPLE STOOL**, then **START BUILDING**.
3. Step 1 **Start**, **Done**. Step 2 **Start**: Nudgy asks for a quick check; **Yes, check**, **Got it**, **Done**.
4. Step 3 **Start**, **Done**, **Save checkpoint**.
5. Step 4 **Start**, **I've got it**, then **Show me the last thing that worked**, **Close**.
6. Step 4 **I'm stuck**, then **Bring to circle**.
7. **Ask Sam**, then **Mark unblocked**, then **FINISH MY BUILD**.
8. **Count me in**.

Every other route also ends on the Finish screen; see [docs/PATHS.md](docs/PATHS.md). Tap **Reset demo** at the bottom to start again.

## Run it locally
Needs Node 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:3000. For a presentation, use the production build, which keeps working offline after the first load:

```bash
npm run build && npm run start
```

No API key is needed. `DEMO_MODE=true` (the default) uses the cached Scope result. To try a live model for the Scope step, copy `.env.example` to `.env.local`, set `DEMO_MODE=false` and add a key.

## Checks
```bash
npm run typecheck
npm run lint
npm test          # unit tests for the rules in src/lib
npm run e2e       # demo path, global checks and every path in docs/PATHS.md, at 390x844 and 1440x900
```

`BASE_URL=https://... npm run e2e:paths` runs the path tests against a deployed copy.

## How it is built
Next.js (App Router), TypeScript, Tailwind, Zustand with localStorage. There is no login or database. All the rules (Nudgy, matching, the board, stage guards) are pure functions in `src/lib` with Vitest tests. All people in the demo are fictional.
