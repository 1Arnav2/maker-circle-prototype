import type { Yarn } from "@/lib/types";

/** Token color for a yarn fill, and the token its stitches are drawn in. */
export const tokenVar = (token: string) => `var(--${token})`;

const DARK = new Set(["red", "red-deep", "ink", "ink-muted"]);
export function stitchToken(token: string): string {
  if (DARK.has(token)) return "bg";
  return token === "line" || token === "disabled" ? "surface" : "line";
}

/** One 8x8 knit tile per yarn: the fill plus its stitch (V knit, stripe or dots). */
export function YarnPatterns({ uid, yarns, size = 8 }: { uid: string; yarns: Yarn[]; size?: number }) {
  return (
    <>
      {yarns.map((y) => {
        const c = tokenVar(stitchToken(y.token));
        const s = size;
        return (
          <pattern key={y.id} id={`${uid}-${y.id}`} width={s} height={s} patternUnits="userSpaceOnUse">
            <rect width={s} height={s} fill={tokenVar(y.token)} />
            {y.stitch === "knit" && (
              <path d={`M${s * 0.12} ${s * 0.15}L${s * 0.5} ${s * 0.8}L${s * 0.88} ${s * 0.15}`} fill="none" stroke={c} strokeWidth={1} strokeLinecap="round" strokeLinejoin="round" />
            )}
            {y.stitch === "stripe" && <path d={`M0 ${s / 2}H${s}`} stroke={c} strokeWidth={1.5} />}
            {y.stitch === "dots" && <circle cx={s / 2} cy={s / 2} r={1.1} fill={c} />}
          </pattern>
        );
      })}
    </>
  );
}

export const yarnFill = (uid: string, y: Yarn) => `url(#${uid}-${y.id})`;
