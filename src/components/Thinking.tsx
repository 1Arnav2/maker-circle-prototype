"use client";

import { useEffect, useState } from "react";
import { Needles } from "./art/Needles";

/** Knitting needles and pulsing red dots with one or two lines of text (docs/03 §6). */
export function Thinking({ lines, knitting = false }: { lines: string[]; knitting?: boolean }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (lines.length < 2) return;
    const t = setTimeout(() => setI(1), 600);
    return () => clearTimeout(t);
  }, [lines.length]);
  return (
    <div role="status" className="flex flex-1 flex-col items-center justify-center gap-4 py-24">
      {knitting && <Needles className="h-[72px] w-24" />}
      <div className="flex gap-2" aria-hidden>
        {[0, 1, 2].map((k) => (
          <span key={k} className="mc-dot size-3 rounded-full bg-red" style={{ animationDelay: `${k * 0.16}s` }} />
        ))}
      </div>
      <p className="text-[15px]">{lines.slice(0, i + 1).join(" ")}</p>
    </div>
  );
}
