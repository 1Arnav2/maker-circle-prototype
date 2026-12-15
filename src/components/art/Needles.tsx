/** Two knitting needles working a little swatch, for the thinking state. */
export function Needles({ className }: { className?: string }) {
  const S = { stroke: "var(--ink)", strokeWidth: 2.5, strokeLinecap: "round" } as const;
  return (
    <svg viewBox="0 0 96 72" aria-hidden className={className}>
      <path d="M30 42h36v20H30z" fill="var(--red)" stroke="var(--ink)" strokeWidth={2} strokeLinejoin="round" />
      <path d="M34 48l4 6 4-6M44 48l4 6 4-6M54 48l4 6 4-6" fill="none" stroke="var(--bg)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <g className="mc-needle-l"><path d="M20 10l34 34" {...S} /><circle cx="19" cy="9" r="3.5" fill="var(--red)" stroke="var(--ink)" strokeWidth={1.5} /></g>
      <g className="mc-needle-r"><path d="M76 10L42 44" {...S} /><circle cx="77" cy="9" r="3.5" fill="var(--red)" stroke="var(--ink)" strokeWidth={1.5} /></g>
    </svg>
  );
}
