/* "First finish" seal with ribbon tails, line art in the deck's style. */
export function FinishBadge({ color = "var(--bg)", className }: { color?: string; className?: string }) {
  const S = { stroke: color, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;
  const scallops = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    return <circle key={i} cx={80 + Math.cos(a) * 52} cy={70 + Math.sin(a) * 52} r="8" {...S} />;
  });
  return (
    <svg viewBox="0 0 160 170" className={className} role="img" aria-label="First finish badge">
      <path d="M58 112l-14 50 18-10 10 16 10-44M102 112l14 50-18-10-10 16-10-44" {...S} />
      {scallops}
      <circle cx="80" cy="70" r="52" {...S} fill="var(--red-deep)" />
      <circle cx="80" cy="70" r="42" {...S} />
      <text x="80" y="66" textAnchor="middle" fill={color} style={{ fontFamily: "var(--font-display)", fontSize: 17 }}>FIRST</text>
      <text x="80" y="88" textAnchor="middle" fill={color} style={{ fontFamily: "var(--font-display)", fontSize: 17 }}>FINISH</text>
      <path d="M62 44l4 4 8-8" {...S} transform="translate(6 -6)" />
    </svg>
  );
}
