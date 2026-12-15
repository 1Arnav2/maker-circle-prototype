"use client";

import type { ReactNode } from "react";

/** A labeled row of single-choice chips that wrap; the chosen chip is outlined in red. */
export function ChipRow({ label, value, options, onChange, testId }: {
  label: string;
  value: string;
  options: { id: string; label: string; icon?: ReactNode }[];
  onChange: (id: string) => void;
  testId?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5" data-testid={testId}>
      <span className="font-label text-[12px]">{label}</span>
      <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
        {options.map((o) => {
          const on = o.id === value;
          return (
            <button
              key={o.id}
              type="button"
              aria-pressed={on}
              onClick={() => onChange(o.id)}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-[12px] border-[1.5px] bg-surface px-2 text-[12px] ${on ? "border-red text-red" : "border-line text-ink"}`}
            >
              {o.icon}
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
