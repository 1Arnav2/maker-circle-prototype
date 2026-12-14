"use client";

import { useRouter } from "next/navigation";
import { History, LampDesk } from "lucide-react";
import { Screen, ScreenTitle } from "@/components/Screen";
import { Eyebrow } from "@/components/Eyebrow";
import { useScreen } from "@/components/useScreen";
import { Button } from "@/components/ui/button";
import { HelpLevelToggle } from "@/components/HelpLevelToggle";
import { StepItem } from "@/components/StepItem";
import { NudgyCard } from "@/components/NudgyCard";
import { CheckpointSheet } from "@/components/CheckpointSheet";
import { lastWorking } from "@/lib/nudgy";
import { currentStep } from "@/lib/steps";
import { useDemoStore } from "@/store/useDemoStore";

export default function BuildPage() {
  const ready = useScreen("/build");
  const router = useRouter();
  const project = useDemoStore((s) => s.project);
  const ui = useDemoStore((s) => s.ui);
  const a = useDemoStore.getState();
  if (!ready) return null;

  const option = project.scope?.options.find((o) => o.id === project.optionId);
  const last = lastWorking(project.checkpoints);
  const now = currentStep(project.steps);
  const nudgyStep = ui.nudgy && project.steps.find((s) => s.id === ui.nudgy?.stepId);

  return (
    <Screen>
      <Eyebrow>NUDGY · AT THE BENCH</Eyebrow>
      <div className="flex items-end justify-between gap-3">
        <ScreenTitle>{option?.name}</ScreenTitle>
        <Button
          className="shrink-0 gap-1.5"
          disabled={!now}
          onClick={() => now && a.askNudgy(now.id)}
        >
          <LampDesk className="size-4 text-red" strokeWidth={1.75} aria-hidden />
          Ask Nudgy
        </Button>
      </div>

      <HelpLevelToggle value={project.helpLevel} onChange={a.setHelpLevel} />

      {last && (
        <Button className="w-full justify-start gap-2 normal-case" onClick={a.openLastWorking}>
          <History className="size-4" strokeWidth={1.75} aria-hidden />
          Show me the last thing that worked
        </Button>
      )}

      <ol className="flex flex-col gap-3" aria-label="Steps">
        {project.steps.map((step, i) => (
          <StepItem
            key={step.id}
            step={step}
            index={i}
            saved={project.checkpoints.some((c) => c.stepId === step.id)}
            onStart={() => a.startStep(step.id)}
            onDone={() => a.completeStep(step.id)}
            onStuck={() => a.markStuck(step.id)}
            onSave={() => a.saveCheckpoint(step.id)}
            onBring={() => a.offerHandoff(step.id)}
          />
        ))}
      </ol>

      <NudgyCard
        prompt={ui.nudgy}
        step={nudgyStep || undefined}
        level={project.helpLevel}
        onYes={a.acceptRiskCheck}
        onClose={a.dismissNudgy}
        onBring={() => {
          a.bringToCircle();
          router.push("/circle");
        }}
      />
      <CheckpointSheet
        open={ui.sheet === "checkpoint"}
        checkpoint={last}
        step={project.steps.find((s) => s.id === last?.stepId)}
        onClose={a.closeSheet}
      />
    </Screen>
  );
}
