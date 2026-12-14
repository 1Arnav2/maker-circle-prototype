/* Maya's parts: servo, LED strip, Arduino Nano, cardstock petals, jumper wires, USB cable. */
const S = { stroke: "var(--red)", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;

export function PartsArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 100" className={className} role="img" aria-label="Parts photo: servo, LED strip, board, petals, wires">
      <rect x="0" y="0" width="160" height="100" fill="var(--bg)" />
      {/* servo */}
      <rect x="12" y="14" width="34" height="22" rx="3" {...S} />
      <path d="M8 20h4M46 20h4M8 30h4M46 30h4" {...S} />
      <circle cx="22" cy="25" r="5" {...S} />
      <path d="M22 25l12-4" {...S} />
      {/* LED strip */}
      <rect x="62" y="16" width="86" height="12" rx="3" {...S} />
      {[72, 86, 100, 114, 128, 142].map((x) => <circle key={x} cx={x - 2} cy="22" r="2.5" {...S} />)}
      {/* Arduino Nano */}
      <rect x="14" y="52" width="46" height="18" rx="2" {...S} />
      <path d="M18 52v-3M24 52v-3M30 52v-3M36 52v-3M42 52v-3M48 52v-3M54 52v-3M18 70v3M24 70v3M30 70v3M36 70v3M42 70v3M48 70v3M54 70v3" {...S} />
      <rect x="28" y="57" width="10" height="8" {...S} />
      {/* petals */}
      <path d="M78 76c-6-12-2-24 8-28 4 10 0 22-8 28zM96 78c-2-13 5-23 16-24 0 11-7 21-16 24z" {...S} />
      {/* jumper wires */}
      <path d="M124 44c8 6 0 14 10 20M132 42c8 8-2 16 12 22M140 44c4 10-6 14 2 24" {...S} />
      {/* USB cable */}
      <path d="M20 88c20-6 40 6 60 0s40-4 52 2" {...S} />
      <rect x="132" y="84" width="14" height="10" rx="2" {...S} />
    </svg>
  );
}
