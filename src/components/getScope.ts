import { cachedScope } from "@/data/seed";
import { parseScope } from "@/lib/schema";
import { THINKING_MS } from "@/lib/scope";
import type { PackId, ScopeResult, Skill } from "@/lib/types";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** DEMO_MODE is inlined at build time; it defaults to "true" (see next.config.ts). */
const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

interface Input { packId: PackId; idea: string; skill?: Skill; partsPhoto?: string }

async function live(input: Input): Promise<ScopeResult> {
  const fallback = cachedScope(input.packId);
  try {
    const res = await fetch("/api/scope", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ idea: input.idea, partsPhoto: input.partsPhoto, skill: input.skill ?? "some" }),
      signal: AbortSignal.timeout(12_000),
    });
    const scope = parseScope(await res.json());
    // The visualizer needs concepts to draw; an answer without them falls back silently.
    return scope?.concepts?.length ? scope : fallback;
  } catch {
    return fallback;
  }
}

/**
 * The Scope result, shown after at least the 1.2 s thinking state.
 * DEMO_MODE (the default, and the stage demo) uses the cached result and makes no network call.
 * Otherwise it asks /api/scope and falls back to the cache silently on any error or after 12 s.
 */
export async function getScope(input: Input): Promise<ScopeResult> {
  if (DEMO_MODE || input.packId !== "map" || (typeof navigator !== "undefined" && !navigator.onLine)) {
    await wait(THINKING_MS);
    return cachedScope(input.packId);
  }
  const [result] = await Promise.all([live(input), wait(THINKING_MS)]);
  return result;
}
