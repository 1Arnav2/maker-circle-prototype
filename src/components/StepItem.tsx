"use client";

import { Check, LampDesk } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Step } from "@/lib/types";

interface Props {
  step: Step;
  index: number;
  saved: boolean;
  shared: boolean;
  onShare: () => void;
  onStart: () => void;
  onDone: () => void;
  onStuck: () => void;
  onSave: () => void;
  onBring: () => void;
  onResume: () => void;
}

const STATUS_LABEL: Record<Step["status"], string> = { todo: "To do", doing: "Doing", done: "Done", stuck: "Stuck" };

export function StepItem({ step, index, saved, shared, onShare, onStart, onDone, onStuck, onSave, onBring, onResume }: Props) {
  const doing = step.status === "doing";
  const done = step.status === "done";
  return (
    <li
      data-testid={`step-${step.id}`}
      data-status={step.status}
      className={`flex flex-col gap-2 rounded-[14px] bg-surface p-3 ${doing ? "border-[1.5px] border-red" : "border border-line"}`}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className={`font-label flex size-7 shrink-0 items-center justify-center rounded-full text-[12px] ${
            done ? "bg-ink text-surface" : "border-[1.5px] border-ink"
          }`}
        >
          {done ? <Check className="size-4" strokeWidth={2.5} /> : index + 1}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className={`text-[14px] leading-[1.35] ${done ? "text-ink-muted line-through decoration-1" : ""}`}>{step.title}</span>
          <span className="flex items-center gap-2 text-[12px] text-ink-muted">
            <span>{STATUS_LABEL[step.status]}</span>
            {step.risky && <span className="text-red">· Hard to undo</span>}
          </span>
        </div>
        {step.risky && <LampDesk data-testid="lamp" className="size-5 shrink-0 text-red" strokeWidth={1.75} aria-label="Risky step" />}
      </div>

      <div className="flex flex-wrap items-center gap-2 pl-10">
        {step.status === "todo" && <Button onClick={onStart}>Start</Button>}
        {doing && (
          <>
            <Button onClick={onDone}>Done</Button>
            <Button variant="text" onClick={onStuck}>I&apos;m stuck</Button>
          </>
        )}
        {step.status === "stuck" && (
          <>
            <Button onClick={onDone}>Done</Button>
            <Button variant="text" onClick={onResume}>Keep going</Button>
            <Button variant="text" onClick={onBring}>Bring it to the Circle</Button>
          </>
        )}
        {step.partId && (doing || step.status === "stuck") &&
          (shared ? (
            <span role="status" data-testid="shared" className="flex min-h-11 items-center gap-1.5 text-[13px]">
              <Check className="size-4" strokeWidth={2} aria-hidden /> On the Circle board
            </span>
          ) : (
            <Button variant="text" onClick={onShare}>Share this part</Button>
          ))}
        {done &&
          (saved ? (
            <span role="status" className="flex min-h-11 items-center gap-1.5 text-[13px]">
              <Check className="size-4" strokeWidth={2} aria-hidden /> Checkpoint saved
            </span>
          ) : (
            <Button variant="text" onClick={onSave}>Save checkpoint</Button>
          ))}
      </div>
    </li>
  );
}
