"use client";

import { useId } from "react";
import { BOROUGHS, blockYarn, mapBlocks, polygonPath, type BoroughId } from "@/lib/mapGeometry";
import type { Story, Yarn } from "@/lib/types";
import { YarnPatterns, yarnFill } from "./yarn";

interface Props {
  palette: Yarn[];
  style: string;
  blocks: number;
  /** drawing scale from the size tweak */
  scale?: number;
  /** how many blocks are knit so far (borough by borough); all when unset */
  filled?: number;
  /** only these boroughs are knit (checkpoint photos) */
  boroughs?: BoroughId[];
  /** small landmark tiles for the stories */
  landmarks?: Story[];
  /** a pulsing red ring at this story's block */
  pulse?: { x: number; y: number };
  label: string;
  className?: string;
}

const GLYPH: Record<string, string> = {
  // awning stripes over a door
  bodega: "M-5 -3h10M-5 -3l1 3M-1.7 -3v3M1.7 -3v3M5 -3l-1 3M-3 0v4h6v-4",
  // a washing machine
  laundromat: "M-4.5 -4.5h9v9h-9zM-2.5 -2.7h1M0 1a2 2 0 1 0 0.01 0",
  // an open book
  library: "M0 -2.5c-2-1.5-4-1.5-5-1v7c1-.5 3-.5 5 1c2-1.5 4-1.5 5-1v-7c-1-.5-3-.5-5 1zM0 -2.5v7",
  // a park bench
  bench: "M-5 -1.5h10M-5 1h10M-4 1v3.5M4 1v3.5",
};

/** A stylized NYC in knitted blocks, drawn in token colors only. */
export function KnittedMap({ palette, style, blocks, scale = 1, filled, boroughs, landmarks = [], pulse, label, className }: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, "");
  const all = mapBlocks(blocks);
  const yarns = palette.filter((y, i, a) => a.findIndex((z) => z.id === y.id) === i);
  const t = (1 - scale) * 150;
  return (
    <svg viewBox="0 0 300 300" role="img" aria-label={label} className={className}>
      <defs>
        <YarnPatterns uid={uid} yarns={yarns} />
        {BOROUGHS.map((b) => (
          <clipPath key={b.id} id={`${uid}-clip-${b.id}`}>
            <path d={polygonPath(b.points)} />
          </clipPath>
        ))}
      </defs>
      <g transform={`translate(${t} ${t}) scale(${scale})`}>
        {BOROUGHS.map((b) => (
          <g key={b.id} clipPath={`url(#${uid}-clip-${b.id})`}>
            {all.filter((x) => x.borough === b.id).map((x) => {
              const knit = (filled === undefined || x.index < filled) && (!boroughs || boroughs.includes(x.borough));
              return (
                <rect
                  key={x.index}
                  data-knit={knit}
                  x={x.x} y={x.y} width={x.size} height={x.size}
                  fill={knit ? yarnFill(uid, palette[blockYarn(x, style)]) : "var(--surface)"}
                  stroke={knit ? "var(--surface)" : "var(--line)"}
                  strokeWidth={knit ? 1.5 : 1}
                  strokeDasharray={knit ? undefined : "3 3"}
                />
              );
            })}
          </g>
        ))}
        {BOROUGHS.map((b) => (
          <path key={b.id} d={polygonPath(b.points)} fill="none" stroke="var(--ink)" strokeWidth={2} strokeLinejoin="round" />
        ))}
        {landmarks.map((s) => (
          <g key={s.id} transform={`translate(${s.x * 3} ${s.y * 3})`}>
            <rect x={-9} y={-9} width={18} height={18} rx={4} fill="var(--bg)" stroke="var(--ink)" strokeWidth={1.5} />
            <path d={GLYPH[s.id] ?? "M-3 0h6"} fill="none" stroke="var(--ink)" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
        {pulse && (
          <g transform={`translate(${pulse.x * 3} ${pulse.y * 3})`} data-testid="map-pulse">
            <circle r={14} fill="none" stroke="var(--red)" strokeWidth={3} />
            <circle r={14} fill="none" stroke="var(--red)" strokeWidth={2} className="mc-ring" />
          </g>
        )}
      </g>
    </svg>
  );
}
