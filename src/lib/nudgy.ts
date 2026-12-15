import { overlap } from "./match";
import type { Checkpoint, Helper, HelpLevel, NudgyPrompt, StepSeed } from "./types";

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
  knows: "Nudgy knows enough to get you started, and knows who to call.",
} as const;

/** How long "Asking Leo..." shows before the answer. */
export const INTRO_MS = 1200;

/**
 * Skill-fit intro: when a step gets stuck, a helper whose skills match it and who just built
 * something relevant can be introduced. Only if the maker did not say "Just me", and never a full helper.
 */
export function skillFitIntro(step: StepSeed, helpers: Helper[], withOthers: boolean | undefined): Helper | null {
  if (withOthers === false) return null;
  const ranked = helpers
    .filter((h) => h.asksLeft > 0 && h.recentBuild)
    .map((h) => ({ h, n: overlap(step, h).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || a.h.name.localeCompare(b.h.name));
  return ranked[0]?.h ?? null;
}

/** "Leo, 2 km away, just built a touch sensor. Want me to introduce you?" */
export function introLine(helper: Helper): string {
  const where = helper.distance ? `, ${helper.distance}` : "";
  return `${helper.name}${where}, ${helper.recentBuild ?? "can help with this"}. Want me to introduce you?`;
}

export function introYesLine(helper: Helper): string {
  return helper.introYes ?? `${helper.name} said yes. See you Thursday.`;
}
