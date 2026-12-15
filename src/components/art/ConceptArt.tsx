"use client";

import { KnittedMap } from "./KnittedMap";
import { StoolArt } from "./StoolArt";
import { blockCount, paletteFor, sizeScale } from "@/lib/visualize";
import type { BoroughId } from "@/lib/mapGeometry";
import type { Concept, ProjectPack, Story } from "@/lib/types";

/** Draws a concept with the maker's tweaks: a knitted map or a stool, depending on the project. */
export function ConceptArt({ pack, concept, tweaks, filled, boroughs, landmarks, pulse, className, label }: {
  pack: ProjectPack;
  concept: Concept;
  tweaks: Record<string, string>;
  filled?: number;
  boroughs?: BoroughId[];
  landmarks?: Story[];
  pulse?: { x: number; y: number };
  className?: string;
  label?: string;
}) {
  const palette = paletteFor(pack, concept, tweaks);
  const scale = sizeScale(tweaks, pack);
  const name = label ?? `${concept.name} ${pack.noun}`;
  if (pack.art === "stool") return <StoolArt palette={palette} angled={concept.id === "angled"} scale={scale} label={name} className={className} />;
  return (
    <KnittedMap
      palette={palette}
      style={concept.style}
      blocks={blockCount(tweaks, pack)}
      scale={scale}
      filled={filled}
      boroughs={boroughs}
      landmarks={landmarks}
      pulse={pulse}
      label={name}
      className={className}
    />
  );
}
