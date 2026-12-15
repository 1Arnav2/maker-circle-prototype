import { DEFAULT_PACK, getPack } from "./projects";
import type { CircleNight, PackId, Project, ScopeResult } from "@/lib/types";

/** The default project's cached Scope result (DEMO_MODE and the live fallback). */
export const CACHED_SCOPE: ScopeResult = getPack(DEFAULT_PACK).scope;

export function cachedScope(packId: PackId | undefined): ScopeResult {
  return getPack(packId).scope;
}

export function initialProject(packId: PackId = DEFAULT_PACK): Project {
  return {
    packId,
    idea: "",
    requestTaken: false,
    tweaks: {},
    steps: [],
    checkpoints: [],
    helpLevel: "hint",
    sharedPartIds: [],
    circleJoined: false,
    stage: "start",
    volunteered: false,
  };
}

export function initialCircle(packId: PackId = DEFAULT_PACK): CircleNight {
  return getPack(packId).circle();
}
