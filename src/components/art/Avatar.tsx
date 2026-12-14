/* Line-art avatars: 2 px red stroke, cream fill, one hair shape and one accessory each. */
const S = { stroke: "var(--red)", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;

const HAIR: Record<string, React.ReactNode> = {
  maya: <path d="M14 18c0-7 5-11 10-11s10 4 10 11c-3-3-6-4-10-4s-7 1-10 4zM14 17c-3 2-3 6 0 8M34 17c3 2 3 6 0 8" {...S} />,
  sam: <path d="M14 17c0-6 4-10 10-10s10 4 10 10H14zM14 17h20M22 7c0-2 4-2 4 0" {...S} />,
  priya: <path d="M15 19c-1-8 4-12 9-12s10 4 9 12M15 19c-1 6-1 11 0 14M33 19c1 6 1 11 0 14" {...S} />,
  leo: <path d="M15 15c2-5 6-7 9-7s8 2 9 7c-3-1-5-3-6-5-2 3-7 5-12 5z" {...S} />,
  dana: <path d="M15 17c0-6 4-9 9-9s9 3 9 9c-4-2-8-3-9-6-1 3-5 4-9 6zM24 8a4 4 0 1 1 0-1" {...S} />,
  jo: <path d="M15 16c1-6 5-8 9-8s8 2 9 8c-5-1-10-3-11-6-1 3-4 5-7 6z" {...S} />,
  ravi: <path d="M15 17c0-6 4-9 9-9s9 3 9 9M15 17c3-3 6-4 9-4s6 1 9 4M18 27c3 3 9 3 12 0" {...S} />,
  kim: <path d="M15 20c-1-8 4-12 9-12s10 4 9 12l-2-6H17z" {...S} />,
};

const ACCESSORY: Record<string, React.ReactNode> = {
  maya: <path d="M15 14c5-3 13-3 18 0" {...S} />,
  sam: <path d="M24 7v-2" {...S} />,
  priya: <circle cx="33.5" cy="24" r="1.6" {...S} />,
  leo: <path d="M17 19h5v3h-5zM26 19h5v3h-5zM22 20h4" {...S} />,
  dana: <circle cx="14.5" cy="24" r="1.6" {...S} />,
  jo: <path d="M16 13l16 0" {...S} />,
  ravi: <path d="M18 20h4M26 20h4" {...S} />,
  kim: <path d="M30 10l3-3" {...S} />,
};

export function Avatar({ name, size = 40, muted = false }: { name: string; size?: number; muted?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden className={muted ? "opacity-45" : undefined}>
      <circle cx="24" cy="24" r="23" fill="var(--bg)" stroke="var(--red)" strokeWidth="2" />
      <path d="M9 44c1-8 7-12 15-12s14 4 15 12" {...{ ...S, fill: "var(--bg)" }} />
      <circle cx="24" cy="20" r="9" {...{ ...S, fill: "var(--bg)" }} />
      {HAIR[name] ?? HAIR.jo}
      <circle cx="20.5" cy="21" r="1" fill="var(--red)" />
      <circle cx="27.5" cy="21" r="1" fill="var(--red)" />
      <path d="M21 25c2 1.8 4 1.8 6 0" {...S} />
      {ACCESSORY[name]}
    </svg>
  );
}
