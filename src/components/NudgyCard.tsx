"use client";

import { useEffect } from "react";
import { Check, LampDesk } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Avatar } from "@/components/art/Avatar";
import { helpText, INTRO_MS, introLine, introYesLine, NUDGY_COPY } from "@/lib/nudgy";
import type { Helper, HelpLevel, Intro, NudgyPrompt, Step } from "@/lib/types";
import { HELP_LEVELS } from "./HelpLevelToggle";

interface Props {
  prompt?: NudgyPrompt;
  step?: Step;
  level: HelpLevel;
  /** the helper Nudgy can introduce for this stuck step, if any */
  introHelper?: Helper | null;
  intro?: Intro;
  onYes: () => void;
  onBring: () => void;
  onClose: () => void;
  onIntroduce: () => void;
  onIntroAnswered: () => void;
  onDecline: () => void;
}

/** Nudgy's lamp: one lens, glowing red when it is helping. */
function Lamp({ helping }: { helping: boolean }) {
  return (
    <span aria-hidden className={`flex size-9 shrink-0 items-center justify-center rounded-full ${helping ? "bg-red text-bg" : "text-red"}`}>
      <LampDesk className="size-6" strokeWidth={1.75} />
    </span>
  );
}

/** Nudgy: bottom sheet, left red bar, red lamp, first-person message, two buttons. */
export function NudgyCard({ prompt, step, level, introHelper, intro, onYes, onBring, onClose, onIntroduce, onIntroAnswered, onDecline }: Props) {
  const open = Boolean(prompt && step);
  const asking = intro?.state === "asking" && intro.stepId === step?.id;

  useEffect(() => {
    if (!asking) return;
    const t = setTimeout(onIntroAnswered, INTRO_MS);
    return () => clearTimeout(t);
  }, [asking, onIntroAnswered]);

  const handoff = prompt?.kind === "handoff" && step;
  const introState = handoff && introHelper ? (intro?.stepId === step.id ? intro.state : "offer") : null;

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent data-testid="nudgy" className="pl-7" showCloseButton={prompt?.kind !== "risky_check"}>
        <span aria-hidden className="absolute top-5 bottom-6 left-3 w-1 rounded-full bg-red" />
        {prompt && step && (
          <>
            <div className="flex items-center gap-2 pr-10">
              <Lamp helping={prompt.kind !== "risky_check"} />
              <SheetTitle>NUDGY</SheetTitle>
            </div>
            {prompt.kind === "risky_check" && (
              <>
                <SheetDescription>{NUDGY_COPY.risky}</SheetDescription>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="primary" className="h-11" onClick={onYes}>Yes, check</Button>
                  <Button onClick={onClose}>I&apos;ve got it</Button>
                </div>
              </>
            )}
            {prompt.kind === "show_help" && (
              <>
                <p className="text-[13px] text-ink-muted">
                  {step.title} · {HELP_LEVELS.find((l) => l.id === level)?.label}
                </p>
                <SheetDescription data-testid="help-text">{helpText(step, level)}</SheetDescription>
                <Button onClick={onClose}>Got it</Button>
              </>
            )}
            {handoff && introHelper && introState && introState !== "declined" && (
              <>
                <p className="text-[13px] text-ink-muted">One hint · {step.title}</p>
                <SheetDescription data-testid="help-text">{step.help.hint}</SheetDescription>
                <div className="flex flex-col gap-2 rounded-[14px] border border-line bg-bg p-3" data-testid="skill-fit">
                  <p className="text-[13px] text-ink-muted">{NUDGY_COPY.knows}</p>
                  <div className="flex items-center gap-2.5">
                    <Avatar name={introHelper.avatar} size={40} />
                    <p className="text-[14px] leading-[1.4]">{introLine(introHelper)}</p>
                  </div>
                  {introState === "offer" && (
                    <div className="grid grid-cols-[1fr_auto] gap-2">
                      <Button variant="primary" className="h-11" onClick={onIntroduce}>Introduce us</Button>
                      <Button variant="text" className="px-3" onClick={onDecline}>Not now</Button>
                    </div>
                  )}
                  {introState === "asking" && (
                    <p role="status" className="flex items-center gap-2 text-[14px]">
                      <span className="flex gap-1" aria-hidden>
                        {[0, 1, 2].map((k) => <span key={k} className="mc-dot size-2 rounded-full bg-red" style={{ animationDelay: `${k * 0.16}s` }} />)}
                      </span>
                      Asking {introHelper.name}...
                    </p>
                  )}
                  {introState === "accepted" && (
                    <p role="status" data-testid="intro-yes" className="flex items-start gap-2 text-[14px] leading-[1.4]">
                      <Check className="mt-0.5 size-4 shrink-0 text-red" strokeWidth={2.5} aria-hidden />
                      {introYesLine(introHelper)}
                    </p>
                  )}
                </div>
                {introState === "accepted" && <Button variant="primary" onClick={onBring}>Bring it to the Circle</Button>}
              </>
            )}
            {handoff && (!introHelper || introState === "declined") && (
              <>
                <SheetDescription>{NUDGY_COPY.handoff}</SheetDescription>
                <div className="grid grid-cols-[1fr_auto] gap-2">
                  <Button variant="primary" className="h-11 text-[14px]" onClick={onBring}>Bring it to the Circle</Button>
                  <Button variant="text" className="px-3" onClick={onClose}>Not yet</Button>
                </div>
              </>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
