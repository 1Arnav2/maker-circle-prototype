"use client";

import { motion } from "motion/react";
import { BOROUGHS, mapBlocks, polygonPath } from "@/lib/mapGeometry";

const ORDER = ["manhattan", "brooklyn", "queens", "bronx", "staten"];

/** NYC outline; red dots (Thursday Circles) light up borough by borough. */
export function CityCircles({ label, className }: { label: string; className?: string }) {
  const dots = mapBlocks(24)
    .filter((b) => (b.row + b.col) % 2 === 0)
    .sort((a, b) => ORDER.indexOf(a.borough) - ORDER.indexOf(b.borough));
  return (
    <svg viewBox="0 0 300 300" role="img" aria-label={label} className={className} data-testid="city-circles">
      {BOROUGHS.map((b) => (
        <path key={b.id} d={polygonPath(b.points)} fill="var(--surface)" stroke="var(--ink)" strokeWidth={2} strokeLinejoin="round" />
      ))}
      {dots.map((b, i) => (
        <motion.circle
          key={b.index}
          cx={b.x + b.size / 2}
          cy={b.y + b.size / 2}
          r={7}
          fill="var(--red)"
          stroke="var(--ink)"
          strokeWidth={1.5}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.15 + i * 0.09, duration: 0.25, ease: "easeOut" }}
          style={{ transformBox: "fill-box", transformOrigin: "center" }}
        />
      ))}
    </svg>
  );
}
