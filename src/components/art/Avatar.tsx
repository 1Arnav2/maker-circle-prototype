/* Line-art avatars matching the film characters: 2 px red stroke, cream fill. */
const S = { stroke: "var(--red)", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;
const F = { ...S, fill: "var(--bg)" } as const;
const THIN = S;

const glasses = <path d="M17.9 21a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M24.9 21a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M23.1 21h1.8" {...THIN} />;

/** Drawn behind the head: buns, braids, hair volume. */
const BACK: Record<string, React.ReactNode> = {
  // big curly hair in a high bun
  maya: (
    <>
      <path d="M21 9c-3-1-4-4-2-6c1-2 4-2 5-1c1-1 4-1 5 1c2 2 1 5-2 6z" {...F} />
      <path d="M15 25c-3-1-4-4-2-6c-2-2-1-6 2-7c0-3 3-5 6-4c2-2 4-2 6 0c3-1 6 1 6 4c3 1 4 5 2 7c2 2 1 5-2 6" {...F} />
    </>
  ),
  // long braid over the right shoulder
  priya: <path d="M31 24c3 2 3 5 1 7c2 2 2 5 0 7c2 2 2 4 0 6M30 28l3 1M31 33l2 1M31 38l2 1" {...S} />,
  // chin-length bob
  dana: <path d="M15 28c-3-9 0-19 9-19s12 10 9 19h-4l-1-3H20l-1 3z" {...F} />,
};

/** Drawn over the face: hair fronts, hats, headbands, glasses, beards. */
const FRONT: Record<string, React.ReactNode> = {
  maya: (
    <>
      <path d="M15.5 15.5c5-3.5 12-3.5 17 0" {...S} />
      <circle cx="14.6" cy="25" r="1.6" {...THIN} />
      <circle cx="33.4" cy="25" r="1.6" {...THIN} />
    </>
  ),
  sam: (
    <>
      <path d="M14.6 17c0-7 4-11 9.4-11s9.4 4 9.4 11z" {...F} />
      <path d="M14.6 14.5h18.8M18 14.5V17M21.3 14.5V17M24.6 14.5V17M27.9 14.5V17M31 14.5V17" {...THIN} />
      {glasses}
      <path d="M15.4 22.5c0 5.5 4 9 8.6 9s8.6-3.5 8.6-9" {...THIN} />
    </>
  ),
  priya: (
    <>
      <path d="M15 20c-1-8 4-12 9-12s10 4 9 12c-2-4-5-6-9-6s-7 2-9 6z" {...F} />
      <rect x="16.5" y="8.5" width="6.5" height="5" rx="2.5" {...F} />
      <rect x="25" y="8.5" width="6.5" height="5" rx="2.5" {...F} />
      <path d="M23 11h2M14.5 12l2-.5M31.5 11.5l2 .5" {...THIN} />
    </>
  ),
  leo: <path d="M15.3 17c.7-5 4.2-8 8.7-8s8 3 8.7 8c-3-1.5-6-2-8.7-2s-5.7.5-8.7 2zM20 12.5v1M24 11.5v1M28 12.5v1" {...F} />,
  dana: (
    <>
      <path d="M15 19c0-6 4-10 9-10s9 4 9 10c-3-2-6-3-9-3s-6 1-9 3z" {...F} />
      <path d="M15.6 15.2c5-3.4 11.8-3.4 16.8 0" {...S} />
    </>
  ),
  jo: (
    <>
      <path d="M15 19c0-6 4-10 9-10s9 4 9 10c-2-3-5-5-9-5s-7 2-9 5z" {...F} />
      <circle cx="24" cy="8" r="3.2" {...F} />
      <path d="M18.5 12.5c2-1 4-1.4 5.5-1.4M29.5 12.5c-2-1-4-1.4-5.5-1.4" {...THIN} />
      {glasses}
    </>
  ),
  ravi: <path d="M15 17c0-6 4-9 9-9s9 3 9 9M15 17c3-3 6-4 9-4s6 1 9 4M18 27c3 3 9 3 12 0M18 20h4M26 20h4" {...S} />,
  kim: <path d="M15 20c-1-8 4-12 9-12s10 4 9 12l-2-6H17zM30 10l3-3" {...S} />,
};

/** Drawn over the body: shirts, headphones. */
const BODY: Record<string, React.ReactNode> = {
  // apron bib and straps over the sweater, watch on the left wrist side
  maya: <path d="M19 33.5l1.5 10.5M29 33.5l-1.5 10.5M20.3 40h7.4" {...THIN} />,
  // open cardigan with buttons
  jo: <path d="M20 32.8l4 7 4-7M24 39.8V44M22 42h.01M26 42h.01" {...THIN} />,
  // overshirt with a few vertical stripes
  sam: <path d="M20 32.5l4 5 4-5M24 37.5V44M16 37v7M19.5 36v8M28.5 36v8M32 37v7" {...THIN} />,
  // headphones around the neck
  leo: (
    <>
      <path d="M17 33c-1-3 0-5 2-6M31 33c1-3 0-5-2-6" {...THIN} />
      <path d="M15.5 31c2 5 15 5 17 0" {...S} />
      <rect x="12" y="28.5" width="5" height="6.5" rx="2" {...F} />
      <rect x="31" y="28.5" width="5" height="6.5" rx="2" {...F} />
    </>
  ),
};

export function Avatar({ name, size = 40, muted = false }: { name: string; size?: number; muted?: boolean }) {
  const key = Object.hasOwn(FRONT, name) ? name : "jo";
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden className={muted ? "opacity-45" : undefined}>
      <circle cx="24" cy="24" r="23" fill="var(--bg)" stroke="var(--red)" strokeWidth="2" />
      <path d="M9 44c1-8 7-12 15-12s14 4 15 12" {...F} />
      {BODY[key]}
      {BACK[key]}
      <circle cx="24" cy="20" r="9" {...F} />
      <circle cx="20.5" cy="21" r="1" fill="var(--red)" />
      <circle cx="27.5" cy="21" r="1" fill="var(--red)" />
      <path d="M21 25c2 1.8 4 1.8 6 0" {...S} />
      {FRONT[key]}
    </svg>
  );
}
