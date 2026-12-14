import type { Helper, Project } from "./types";

export interface RecapLine {
  label: string;
  value: string;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function recapLines(project: Project, helpers: Helper[]): RecapLine[] {
  const option = project.scope?.options.find((o) => o.id === project.optionId);
  const helper = helpers.find((h) => h.id === project.helpedBy);
  const n = project.checkpoints.length;
  return [
    { label: "Scoped", value: option?.name ?? "Not scoped" },
    { label: "Checkpoints", value: `${n} saved` },
    { label: "Helped by", value: helper ? `${helper.name} at Thursday's circle` : "On my own" },
    { label: "Finished", value: project.finishedAt ? formatDate(project.finishedAt) : "Not yet" },
  ];
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).toLowerCase();
}
