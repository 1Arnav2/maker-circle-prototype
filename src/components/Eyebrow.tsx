import type { ReactNode } from "react";

/** Small red label above a screen, like the deck's "WTP 1 · BEFORE THE BUILD". */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-label pt-1 text-[13px] text-red">{children}</p>;
}
