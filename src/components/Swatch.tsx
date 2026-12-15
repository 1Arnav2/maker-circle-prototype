"use client";

import { useId } from "react";
import type { Yarn } from "@/lib/types";
import { YarnPatterns, yarnFill } from "./art/yarn";

/** A small knitted square of one yarn. */
export function Swatch({ yarn, size = 18 }: { yarn: Yarn; size?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, "");
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden className="shrink-0">
      <defs><YarnPatterns uid={uid} yarns={[yarn]} /></defs>
      <rect x="0.75" y="0.75" width="14.5" height="14.5" rx="3" fill={yarnFill(uid, yarn)} stroke="var(--ink)" strokeWidth="1.5" />
    </svg>
  );
}
