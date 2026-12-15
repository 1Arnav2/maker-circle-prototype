import type { Verdict } from "./types";

export const VERDICT_LABEL: Record<Verdict, string> = {
  buildable: "BUILDABLE",
  buildable_with_changes: "BUILDABLE WITH CHANGES",
  heavy_lift: "HEAVY LIFT",
  not_yet: "NOT YET",
};

/** Minimum time the thinking state shows, so the audience sees it think (PRD SC-7). */
export const THINKING_MS = 1200;

/** Shown under a disabled BUILD WITH NUDGY. */
export const PICK_REQUIRED = "Pick a version to continue.";
