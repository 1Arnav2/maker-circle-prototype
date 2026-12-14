import { Clock } from "lucide-react";
import type { ScopeOption } from "@/lib/types";

export function OptionCard({ option, selected, onSelect }: { option: ScopeOption; selected: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      data-testid={`option-${option.id}`}
      className={`flex flex-col items-start gap-2 rounded-[14px] bg-surface p-3 text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red ${
        selected ? "border-2 border-red" : "border-2 border-line"
      }`}
    >
      <span className={`font-label text-[14px] leading-[1.15] ${selected ? "text-red" : "text-ink"}`}>{option.name}</span>
      <span className="flex items-center gap-1 text-[12px] text-ink-muted">
        <Clock className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
        {option.time}
      </span>
      <span className="text-[13px] leading-[1.4]">{option.summary}</span>
    </button>
  );
}
