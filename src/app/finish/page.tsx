"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { Screen } from "@/components/Screen";
import { useScreen } from "@/components/useScreen";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { FinishBadge } from "@/components/art/FinishBadge";
import { RecapTimeline } from "@/components/RecapTimeline";
import { recapLines } from "@/lib/recap";
import { useDemoStore } from "@/store/useDemoStore";

export default function FinishPage() {
  const ready = useScreen("/finish");
  const project = useDemoStore((s) => s.project);
  const helpers = useDemoStore((s) => s.circle.helpers);
  const volunteer = useDemoStore((s) => s.volunteer);
  const reset = useDemoStore((s) => s.reset);
  const router = useRouter();
  const [later, setLater] = useState(false);
  if (!ready) return null;

  return (
    <Screen className="bg-red-deep text-bg">
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="flex justify-center pt-1"
      >
        <FinishBadge className="h-[150px] w-auto" />
      </motion.div>
      <h1 className="sr-only">FIRST FINISH</h1>

      <Card className="flex flex-col gap-3">
        <CardTitle>YOUR BUILD</CardTitle>
        <RecapTimeline lines={recapLines(project, helpers)} />
      </Card>

      {!later && (
        <Card className="flex flex-col gap-3" data-testid="volunteer">
          <p className="text-[15px] leading-[1.45]">Want to help someone next Thursday?</p>
          {project.volunteered ? (
            <p role="status" className="flex items-center gap-2 text-[14px] text-red">
              <Check className="size-4 shrink-0" strokeWidth={2.5} aria-hidden />
              You&apos;re on next week&apos;s helper list.
            </p>
          ) : (
            <div className="grid grid-cols-2 items-center gap-2">
              <Button variant="primary" className="h-11" onClick={volunteer}>Count me in</Button>
              <Button variant="text" className="justify-self-center" onClick={() => setLater(true)}>Maybe later</Button>
            </div>
          )}
        </Card>
      )}

      <p className="font-label pt-1 text-center text-[min(20px,5vw)] leading-[1.2]">
        <span className="block">MAKING ALONE STALLS. </span>
        <span className="block">MAKING TOGETHER FINISHES.</span>
      </p>
      <button
        type="button"
        onClick={() => {
          reset();
          router.replace("/");
        }}
        className="min-h-11 self-center px-2 font-mono text-[14px] text-bg underline underline-offset-2"
      >
        Start over
      </button>
      <div className="flex justify-center pt-1 pb-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/incraftibles-logo-cream.png" alt="The Incraftibles" width={162} height={40} className="h-10 w-auto" />
      </div>
    </Screen>
  );
}
