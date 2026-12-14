/* Maya's wood and tools: pine board, hand saw, drill, wood glue, screws, sandpaper. */
const S = { stroke: "var(--red)", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;

export function PartsArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Parts photo: pine board, hand saw, drill, wood glue, screws, sandpaper">
      <rect x="0" y="0" width="160" height="100" fill="var(--bg)" />
      {/* pine board with grain and a knot */}
      <rect x="10" y="10" width="92" height="18" rx="1" {...S} />
      <path d="M16 16c14-2 26 2 40 0s22-2 40 1M16 22c12 2 22-1 34 1" {...S} />
      <ellipse cx="74" cy="22" rx="4" ry="2.4" {...S} />
      {/* hand saw */}
      <path d="M14 44h52l-6 14H14z" {...S} />
      <path d="M16 58l2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3 2-3" {...S} />
      <path d="M66 42h12c4 0 6 3 6 7s-2 9-6 9H66z" {...S} />
      <rect x="70" y="47" width="8" height="6" rx="2" {...S} />
      {/* drill */}
      <path d="M110 40h30a6 6 0 0 1 0 12h-30z" {...S} />
      <path d="M110 43h-7v6h7M103 46h-10" {...S} />
      <path d="M126 52l-4 20h10l2-20" {...S} />
      <rect x="120" y="72" width="16" height="6" rx="2" {...S} />
      {/* wood glue bottle */}
      <path d="M118 12h4v4M116 16h8v4h-8z" {...S} />
      <rect x="112" y="20" width="16" height="14" rx="3" {...S} />
      <path d="M116 27h8" {...S} />
      {/* screws */}
      {[24, 36, 48].map((x) => (
        <g key={x}>
          <path d={`M${x - 4} 74h8`} {...S} />
          <path d={`M${x} 74v14M${x - 2} 78l4 2M${x - 2} 82l4 2`} {...S} />
        </g>
      ))}
      {/* sandpaper */}
      <path d="M66 70l26-4 4 22-26 4z" {...S} />
      {[[74, 76], [82, 74], [78, 82], [86, 80], [80, 88]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.9" fill="var(--red)" />)}
    </svg>
  );
}
