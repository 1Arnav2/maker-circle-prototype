import { Card } from "@/components/ui/card";
import { VERDICT_LABEL } from "@/lib/scope";
import type { Verdict } from "@/lib/types";

export function VerdictCard({ verdict, reason }: { verdict: Verdict; reason: string }) {
  return (
    <Card tone="highlight" data-testid="verdict-card" className="flex flex-col gap-2">
      <span className="font-label text-[13px] opacity-90">CAN YOU BUILD IT?</span>
      <h1 className="font-label text-[26px] leading-[1.1]">{VERDICT_LABEL[verdict]}</h1>
      <p className="text-[14px] leading-[1.45]">{reason}</p>
    </Card>
  );
}
