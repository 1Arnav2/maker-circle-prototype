import type { Project, Stage } from "./types";

const ORDER: Stage[] = ["start", "scope", "build", "circle", "finish"];

export function stageIndex(s: Stage): number {
  return ORDER.indexOf(s);
}

/** Furthest stage reached. Going back never lowers it. */
export function advanceStage(current: Stage, to: Stage): Stage {
  return stageIndex(to) > stageIndex(current) ? to : current;
}

export const STEPPER: { stage: Stage; label: string; href: string }[] = [
  { stage: "scope", label: "SCOPE", href: "/scope" },
  { stage: "build", label: "BUILD", href: "/build" },
  { stage: "circle", label: "CIRCLE", href: "/circle" },
  { stage: "finish", label: "FINISH", href: "/finish" },
];

export type SegmentState = "current" | "done" | "future";

/** Current segment is the open screen; reached segments are done and tappable. Skipped stages stay future. */
export function stepperState(pathname: string, furthest: Stage, skipped: Stage[] = []): SegmentState[] {
  return STEPPER.map((s) => {
    if (s.href === pathname) return "current";
    if (skipped.includes(s.stage)) return "future";
    return stageIndex(s.stage) <= stageIndex(furthest) ? "done" : "future";
  });
}

/** Stages passed over: the circle when the maker finished without bringing a step to it. */
export function skippedStages(project: Project): Stage[] {
  return project.circlePostId ? [] : ["circle"];
}

/** Every step is done, so the build can be finished from the Build screen. */
export function allStepsDone(project: Project): boolean {
  return project.steps.length > 0 && project.steps.every((s) => s.status === "done");
}

/** Where to send a screen opened without the data it needs, or null if it can show. */
export function guardRedirect(pathname: string, project: Project): string | null {
  const reached = (s: Stage) => stageIndex(project.stage) >= stageIndex(s);
  switch (pathname) {
    case "/scope":
      return reached("scope") && project.idea.trim() ? null : "/";
    case "/build":
      if (!reached("scope")) return "/";
      return reached("build") && project.optionId && project.steps.length > 0 ? null : "/scope";
    case "/circle":
      if (!reached("build")) return guardRedirect("/build", project) ?? "/build";
      return reached("circle") && project.circlePostId ? null : "/build";
    case "/finish":
      // Finish is reached from the circle (after help) or straight from Build (every step done).
      if (reached("finish") && project.finishedAt) return null;
      if (project.circlePostId) return guardRedirect("/circle", project) ?? "/circle";
      return guardRedirect("/build", project) ?? "/build";
    default:
      return null;
  }
}
