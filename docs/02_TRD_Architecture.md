# 02 · TRD and Architecture: Maker Circle prototype

Reads with `01_PRD.md` (what) and `03_Design_System.md` (look). This file is the how.

## 1. Stack (fixed, do not swap)
| Layer | Choice | Why |
|---|---|---|
| Framework | Current stable Next.js (App Router) + React + TypeScript strict | One repo, one deploy, an API route for the one LLM call |
| Styling | Tailwind CSS v4 with CSS variables from `03` | Tokens in one place |
| Primitives | shadcn/ui (Button, Card, Toggle Group, Sheet, Badge) restyled with our tokens | Accessible primitives, no design decisions inside them |
| Icons | lucide-react, stroke 1.75 | Matches the deck's line style |
| State | Zustand + `persist` middleware (localStorage key `mc-demo-v1`) | One shared project record, survives refresh, no backend |
| Validation | Zod | One schema for the Scope response, used by API, cache and UI |
| LLM (P1) | Vercel AI SDK `generateObject` with the Zod schema; provider set by env (`google` Gemini Flash or `anthropic` Claude Haiku) | Structured output, easy fallback |
| Tests | Vitest (unit, `src/lib`) + Playwright (demo path, screenshots, recording) | Proof each slice works |
| Fonts | `next/font/google`: Bungee (display) + Space Mono (body), self-hosted at build | Offline at runtime, no layout shift |
| Animation | Framer Motion (`motion`) for the sheet slide and board card `layout` moves | Audience sees cards move |
| Deploy | Vercel, `DEMO_MODE=true` in production | Live URL for class |

## 2. Architecture

```mermaid
flowchart LR
  subgraph Browser["Browser (phone frame)"]
    UI["Screens\n/ · /scope · /build · /circle · /finish"]
    Store["Zustand store\nProject record + Circle state\n(localStorage: mc-demo-v1)"]
    Lib["src/lib (pure)\nnudgy.ts · board.ts · match.ts · steps.ts"]
    Seed["src/data/seed.ts\nMaya, helpers, other posts, cached scope"]
    UI <--> Store
    UI --> Lib
    Store --> Lib
    Seed --> Store
  end
  subgraph Vercel["Vercel"]
    API["/api/scope (route handler)"]
  end
  LLM["LLM provider\n(Gemini or Claude)"]
  UI -- "P1 only, when DEMO_MODE=false" --> API
  API -- generateObject + Zod --> LLM
  API -- "on error or >12 s" --> Cache["cached scope JSON"]
```

Rules:
- Everything the demo needs runs in the browser. The only network call is `/api/scope`, and only when `DEMO_MODE=false`.
- All decisions (when Nudgy speaks, who gets matched, what state a card moves to) are **pure functions in `src/lib/`** with unit tests. Components call them; they never re-implement rules.

## 3. Folder structure
```
src/
  app/
    layout.tsx            # fonts, PhoneFrame, Stepper, ResetButton
    page.tsx              # Start
    scope/page.tsx
    build/page.tsx
    circle/page.tsx
    finish/page.tsx
    api/scope/route.ts    # P1
  components/
    PhoneFrame.tsx  Stepper.tsx  ResetButton.tsx
    VerdictCard.tsx  OptionCard.tsx  PartsList.tsx  RiskList.tsx
    StepItem.tsx  HelpLevelToggle.tsx  NudgyCard.tsx  CheckpointSheet.tsx
    BoardColumn.tsx  PostCard.tsx  HelperCard.tsx
    RecapTimeline.tsx  FinishBadge.tsx
    ui/                   # shadcn primitives (restyled)
  lib/
    types.ts  schema.ts
    nudgy.ts   steps.ts   board.ts   match.ts
    *.test.ts
  store/useDemoStore.ts
  data/seed.ts  data/scope.cached.json
  components/art/         # inline SVG line art: Avatar, PartsArt, CheckpointArt, FinishBadge
public/img/                 # incraftibles-logo-{red,ink,cream}.png (copied from assets/)
e2e/demo.spec.ts  e2e/record.spec.ts
```

## 4. Data model (`src/lib/types.ts`)
```ts
export type Skill = 'new' | 'some' | 'experienced';
export type HelpLevel = 'hint' | 'explain' | 'show';
export type Verdict = 'buildable' | 'buildable_with_changes' | 'heavy_lift' | 'not_yet';
export type StepStatus = 'todo' | 'doing' | 'done' | 'stuck';
export type PostStatus = 'need_eyes' | 'heads_down' | 'matched' | 'unblocked';
export type Stage = 'start' | 'scope' | 'build' | 'circle' | 'finish';

export interface ScopeOption { id: 'mini' | 'full'; name: string; time: string; summary: string; steps: StepSeed[] }
export interface StepSeed {
  id: string; title: string; risky: boolean; help: Record<HelpLevel, string>;
  tags: string[];            // skills a helper would need, e.g. ['electronics','servos']
  stuckQuestion?: string;    // demo seed: the one question posted if this step gets stuck
  tried?: string;            // demo seed: what the maker already tried
}
export interface ScopeResult {
  verdict: Verdict; reason: string;
  options: [ScopeOption, ScopeOption];
  partsHave: string[]; partsNeed: string[];
  riskySteps: string[]; firstStep: string;
}
export interface Step extends StepSeed { status: StepStatus; startedAt?: string; doneAt?: string }
export interface Checkpoint { id: string; stepId: string; note: string; photo: string; works: boolean; at: string }
// photo: an art key ('checkpoint-s2') rendered by an SVG component, or a data URL if a real photo was picked (P1)

export interface Project {
  idea: string; partsPhoto?: string; skill: Skill;
  scope?: ScopeResult; optionId?: 'mini' | 'full';
  steps: Step[]; checkpoints: Checkpoint[];
  helpLevel: HelpLevel;
  circlePostId?: string; helpedBy?: string; finishedAt?: string;
  stage: Stage; volunteered: boolean;
}

export interface Helper { id: string; name: string; skills: string[]; asksLeft: number; avatar: string }
export interface Post {
  id: string; owner: 'maya' | string; title: string; tried: string; tags: string[];
  photo?: string; status: PostStatus; helperId?: string; fix?: string;
}
export interface CircleNight { title: string; venue: string; time: string; helpers: Helper[]; posts: Post[] }

export interface DemoState { project: Project; circle: CircleNight; ui: { nudgy?: NudgyPrompt; sheet?: 'checkpoint' } }
export type NudgyPrompt =
  | { kind: 'risky_check'; stepId: string }
  | { kind: 'show_help'; stepId: string }
  | { kind: 'handoff'; stepId: string };
```

## 5. Domain rules (pure functions, each with tests)

### `nudgy.ts`
- `onStartStep(step) → NudgyPrompt | null`: returns `risky_check` only if `step.risky`. Otherwise null. (Nudgy stays quiet.)
- `onMarkStuck(step) → NudgyPrompt`: always `handoff`.
- `onAskNudgy(step) → NudgyPrompt`: always `show_help`.
- `helpText(step, level) → string`: returns `step.help[level]`.
- `lastWorking(checkpoints) → Checkpoint | null`: most recent with `works === true` by `at`.
- **Tests:** non-risky start returns null; risky start returns risky_check; lastWorking ignores `works:false`; lastWorking picks latest.

### `steps.ts`
- `stepsForOption(scope, optionId) → Step[]`: copies `StepSeed`s with `status:'todo'`.
- `setStatus(steps, id, status, now) → Step[]`: allowed moves `todo→doing`, `doing→done`, `doing→stuck`, `stuck→doing`, `stuck→done`. Any other move throws.
- **Tests:** each allowed move; one disallowed move throws.

### `match.ts`
- `suggestHelper(post, helpers) → Helper | null`: helpers with `asksLeft > 0`, ranked by count of `post.tags ∩ helper.skills`, ties broken by more `asksLeft`, then name. Null if no overlap.
- **Tests:** full helper never suggested; best overlap wins; tie-break order; no overlap → null.

### `board.ts`
- `createPostFromProject(project, stuckStep, now) → Post`: title from `stuckStep.stuckQuestion` (fallback: `"Stuck on: " + stuckStep.title`), `tried` from `stuckStep.tried` (fallback: empty), tags from `stuckStep.tags`, photo from `lastWorking(project.checkpoints)`. Status `need_eyes`, owner `maya`.
- `askHelper(circle, postId, helperId) → CircleNight`: requires post `need_eyes` and helper `asksLeft > 0`; sets `matched`, `helperId`, decrements asks. Else throws.
- `markUnblocked(circle, postId, fix) → CircleNight`: requires `matched`; sets `unblocked`, `fix`.
- **Tests:** happy path; ask on full helper throws; unblock before match throws; asks never go below 0.

## 6. Store (`src/store/useDemoStore.ts`)
Actions map 1:1 to the demo path and only call `src/lib`:
`useDemoProject()`, `setIdea()`, `submitStart()`, `loadScope()`, `chooseOption()`, `startBuilding()`, `startStep()`, `completeStep()`, `markStuck()`, `saveCheckpoint()`, `setHelpLevel()`, `dismissNudgy()`, `bringToCircle()`, `askHelper()`, `markUnblocked()`, `finish()`, `volunteer()`, `reset()`.

- `reset()` restores `seed.ts` initial state and clears `mc-demo-v1`.
- Each page guards its stage: if `/build` is opened with no `optionId`, redirect to `/scope`; same pattern for the rest. Prevents a blank screen mid-demo.

## 7. API (`/api/scope`, P1)
- `POST { idea: string, skill: Skill, partsPhoto?: string }` → `ScopeResult`.
- If `process.env.DEMO_MODE === 'true'` or no API key: return `scope.cached.json` (validated) immediately.
- Else `generateObject({ model, schema: ScopeResultSchema, system: SCOPE_SYSTEM, prompt })` with a 12 s abort. On any error, timeout or schema failure: return cached JSON with header `x-scope-source: cache`.
- Never throw to the client. Never stream.

**`SCOPE_SYSTEM` prompt:**
```
You are the Idea Visualizer for amateur makers. Your job is feasibility and scope, not inspiration.
Given a maker's idea, their parts, and their skill level, return JSON that matches the schema exactly.
Rules:
- verdict: one of buildable, buildable_with_changes, heavy_lift, not_yet. Be honest.
- reason: one sentence, plain words.
- options: exactly two. "mini" is finishable in one evening with parts they already have. "full" is the complete version.
- Each option has 4 to 6 steps. Mark risky=true only for steps that are hard to undo: cutting, drilling, soldering, gluing, wiring power, flashing firmware.
- tags: for each step, 1 to 3 lowercase skills a helper would need (e.g. electronics, servos, woodworking, finishing, 3d printing, sewing, code).
- help: for each step give three texts. hint: one short nudge, no answer. explain: why it works, 2 sentences. show: the direct answer, 2 to 3 sentences.
- partsHave: only parts the maker listed or showed. partsNeed: the fewest extra parts needed.
- firstStep: the smallest action that proves the idea works.
- Never suggest buying something they already have. Never add ideas they did not ask for.
- No em dashes.
```

## 8. Environment
```
DEMO_MODE=true                 # production default
LLM_PROVIDER=google            # or anthropic
GOOGLE_GENERATIVE_AI_API_KEY=  # if google
ANTHROPIC_API_KEY=             # if anthropic
```
`.env.local` is git-ignored. Never commit keys.

## 9. Build slices (vertical, in order)
| Slice | Scope | Acceptance (PRD ids) | Est. |
|---|---|---|---|
| S0 | Scaffold, tokens, fonts, PhoneFrame, Stepper, ResetButton, store with seed, stage guards | G1 to G6 | 60 min |
| S1 | Start + Scope with cached response and 1.2 s thinking state | S-1 to S-3, SC-1 to SC-7 | 75 min |
| S2 | `steps.ts` + `nudgy.ts` (TDD), Build screen, checkpoints, help level, 3 Nudgy rules | B-1 to B-8 | 90 min |
| S3 | `match.ts` + `board.ts` (TDD), Circle board, helpers, match, unblock | C-1 to C-8 | 90 min |
| S4 | Finish screen, recap, volunteer prompt, closing line | F-1 to F-4 | 40 min |
| S5 | `/api/scope` live call with fallback (P1, cut first if behind) | SC-8 | 45 min |
| S6 | Playwright demo-path test, screenshots, recording, Vercel deploy | PRD §8, WORKFLOW §7 | 60 min |

## 10. Testing plan
- **Unit (Vitest):** every function in §5. Target: all rules covered, under 2 s run.
- **E2E (Playwright, `e2e/demo.spec.ts`):** runs the exact click path in `04` §2 at 390x844; asserts each screen's key text; fails on any console error; saves a screenshot per step to `artifacts/screens/NN-name.png`.
- **Projector check:** same spec at 1440x900, screenshots only.
- **Recording (`e2e/record.spec.ts`):** Playwright `video: 'on'` at 390x844 with deliberate `waitForTimeout(900)` between clicks so the video is watchable; output `artifacts/demo.webm`.
- **Offline check:** after first load, `context.setOffline(true)` and run the path again.

## 11. Performance and accessibility (enough for a demo)
- All buttons at least 44x44 px; visible focus ring in brick red.
- Text contrast: near-black on cream and cream on red both pass WCAG AA at our sizes.
- Images in `public/img` under 150 KB each, WebP.
- First load under 1.5 s on the deployed URL.
