"use client";

import { useRouter } from "next/navigation";
import { History, LampDesk } from "lucide-react";
import { Screen, ScreenTitle } from "@/components/Screen";
import { Eyebrow } from "@/components/Eyebrow";
import { BackLink } from "@/components/BackLink";
import { useScreen } from "@/components/useScreen";
import { Button } from "@/components/ui/button";
import { HelpLevelToggle } from "@/components/HelpLevelToggle";
import { StepItem } from "@/components/StepItem";
import { NudgyCard } from "@/components/NudgyCard";
import { CheckpointSheet } from "@/components/CheckpointSheet";
import { lastWorking, skillFitIntro } from "@/lib/nudgy";
import { currentStep } from "@/lib/steps";
import { allStepsDone } from "@/lib/stage";
import { buildTitle } from "@/lib/visualize";
import { Card, CardTitle } from "@/components/ui/card";
import { useDemoStore, usePack } from "@/store/useDemoStore";

export default function BuildPage() {
  const ready = useScreen("/build");
  const router = useRouter();
  const pack = usePack();
  const project = useDemoStore((s) => s.project);
  const helpers = useDemoStore((s) => s.circle.helpers);
  const ui = useDemoStore((s) => s.ui);
  const a = useDemoStore.getState();
  if (!ready) return null;

  const concept = project.scope?.concepts?.find((c) => c.id === project.conceptId);
  const last = lastWorking(project.checkpoints);
  const now = currentStep(project.steps);
  const nudgyStep = ui.nudgy && project.steps.find((s) => s.id === ui.nudgy?.stepId);
  const introHelper = nudgyStep ? skillFitIntro(nudgyStep, helpers, project.withOthers) : null;
  const built = allStepsDone(project);
  const bring = () => {
    a.bringToCircle();
    router.push("/circle");
  };

  return (
    <Screen
      action={
        built ? (
          <Button
            variant="primary"
            onClick={() => {
              a.finish();
              router.push("/finish");
            }}
          >
            {pack.unveilButton}
          </Button>
        ) : undefined
      }
    >
      <BackLink href="/visualize" />
      <Eyebrow>NUDGY · AT THE BENCH</Eyebrow>
      <div className="flex items-end justify-between gap-3">
        <ScreenTitle className="text-[24px]">{buildTitle(pack, concept)}</ScreenTitle>
        <Button className="shrink-0 gap-1.5" disabled={!now} onClick={() => now && a.askNudgy(now.id)}>
          <LampDesk className="size-4 text-red" strokeWidth={1.75} aria-hidden />
          Ask Nudgy
        </Button>
      </div>

      <HelpLevelToggle value={project.helpLevel} onChange={a.setHelpLevel} />

      <Button className="h-auto min-h-11 w-full justify-start gap-2 whitespace-normal py-2 text-left" onClick={a.openLastWorking}>
        <History className="size-4" strokeWidth={1.75} aria-hidden />
        Show me the last thing that worked
      </Button>

      <ol className="flex flex-col gap-3" aria-label="Steps">
        {project.steps.map((step, i) => (
          <StepItem
            key={step.id}
            step={step}
            index={i}
            saved={project.checkpoints.some((c) => c.stepId === step.id)}
            shared={Boolean(step.partId && project.sharedPartIds.includes(step.partId))}
            onShare={() => a.sharePart(step.id)}
            onStart={() => a.startStep(step.id)}
            onDone={() => a.completeStep(step.id)}
            onStuck={() => a.markStuck(step.id)}
            onSave={() => a.saveCheckpoint(step.id)}
            onBring={() => a.offerHandoff(step.id)}
            onResume={() => a.resumeStep(step.id)}
          />
        ))}
      </ol>

      {built && (
        <Card className="flex flex-col gap-1.5" data-testid="all-done" role="status">
          <CardTitle>ALL STEPS DONE</CardTitle>
          <p className="text-[14px] leading-[1.45] text-ink-muted">Every step is checked off. Time to show it.</p>
        </Card>
      )}

      <NudgyCard
        prompt={ui.nudgy}
        step={nudgyStep || undefined}
        level={project.helpLevel}
        introHelper={introHelper}
        intro={project.intro}
        onYes={a.acceptRiskCheck}
        onClose={a.dismissNudgy}
        onBring={bring}
        onIntroduce={a.requestIntro}
        onIntroAnswered={a.introAnswered}
        onDecline={a.declineIntro}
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
