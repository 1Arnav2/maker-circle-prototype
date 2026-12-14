import { CACHED_SCOPE } from "@/data/seed";
import { THINKING_MS } from "@/lib/scope";
import type { ScopeResult } from "@/lib/types";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** The Scope result, shown after the thinking state (DEMO_MODE: cached seed). */
export async function getScope(): Promise<ScopeResult> {
  await wait(THINKING_MS);
  return CACHED_SCOPE;
}
