"use client";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { HelpLevel } from "@/lib/types";

export const HELP_LEVELS: { id: HelpLevel; label: string }[] = [
  { id: "hint", label: "HINT" },
  { id: "explain", label: "EXPLAIN" },
  { id: "show", label: "SHOW ME" },
];

export function HelpLevelToggle({ value, onChange }: { value: HelpLevel; onChange: (v: HelpLevel) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-label text-[13px]">HOW MUCH HELP</span>
      <ToggleGroup aria-label="Help level" value={[value]} onValueChange={(v) => v[0] && onChange(v[0] as HelpLevel)}>
        {HELP_LEVELS.map((l) => (
          <ToggleGroupItem key={l.id} value={l.id} className="font-label text-[13px]">
            {l.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}
