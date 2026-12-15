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
  partId: z.string().optional(),
});

export const ScopeOptionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  time: z.string().min(1),
  summary: z.string().min(1),
  steps: z.array(StepSeedSchema).min(4).max(6),
});

export const ConceptSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  style: z.string().min(1),
  summary: z.string().min(1),
  palette: z.array(z.string().min(1)).length(3),
  optionId: z.string().min(1),
});

export const ScopeResultSchema = z
  .object({
    verdict: z.enum(["buildable", "buildable_with_changes", "heavy_lift", "not_yet"]),
    reason: z.string().min(1),
    options: z.array(ScopeOptionSchema).min(1).max(3),
    partsHave: z.array(z.string()),
    partsNeed: z.array(z.string()),
    riskySteps: z.array(z.string()),
    firstStep: z.string().min(1),
    concepts: z.array(ConceptSchema).min(2).max(3).optional(),
    missingPiece: z.object({ title: z.string().min(1), text: z.string().min(1) }).optional(),
  })
  .refine((s) => !s.concepts || s.concepts.every((c) => s.options.some((o) => o.id === c.optionId)), {
    message: "every concept must use one of the options",
  });

/** Parse unknown input into a ScopeResult, or null if it does not match. */
export function parseScope(input: unknown): ScopeResult | null {
  const r = ScopeResultSchema.safeParse(input);
  return r.success ? (r.data as ScopeResult) : null;
}
