"use client";

import { motion } from "motion/react";
import { ConceptArt } from "./art/ConceptArt";
import { Swatch } from "./Swatch";
import { paletteFor } from "@/lib/visualize";
import type { Concept, ProjectPack } from "@/lib/types";

/** One visual version: a small drawing, its name and three yarn swatches from the shelf. */
export function ConceptCard({ pack, concept, tweaks, selected, index, onSelect }: {
  pack: ProjectPack; concept: Concept; tweaks: Record<string, string>; selected: boolean; index: number; onSelect: () => void;
}) {
  const palette = paletteFor(pack, concept, selected ? tweaks : {});
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={selected}
      data-testid={`concept-${concept.id}`}
      onClick={onSelect}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: index * 0.08, duration: 0.2, ease: "easeOut" }}
      className={`flex min-w-0 flex-col items-stretch gap-1.5 rounded-[14px] bg-surface p-1.5 pb-2 text-left ${selected ? "border-[2px] border-red" : "border border-line"}`}
    >
      <ConceptArt pack={pack} concept={concept} tweaks={selected ? tweaks : {}} className="aspect-square w-full" />
      <span className={`font-label px-0.5 text-[11px] leading-tight ${selected ? "text-red" : ""}`}>{concept.name}</span>
      <span className="flex gap-1 px-0.5" aria-label={`Yarn: ${palette.map((y) => y.name).join(", ")}`}>
        {palette.map((y, i) => <Swatch key={`${y.id}-${i}`} yarn={y} size={16} />)}
      </span>
    </motion.button>
  );
}
