import { z } from "zod";
import type { ScopeResult } from "./types";

const HelpSchema = z.object({
  hint: z.string().min(1),
  explain: z.string().min(1),
  show: z.string().min(1),
});

export const StepSeedSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  risky: z.boolean(),
  help: HelpSchema,
  tags: z.array(z.string()).min(1).max(3),
  stuckQuestion: z.string().optional(),
  tried: z.string().optional(),
});

export const ScopeOptionSchema = z.object({
  id: z.enum(["mini", "full"]),
  name: z.string().min(1),
  time: z.string().min(1),
  summary: z.string().min(1),
  steps: z.array(StepSeedSchema).min(4).max(6),
});

export const ScopeResultSchema = z.object({
  verdict: z.enum(["buildable", "buildable_with_changes", "heavy_lift", "not_yet"]),
  reason: z.string().min(1),
  options: z.tuple([ScopeOptionSchema, ScopeOptionSchema]),
  partsHave: z.array(z.string()),
  partsNeed: z.array(z.string()),
  riskySteps: z.array(z.string()),
  firstStep: z.string().min(1),
});

/** Parse unknown input into a ScopeResult, or null if it does not match. */
export function parseScope(input: unknown): ScopeResult | null {
  const r = ScopeResultSchema.safeParse(input);
  return r.success ? (r.data as ScopeResult) : null;
}
