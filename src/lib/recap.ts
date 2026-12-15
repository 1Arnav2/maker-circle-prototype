import { makersOf, MAYA } from "./board";
import type { CircleNight, Project, ProjectPack } from "./types";

export interface RecapLine {
  label: string;
  value: string;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toLowerCase();
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Helpers who finished at least one part, not counting Maya. */
function helpersDone(circle: CircleNight): string[] {
  return makersOf(circle).filter((m) => m.id !== MAYA && m.labels.length > 0).map((m) => m.id);
}

/** Recap timeline built from the record (CHANGE 02 §2.5). */
export function recapLines(project: Project, circle: CircleNight): RecapLine[] {
  const concepts = project.scope?.concepts ?? [];
  const concept = concepts.find((c) => c.id === project.conceptId);
  const n = project.checkpoints.length;
  const intro = project.intro?.state === "accepted" ? circle.helpers.find((h) => h.id === project.intro?.helperId) : undefined;
  const helpers = helpersDone(circle);
  const lines: RecapLine[] = [
    {
      label: "Idea",
      value: concepts.length > 1 ? `seen in ${concepts.length} versions, picked ${concept?.name ?? "one"}` : concept?.name ?? "seen",
    },
    { label: "Nudgy", value: `saved ${plural(n, "checkpoint")}` },
  ];
  if (intro) lines.push({ label: "Introduced to", value: intro.name });
  lines.push({
    label: "Circle",
    value: project.circleJoined && helpers.length > 0 ? `${helpers.length + 1} makers at Thursday's Circle` : "made it on my own",
  });
  lines.push({ label: "Unveiled", value: project.finishedAt ? formatDate(project.finishedAt) : "Not yet" });
  return lines;
}

export interface PayLine {
  name: string;
  part: string;
}

/** The pay card: only for a commission the maker took, and only if they chose Get paid. Demo only. */
export function payLines(project: Project, circle: CircleNight, pack: ProjectPack): PayLine[] | null {
  if (!pack.request || !project.requestTaken || project.getPaid !== true) return null;
  if (!project.circleJoined) return [{ name: "Maya", part: `the whole ${pack.noun}` }];
  const lines: PayLine[] = [];
  for (const m of makersOf(circle)) {
    if (m.id === MAYA) {
      const mine = circle.parts.filter((p) => p.ownerId === MAYA && p.status === "done").map((p) => p.payLabel);
      lines.push({ name: "Maya", part: mine.join(", ") || "the whole build" });
      continue;
    }
    const h = circle.helpers.find((x) => x.id === m.id);
    if (h && m.labels.length) lines.push({ name: h.name, part: m.labels.join(", ") });
  }
  return lines;
}
