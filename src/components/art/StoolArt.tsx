"use client";

import { useId } from "react";
import type { Yarn } from "@/lib/types";
import { YarnPatterns, yarnFill } from "./yarn";

/** A small wooden stool in token colors: straight or splayed legs, seat edge in the accent. */
export function StoolArt({ palette, angled, scale = 1, label, className }: { palette: Yarn[]; angled: boolean; scale?: number; label: string; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, "");
  const yarns = palette.filter((y, i, a) => a.findIndex((z) => z.id === y.id) === i);
  const legTop = 132;
  const legBottom = 132 + 130 * scale;
  const splay = angled ? 26 : 0;
  const S = { stroke: "var(--ink)", strokeWidth: 2, strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 300 300" role="img" aria-label={label} className={className}>
      <defs><YarnPatterns uid={uid} yarns={yarns} size={10} /></defs>
      <path d={`M96 ${legTop}L${84 - splay} ${legBottom}h18L118 ${legTop}z`} fill={yarnFill(uid, palette[1])} {...S} />
      <path d={`M204 ${legTop}L${216 + splay} ${legBottom}h-18L182 ${legTop}z`} fill={yarnFill(uid, palette[1])} {...S} />
      <path d={`M126 ${legTop}L${124 - splay / 2} ${legBottom - 12}h14L144 ${legTop}z`} fill={yarnFill(uid, palette[1])} {...S} />
      <path d={`M174 ${legTop}L${176 + splay / 2} ${legBottom - 12}h-14L156 ${legTop}z`} fill={yarnFill(uid, palette[1])} {...S} />
      <path d={`M100 ${legTop + 60 * scale}h100`} stroke="var(--ink)" strokeWidth={2} />
      {angled ? (
        <ellipse cx={150} cy={116} rx={82} ry={22} fill={yarnFill(uid, palette[0])} {...S} />
      ) : (
        <rect x={72} y={100} width={156} height={30} rx={4} fill={yarnFill(uid, palette[0])} {...S} />
      )}
      <path d={angled ? "M70 122c20 16 140 16 160 0" : "M72 124h156"} fill="none" stroke={`var(--${palette[2].token})`} strokeWidth={6} strokeLinecap="round" />
    </svg>
  );
}
