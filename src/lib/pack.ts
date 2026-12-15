import type { PackId } from "./types";

const IDS: PackId[] = ["map", "stool"];

/** `?project=stool` picks a project pack; anything else is ignored. */
export function packFromSearch(search: string): PackId | null {
  const v = new URLSearchParams(search).get("project");
  return IDS.includes(v as PackId) ? (v as PackId) : null;
}
