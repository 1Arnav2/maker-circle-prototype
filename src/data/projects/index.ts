import type { PackId, ProjectPack } from "@/lib/types";
import { MAP_PACK } from "./map";
import { STOOL_PACK } from "./stool";

export const DEFAULT_PACK: PackId = "map";

export const PACKS: Record<PackId, ProjectPack> = { map: MAP_PACK, stool: STOOL_PACK };

export function getPack(id: PackId | undefined): ProjectPack {
  return PACKS[id ?? DEFAULT_PACK] ?? PACKS[DEFAULT_PACK];
}
