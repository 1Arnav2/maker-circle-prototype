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
  { stage: "start", label: "IDEA", href: "/" },
  { stage: "scope", label: "SEE IT", href: "/visualize" },
  { stage: "build", label: "BUILD", href: "/build" },
  { stage: "circle", label: "CIRCLE", href: "/circle" },
  { stage: "finish", label: "UNVEIL", href: "/finish" },
];

/** Old links keep working: /scope is now /visualize. */
export function canonicalPath(pathname: string): string {
  return pathname === "/scope" ? "/visualize" : pathname;
}

export type SegmentState = "current" | "done" | "future";

/** Current segment is the open screen; reached segments are done and tappable. Skipped stages stay future. */
export function stepperState(pathname: string, furthest: Stage, skipped: Stage[] = []): SegmentState[] {
  const path = canonicalPath(pathname);
  return STEPPER.map((s) => {
    if (s.href === path) return "current";
    if (skipped.includes(s.stage)) return "future";
    if (s.stage === "start") return "done";
    return stageIndex(s.stage) <= stageIndex(furthest) ? "done" : "future";
  });
}

/** Stages passed over: the circle when the maker finished without going to it. */
export function skippedStages(project: Project): Stage[] {
  return project.circleJoined ? [] : ["circle"];
}

/** Every step is done, so the build can be finished from the Build screen. */
export function allStepsDone(project: Project): boolean {
  return project.steps.length > 0 && project.steps.every((s) => s.status === "done");
}

/** Where to send a screen opened without the data it needs, or null if it can show. */
export function guardRedirect(pathname: string, project: Project): string | null {
  const reached = (s: Stage) => stageIndex(project.stage) >= stageIndex(s);
  switch (canonicalPath(pathname)) {
    case "/visualize":
      return reached("scope") && project.idea.trim() ? null : "/";
    case "/build":
      if (!reached("scope")) return "/";
      return reached("build") && project.conceptId && project.steps.length > 0 ? null : "/visualize";
    case "/circle":
      if (!reached("build")) return guardRedirect("/build", project) ?? "/build";
      return reached("circle") && project.circleJoined ? null : "/build";
    case "/finish":
      // Unveil is reached from the circle (every part done) or straight from Build (every step done).
      if (reached("finish") && project.finishedAt) return null;
      if (project.circleJoined) return guardRedirect("/circle", project) ?? "/circle";
      return guardRedirect("/build", project) ?? "/build";
    default:
      return null;
  }
}
