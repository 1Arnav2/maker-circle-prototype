import { LampDesk } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";

export function RiskList({ steps }: { steps: string[] }) {
  return (
    <Card className="flex flex-col gap-2">
      <CardTitle>RISKY STEPS</CardTitle>
      <ul className="flex flex-col gap-2">
        {steps.map((s) => (
          <li key={s} className="flex items-start gap-2">
            <LampDesk className="mt-0.5 size-5 shrink-0 text-red" strokeWidth={1.75} aria-hidden />
            <span className="flex flex-col">
              <span className="text-[14px] leading-[1.35]">{s}</span>
              <span className="text-[12px] text-red">Hard to undo</span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
