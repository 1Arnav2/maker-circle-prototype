# Maker Circle prototype

A demo-grade web prototype by The Incraftibles for the Design Strategies final (NYU Tandon, Dec 16, 2026).

It follows one maker, Maya, who takes on a paid commission from her neighborhood library: a knitted map of New York you can touch and hear. She describes the project once, and it carries her from idea to the unveiling, with a person stepping in at the step she can't do alone:

**Idea** → **See it** (Idea Visualizer) → **Build** (Nudgy) → **Circle** (Thursday Maker Circle) → **Unveil**

**Live:** https://maker-circle-prototype.vercel.app (works on phone or laptop, no login, sound on)

## Demo click path (60 to 90 seconds)
1. **Take this on** (the library's request), then **SHOW ME WHAT I COULD MAKE**: three knitted maps in yarn Maya owns.
2. Tap **PATCHWORK**, try a tweak chip, see the MISSING PIECE card, then **BUILD WITH NUDGY**.
3. Steps 1 and 2 **Start**, **Done**, **Save checkpoint**. Step 3 **Start**, **I've got it**, **Done**.
4. Step 4 **Start**, **I've got it**, **I'm stuck**: Nudgy suggests Leo. **Introduce us**, then **Bring it to the Circle**.
5. On the Circle board, **Ask** the suggested maker for each open part and **Mark done**.
6. **UNVEIL AT THE LIBRARY**, tap a block to hear its story, then **Count me in**.

Every other route also ends on Unveil; see [docs/PATHS.md](docs/PATHS.md). The live script for presenting is [docs/DEMO_GUIDE.md](docs/DEMO_GUIDE.md). Tap **Reset demo** at the bottom to start again. The earlier stool story is at `/?project=stool`.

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
npm run film      # three film clips to artifacts/film (needs ffmpeg)
npm run stories   # regenerate the map's voice clips in public/stories (macOS say + ffmpeg)
```

`BASE_URL=https://... npm run e2e:paths` runs the path tests against a deployed copy.

## How it is built
Next.js (App Router), TypeScript, Tailwind, Zustand with localStorage. There is no login or database. All the rules (Nudgy, matching, the board, the visualizer tweaks, map geometry, pay lines, stage guards) are pure functions in `src/lib` with Vitest tests. All people in the demo are fictional.
