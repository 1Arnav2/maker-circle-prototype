import { CACHED_SCOPE } from "@/data/seed";
import { parseScope } from "@/lib/schema";
import { THINKING_MS } from "@/lib/scope";
import type { ScopeResult, Skill } from "@/lib/types";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** DEMO_MODE is inlined at build time; it defaults to "true" (see next.config.ts). */
const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";

async function live(input: { idea: string; skill?: Skill; partsPhoto?: string }): Promise<ScopeResult> {
  try {
    const res = await fetch("/api/scope", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...input, skill: input.skill ?? "some" }),
      signal: AbortSignal.timeout(12_000),
    });
    return parseScope(await res.json()) ?? CACHED_SCOPE;
  } catch {
    return CACHED_SCOPE;
  }
}

/**
 * The Scope result, shown after at least the 1.2 s thinking state.
 * DEMO_MODE (the default, and the stage demo) uses the cached seed and makes no network call.
 * Otherwise it asks /api/scope and falls back to the cache silently on any error or after 12 s.
 */
export async function getScope(input: { idea: string; skill?: Skill; partsPhoto?: string }): Promise<ScopeResult> {
  if (DEMO_MODE || (typeof navigator !== "undefined" && !navigator.onLine)) {
    await wait(THINKING_MS);
    return CACHED_SCOPE;
  }
  const [result] = await Promise.all([live(input), wait(THINKING_MS)]);
  return result;
}
