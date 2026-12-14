/* Step 3 checkpoint: the dry-fit stool, legs clamped to the seat, standing level. */
const S = { stroke: "var(--red)", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;

export function CheckpointArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Checkpoint photo: dry-fit stool with clamped legs, standing level">
      <rect x="0" y="0" width="160" height="100" fill="var(--bg)" />
      <path d="M12 90h136" {...S} />
      {/* seat, a square seen slightly from above */}
      <path d="M44 34l36-10 36 10-36 10z" {...S} />
      <path d="M44 34v6l36 10 36-10v-6M80 44v6" {...S} />
      {/* four straight legs */}
      <path d="M50 41v48M58 43v47M102 43v47M110 41v48" {...S} />
      <path d="M74 48v34M86 48v34" {...S} />
      {/* clamps on two legs */}
      <path d="M44 46h10v8H44zM40 50h4" {...S} />
      <path d="M106 46h10v8h-10zM116 50h4" {...S} />
      {/* level check, short spark lines */}
      <path d="M80 14v-6M68 17l-4-5M92 17l4-5" {...S} />
      <path d="M30 84l-6-2M130 84l6-2" {...S} />
    </svg>
  );
}
