"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Photo } from "@/components/art/Photo";
import { formatTime } from "@/lib/recap";
import { LAST_WORKED_EMPTY } from "@/lib/nudgy";
import type { Checkpoint, Step } from "@/lib/types";

export function CheckpointSheet({ open, checkpoint, step, onClose }: {
  open: boolean; checkpoint: Checkpoint | null; step?: Step; onClose: () => void;
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent data-testid="checkpoint-sheet">
        {!checkpoint && (
          <>
            <SheetTitle className="pr-10">THE LAST THING THAT WORKED</SheetTitle>
            <SheetDescription className="text-[15px]" data-testid="last-worked-empty">{LAST_WORKED_EMPTY}</SheetDescription>
            <Button onClick={onClose}>Close</Button>
          </>
        )}
        {checkpoint && (
          <>
            <SheetTitle className="pr-10">THE LAST THING THAT WORKED</SheetTitle>
            <div className="overflow-hidden rounded-[14px] border border-line">
              <Photo photo={checkpoint.photo} alt="Checkpoint photo" className="block h-auto w-full" />
            </div>
            <div className="flex items-center gap-2">
              <Badge>Works</Badge>
              <span className="text-[12px] text-ink-muted">
                {step ? `${step.title} · ` : ""}Saved {formatTime(checkpoint.at)}
              </span>
            </div>
            <SheetDescription className="text-[15px]">{checkpoint.note}</SheetDescription>
            <Button onClick={onClose}>Close</Button>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
