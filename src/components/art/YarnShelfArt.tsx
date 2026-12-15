import type { Yarn } from "@/lib/types";
import { tokenVar, stitchToken } from "./yarn";

/** Maya's yarn shelf: six balls of yarn on two shelves, needles leaning on the side. */
export function YarnShelfArt({ shelf, className, label = "Maya's yarn shelf" }: { shelf: Yarn[]; className?: string; label?: string }) {
  const S = { stroke: "var(--ink)", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  return (
    <svg viewBox="0 0 216 144" role="img" aria-label={label} className={className}>
      <rect x="1" y="1" width="214" height="142" rx="10" fill="var(--bg)" />
      <path d="M14 70h160M14 128h160" {...S} />
      {shelf.slice(0, 6).map((y, i) => {
        const cx = 36 + (i % 3) * 50;
        const cy = i < 3 ? 50 : 108;
        const st = tokenVar(stitchToken(y.token));
        return (
          <g key={y.id}>
            <circle cx={cx} cy={cy} r={18} fill={tokenVar(y.token)} {...S} />
            <path d={`M${cx - 13} ${cy - 6}c8 4 18 4 26 0M${cx - 15} ${cy + 3}c9 5 21 5 30 0M${cx - 8} ${cy - 15}c-3 10 -3 20 2 29`} fill="none" stroke={st} strokeWidth={1.5} strokeLinecap="round" />
          </g>
        );
      })}
      <path d="M186 20l14 104M204 22l-12 102" {...S} />
      <circle cx="186" cy="19" r="3" fill="var(--red)" stroke="var(--ink)" strokeWidth={1.5} />
      <circle cx="204" cy="21" r="3" fill="var(--red)" stroke="var(--ink)" strokeWidth={1.5} />
    </svg>
  );
}
