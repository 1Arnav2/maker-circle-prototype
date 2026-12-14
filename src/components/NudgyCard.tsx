"use client";

import { LampDesk } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { helpText, NUDGY_COPY } from "@/lib/nudgy";
import type { HelpLevel, NudgyPrompt, Step } from "@/lib/types";
import { HELP_LEVELS } from "./HelpLevelToggle";

interface Props {
  prompt?: NudgyPrompt;
  step?: Step;
  level: HelpLevel;
  onYes: () => void;
  onBring: () => void;
  onClose: () => void;
}

/** Nudgy: bottom sheet, left red bar, red lamp, first-person message, two buttons. */
export function NudgyCard({ prompt, step, level, onYes, onBring, onClose }: Props) {
  const open = Boolean(prompt && step);
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent data-testid="nudgy" className="pl-7" showCloseButton={prompt?.kind === "show_help"}>
        <span aria-hidden className="absolute top-5 bottom-6 left-3 w-1 rounded-full bg-red" />
        {prompt && step && (
          <>
            <div className="flex items-center gap-2 pr-10">
              <LampDesk className="size-6 shrink-0 text-red" strokeWidth={1.75} aria-hidden />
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
            {prompt.kind === "handoff" && (
              <>
                <SheetDescription>{NUDGY_COPY.handoff}</SheetDescription>
                <div className="grid grid-cols-2 gap-2">
                  <Button variant="primary" className="h-11" onClick={onBring}>Bring to circle</Button>
                  <Button variant="text" className="justify-self-center" onClick={onClose}>Not yet</Button>
                </div>
              </>
            )}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
