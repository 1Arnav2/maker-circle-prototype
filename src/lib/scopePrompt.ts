import type { Skill } from "./types";

/** System prompt for the Idea Visualizer (TRD §7). */
export const SCOPE_SYSTEM = `You are the Idea Visualizer for amateur makers. Your job is feasibility and scope, not inspiration.
Given a maker's idea, their parts, and their skill level, return JSON that matches the schema exactly.
Rules:
- verdict: one of buildable, buildable_with_changes, heavy_lift, not_yet. Be honest.
- reason: one sentence, plain words.
- options: one to three build options with short ids. Each concept below points at one of them.
- concepts: exactly three visual versions of the same idea, each with an id, an ALL CAPS name, a style tag, one summary line, and a palette of three material ids from the maker's shelf (main, second, accent), plus the optionId it uses.
- missingPiece: the one part the maker cannot do alone with their skill, as a title starting "MISSING PIECE:" and one plain sentence.
- Each option has 4 to 6 steps. Mark risky=true only for steps that are hard to undo: cutting, drilling, soldering, gluing, wiring power, flashing firmware.
- tags: for each step, 1 to 3 lowercase skills a helper would need (e.g. electronics, woodworking, finishing, 3d printing, sewing, code).
- help: for each step give three texts. hint: one short nudge, no answer. explain: why it works, 2 sentences. show: the direct answer, 2 to 3 sentences.
- partsHave: only parts the maker listed or showed. partsNeed: the fewest extra parts needed.
- firstStep: the smallest action that proves the idea works.
- Never suggest buying something they already have. Never add ideas they did not ask for.
- No em dashes.`;

const SKILL_TEXT: Record<Skill, string> = { new: "new", some: "some experience", experienced: "experienced" };

export function scopePrompt(idea: string, skill: Skill, hasPhoto: boolean, shelf: string[] = []): string {
  const base = `Idea: ${idea}\nSkill level: ${SKILL_TEXT[skill]}\nParts photo: ${hasPhoto ? "attached" : "none"}`;
  return shelf.length ? `${base}\nShelf: ${shelf.join(", ")}` : base;
}

/** Live calls only when DEMO_MODE is not "true" and a key for the provider exists. */
export function isLiveScope(env: Record<string, string | undefined>): boolean {
  if (env.DEMO_MODE !== "false") return false;
  const provider = env.LLM_PROVIDER ?? "anthropic";
  return provider === "google" ? Boolean(env.GOOGLE_GENERATIVE_AI_API_KEY) : Boolean(env.ANTHROPIC_API_KEY);
}

/** Replace em dashes the model might still produce (PRD G6). */
export function stripEmDashes<T>(value: T): T {
  return JSON.parse(JSON.stringify(value).replaceAll(String.fromCharCode(0x2014), ", ")) as T;
}
