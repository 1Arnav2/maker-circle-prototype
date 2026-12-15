"use client";

import { ConceptArt } from "./art/ConceptArt";
import { mapBlocks } from "@/lib/mapGeometry";
import { blockCount } from "@/lib/visualize";
import type { Concept, ProjectPack } from "@/lib/types";

/** The mini map at the top of the board: it fills block by block as parts finish. */
export function MiniProgress({ pack, concept, tweaks, done, total }: { pack: ProjectPack; concept?: Concept; tweaks: Record<string, string>; done: number; total: number }) {
  const label = `${done} of ${total} parts of the ${pack.noun} done`;
  if (pack.art === "map" && concept) {
    const n = mapBlocks(blockCount(tweaks, pack)).length;
    const filled = done >= total ? n : Math.round((done / total) * n);
    return (
      <div className="flex items-center gap-3" data-testid="mini-map" data-filled={filled} data-total={n}>
        <ConceptArt pack={pack} concept={concept} tweaks={tweaks} filled={filled} className="size-[128px] shrink-0" label={`Mini map: ${label}`} />
        <p className="text-[13px] leading-[1.4]"><span className="font-label text-[20px]">{filled}/{n}</span><br />blocks knit and working</p>
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1.5" data-testid="mini-map" data-filled={done} data-total={total} aria-label={label} role="img">
      <div className="flex gap-1">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-4 flex-1 rounded-[4px] border-[1.5px] ${i < done ? "border-ink bg-ink" : "border-line bg-surface"}`} />
        ))}
      </div>
      <p className="text-[13px]">{done}/{total} done</p>
    </div>
  );
}
