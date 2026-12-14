"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Screen } from "@/components/Screen";
import { Eyebrow } from "@/components/Eyebrow";
import { useScreen } from "@/components/useScreen";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { VerdictCard } from "@/components/VerdictCard";
import { OptionCard } from "@/components/OptionCard";
import { PartsList } from "@/components/PartsList";
import { RiskList } from "@/components/RiskList";
import { Thinking } from "@/components/Thinking";
import { getScope } from "@/components/getScope";
import { useDemoStore } from "@/store/useDemoStore";

export default function ScopePage() {
  const ready = useScreen("/scope");
  const router = useRouter();
  const scope = useDemoStore((s) => s.project.scope);
  const optionId = useDemoStore((s) => s.project.optionId);
  const loadScope = useDemoStore((s) => s.loadScope);
  const chooseOption = useDemoStore((s) => s.chooseOption);
  const startBuilding = useDemoStore((s) => s.startBuilding);
  const asked = useRef(false);

  useEffect(() => {
    if (!ready || scope || asked.current) return;
    asked.current = true;
    const { idea, skill, partsPhoto } = useDemoStore.getState().project;
    getScope({ idea, skill, partsPhoto }).then(loadScope);
  }, [ready, scope, loadScope]);

  if (!ready) return null;
  if (!scope) {
    return (
      <Screen>
        <Eyebrow>IDEA VISUALIZER</Eyebrow>
        <Thinking text="Checking your parts..." />
      </Screen>
    );
  }

  return (
    <Screen
      action={
        <Button
          variant="primary"
          disabled={!optionId}
          onClick={() => {
            startBuilding();
            router.push("/build");
          }}
        >
          START BUILDING
        </Button>
      }
    >
      <Eyebrow>IDEA VISUALIZER</Eyebrow>
      <VerdictCard verdict={scope.verdict} reason={scope.reason} />

      <div className="flex flex-col gap-2">
        <span className="font-label text-[13px]">PICK A VERSION</span>
        <div role="radiogroup" aria-label="Pick a version" className="grid grid-cols-2 gap-3">
          {scope.options.map((o) => (
            <OptionCard key={o.id} option={o} selected={optionId === o.id} onSelect={() => chooseOption(o.id)} />
          ))}
        </div>
      </div>

      <PartsList have={scope.partsHave} need={scope.partsNeed} />
      <RiskList steps={scope.riskySteps} />

      <Card className="flex flex-col gap-1.5">
        <CardTitle>YOUR FIRST STEP</CardTitle>
        <p className="text-[14px] leading-[1.45]">{scope.firstStep}</p>
      </Card>

      <Button variant="text" className="self-center" onClick={() => router.push("/")}>
        Change my idea
      </Button>
    </Screen>
  );
}
