/* Step 2 checkpoint: one petal on a servo, light off. */
const S = { stroke: "var(--red)", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;

export function CheckpointArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Checkpoint photo: one petal on a servo, light off">
      <rect x="0" y="0" width="160" height="100" fill="var(--bg)" />
      <path d="M10 88h140" {...S} />
      {/* servo on the bench */}
      <rect x="34" y="58" width="44" height="30" rx="3" {...S} />
      <path d="M28 66h6M78 66h6" {...S} />
      <circle cx="48" cy="58" r="6" {...S} />
      {/* petal taped to the horn */}
      <path d="M48 58c-4-20 6-40 26-46 4 20-8 40-26 46z" {...S} />
      <path d="M44 56l8-4" {...S} />
      {/* light, off */}
      <path d="M114 88V60" {...S} />
      <path d="M104 60h20M108 60c-6-6-6-18 6-22 12 4 12 16 6 22" {...S} />
      <path d="M110 50h8" {...S} strokeDasharray="2 3" />
      {/* wire */}
      <path d="M78 80c10 0 14-8 26-8" {...S} />
    </svg>
  );
}
