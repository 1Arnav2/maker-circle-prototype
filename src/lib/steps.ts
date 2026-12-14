import type { OptionId, ScopeResult, Step, StepStatus } from "./types";

const ALLOWED: Record<StepStatus, StepStatus[]> = {
  todo: ["doing"],
  doing: ["done", "stuck"],
  stuck: ["doing", "done"],
  done: [],
};

export function stepsForOption(scope: ScopeResult, optionId: OptionId): Step[] {
  const option = scope.options.find((o) => o.id === optionId);
  if (!option) throw new Error(`Unknown option ${optionId}`);
  return option.steps.map((s) => ({ ...s, tags: [...s.tags], help: { ...s.help }, status: "todo" }));
}

/** Keep existing steps if they belong to this option; otherwise regenerate. */
export function ensureSteps(scope: ScopeResult, optionId: OptionId, existing: Step[]): Step[] {
  const option = scope.options.find((o) => o.id === optionId);
  if (!option) throw new Error(`Unknown option ${optionId}`);
  const same =
    existing.length === option.steps.length && existing.every((s, i) => s.id === option.steps[i].id);
  return same ? existing : stepsForOption(scope, optionId);
}

export function canMove(from: StepStatus, to: StepStatus): boolean {
  return ALLOWED[from].includes(to);
}

export function setStatus(steps: Step[], id: string, status: StepStatus, now: string): Step[] {
  const target = steps.find((s) => s.id === id);
  if (!target) throw new Error(`Unknown step ${id}`);
  if (!canMove(target.status, status)) throw new Error(`Cannot move ${target.status} to ${status}`);
  return steps.map((s) => {
    if (s.id !== id) return s;
    const next: Step = { ...s, status };
    if (status === "doing" && !s.startedAt) next.startedAt = now;
    if (status === "done") next.doneAt = now;
    return next;
  });
}

/** True when starting to build replaced steps the maker already had (a different version was picked). */
export function stepsReplaced(previous: Step[], next: Step[]): boolean {
  return previous.length > 0 && previous !== next;
}

/** The first step that is not done, or null when all are done. */
export function currentStep(steps: Step[]): Step | null {
  return steps.find((s) => s.status !== "done") ?? null;
}
