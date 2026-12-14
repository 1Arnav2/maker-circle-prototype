import type { Checkpoint, HelpLevel, NudgyPrompt, StepSeed } from "./types";

/** Nudgy stays quiet unless the step is hard to undo. */
export function onStartStep(step: StepSeed): NudgyPrompt | null {
  return step.risky ? { kind: "risky_check", stepId: step.id } : null;
}

export function onMarkStuck(step: StepSeed): NudgyPrompt {
  return { kind: "handoff", stepId: step.id };
}

export function onAskNudgy(step: StepSeed): NudgyPrompt {
  return { kind: "show_help", stepId: step.id };
}

export function helpText(step: StepSeed, level: HelpLevel): string {
  return step.help[level];
}

/** Most recent checkpoint marked as working, or null. */
export function lastWorking(checkpoints: Checkpoint[]): Checkpoint | null {
  let best: Checkpoint | null = null;
  for (const c of checkpoints) {
    if (!c.works) continue;
    if (!best || c.at > best.at) best = c;
  }
  return best;
}

/** Shown in the last-worked sheet before any checkpoint is saved. */
export const LAST_WORKED_EMPTY = "Nothing saved yet. Finish a step, then tap Save checkpoint.";

export const NUDGY_COPY = {
  risky: "This one's hard to undo. Want a quick check first?",
  handoff: "This might need a second pair of eyes. Bring it to Thursday's circle?",
} as const;
