"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { Screen } from "@/components/Screen";
import { BackLink } from "@/components/BackLink";
import { useScreen } from "@/components/useScreen";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { RecapTimeline } from "@/components/RecapTimeline";
import { TalkingMap } from "@/components/TalkingMap";
import { ConceptArt } from "@/components/art/ConceptArt";
import { CityCircles } from "@/components/art/CityCircles";
import { payLines, recapLines } from "@/lib/recap";
import { useDemoStore, usePack } from "@/store/useDemoStore";

export default function FinishPage() {
  const ready = useScreen("/finish");
  const pack = usePack();
  const project = useDemoStore((s) => s.project);
  const circle = useDemoStore((s) => s.circle);
  const volunteer = useDemoStore((s) => s.volunteer);
  const reset = useDemoStore((s) => s.reset);
  const router = useRouter();
  const [later, setLater] = useState(false);
  if (!ready) return null;

  const concept = project.scope?.concepts?.find((c) => c.id === project.conceptId);
  const pay = payLines(project, circle, pack);

  return (
    <Screen className="bg-red-deep text-bg">
      <BackLink href={project.circleJoined ? "/circle" : "/build"} className="text-bg" />
      <h1 className="font-label text-[24px] leading-[1.1]">UNVEILED</h1>

      <motion.div initial={{ scale: 0.94, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.35, ease: "easeOut" }}>
        <Card className="flex flex-col gap-2 p-3">
          {concept && pack.stories.length > 0 && <TalkingMap pack={pack} concept={concept} tweaks={project.tweaks} />}
          {concept && pack.stories.length === 0 && (
            <>
              <ConceptArt pack={pack} concept={concept} tweaks={project.tweaks} className="mx-auto aspect-square w-full max-w-[300px]" label={`The finished ${concept.name}`} />
              <p className="text-center text-[15px]">{pack.unveilCaption}</p>
            </>
          )}
        </Card>
      </motion.div>

      {pay && (
        <Card className="flex flex-col gap-2" data-testid="pay-card">
          <CardTitle>PAID FOR YOUR PART</CardTitle>
          <p className="text-[13px] leading-[1.45]">{pack.request?.commission}</p>
          <ul className="flex flex-col gap-1">
            {pay.map((l) => (
              <li key={l.name} className="text-[14px]"><span className="font-label text-[13px]">{l.name}</span> · {l.part}</li>
            ))}
          </ul>
          <p className="text-[12px] text-ink-muted">Demo only. No real payments or bank details.</p>
        </Card>
      )}

      <Card className="flex flex-col gap-3">
        <CardTitle>YOUR BUILD</CardTitle>
        <RecapTimeline lines={recapLines(project, circle)} />
      </Card>

      {!later && (
        <Card className="flex flex-col gap-3" data-testid="volunteer">
          <p className="text-[15px] leading-[1.45]">Want to help someone next Thursday?</p>
          {project.volunteered ? (
            <>
              <p role="status" className="flex items-center gap-2 text-[14px] text-red">
                <Check className="size-4 shrink-0" strokeWidth={2.5} aria-hidden />
                You&apos;re on next week&apos;s helper list.
              </p>
              <CityCircles label={pack.cityLine} className="mx-auto w-full max-w-[240px]" />
              <p className="text-center text-[13px]">{pack.cityLine}</p>
            </>
          ) : (
            <div className="grid grid-cols-2 items-center gap-2">
              <Button variant="primary" className="h-11" onClick={volunteer}>Count me in</Button>
              <Button variant="text" className="justify-self-center" onClick={() => setLater(true)}>Maybe later</Button>
            </div>
          )}
        </Card>
      )}

      <p className="font-label pt-1 text-center text-[min(20px,5vw)] leading-[1.2]" data-testid="closing-line">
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
