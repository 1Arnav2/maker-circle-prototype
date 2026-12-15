import { Check, Plus } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { NeedItem } from "@/lib/types";

/** What you have vs what you need, each need with where to get it. */
export function HaveNeed({ have, need }: { have: string[]; need: NeedItem[] }) {
  return (
    <Card className="grid grid-cols-2 gap-3" data-testid="have-need">
      <div className="flex flex-col gap-2">
        <CardTitle>HAVE</CardTitle>
        <ul className="flex flex-col gap-1.5">
          {have.map((h) => (
            <li key={h} className="flex items-start gap-1.5 text-[13px] leading-[1.35]">
              <Check className="mt-0.5 size-3.5 shrink-0" strokeWidth={2.5} aria-hidden />{h}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col gap-2">
        <CardTitle>NEED</CardTitle>
        <ul className="flex flex-col gap-2">
          {need.map((n) => (
            <li key={n.name} className="flex flex-col items-start gap-1 text-[13px] leading-[1.35]">
              <span className="flex items-start gap-1.5"><Plus className="mt-0.5 size-3.5 shrink-0" strokeWidth={2.5} aria-hidden />{n.name}</span>
              <Badge className="ml-5 rounded-[10px] whitespace-normal">{n.source}</Badge>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}
