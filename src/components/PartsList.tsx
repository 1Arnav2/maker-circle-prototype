import { Check, Plus } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";

export function PartsList({ have, need }: { have: string[]; need: string[] }) {
  return (
    <Card className="grid grid-cols-2 gap-3">
      <div className="flex flex-col gap-1.5">
        <CardTitle>HAVE</CardTitle>
        <ul className="flex flex-col gap-1">
          {have.map((p) => (
            <li key={p} className="flex items-start gap-1.5 text-[13px] leading-[1.35]">
              <Check className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} aria-label="Have" />
              {p}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-1.5">
        <CardTitle>NEED</CardTitle>
        <ul className="flex flex-col gap-1">
          {need.map((p) => (
            <li key={p} className="flex items-start gap-1.5 text-[13px] leading-[1.35]">
              <Plus className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} aria-label="Need" />
              {p}
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
