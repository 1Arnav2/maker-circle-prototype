"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { STEPPER, stepperState } from "@/lib/stage";
import type { Stage } from "@/lib/types";

export function Stepper({ pathname, furthest, skipped = [] }: { pathname: string; furthest: Stage; skipped?: Stage[] }) {
  const states = stepperState(pathname, furthest, skipped);
  return (
    <nav aria-label="Progress" className="grid grid-cols-5 gap-1">
      {STEPPER.map((s, i) => {
        const state = states[i];
        const base = "font-label flex h-9 items-center justify-center gap-0.5 rounded-[10px] text-[10.5px] leading-none whitespace-nowrap";
        if (state === "current") {
          return (
            <span key={s.stage} aria-current="step" data-state="current" className={`${base} bg-red text-bg`}>
              {s.label}
            </span>
          );
        }
        if (state === "done") {
          return (
            <Link key={s.stage} href={s.href} data-state="done" aria-label={`${s.label}, done. Go back`}
              className={`${base} border-[1.5px] border-red text-red`}>
              <Check className="size-3 shrink-0" strokeWidth={2.5} aria-hidden />
              {s.label}
            </Link>
          );
        }
        return (
          <span key={s.stage} data-state="future" className={`${base} border-[1.5px] border-line text-ink-muted`}>
            {s.label}
          </span>
        );
      })}
    </nav>
  );
}
