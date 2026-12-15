"use client";

import { useRouter } from "next/navigation";
import { LayoutGroup, motion } from "motion/react";
import { Screen } from "@/components/Screen";
import { Eyebrow } from "@/components/Eyebrow";
import { BackLink } from "@/components/BackLink";
import { useScreen } from "@/components/useScreen";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/art/Avatar";
import { BoardColumn } from "@/components/BoardColumn";
import { HelperCard } from "@/components/HelperCard";
import { PartCard } from "@/components/PartCard";
import { MiniProgress } from "@/components/MiniProgress";
import { allPartsDone, boardProgress, FAVOR_NOTE, PART_COLUMNS, partsByColumn } from "@/lib/board";
import { matchExamples } from "@/lib/match";
import { useDemoStore, usePack } from "@/store/useDemoStore";

export default function CirclePage() {
  const ready = useScreen("/circle");
  const router = useRouter();
  const pack = usePack();
  const circle = useDemoStore((s) => s.circle);
  const project = useDemoStore((s) => s.project);
  const a = useDemoStore.getState();
  if (!ready) return null;

  const concept = project.scope?.concepts?.find((c) => c.id === project.conceptId);
  const cols = partsByColumn(circle.parts);
  const progress = boardProgress(circle);
  const finished = allPartsDone(circle);
  // The two kinds of match, explained with tonight's seed board so the labels stay put as parts move.
  const seed = pack.circle();
  const examples = matchExamples(seed.parts, seed.helpers, concept?.style);
  const intro = project.intro?.state === "accepted" ? project.intro : undefined;
  const introPart = intro && project.steps.find((s) => s.id === intro.stepId)?.partId;
  const introName = intro && circle.helpers.find((h) => h.id === intro.helperId)?.name;

  return (
    <Screen
      action={
        finished ? (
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
      <BackLink href="/build" label="Back to Build" />
      <Eyebrow>MAKER CIRCLE · COME WORK WITH US</Eyebrow>
      <Card className="flex flex-col gap-1 py-3" data-testid="circle-header">
        <h1 className="font-label text-[20px] leading-[1.1]">{circle.title}</h1>
        <p className="text-[13px] leading-[1.35]">{circle.venue} · {circle.time}</p>
        <p className="text-[12px] text-ink-muted">{circle.agenda}</p>
      </Card>

      <MiniProgress pack={pack} concept={concept} tweaks={project.tweaks} done={progress.done} total={progress.total} />

      {finished && (
        <Card tone="highlight" className="py-3" data-testid="finished-banner" role="status">
          <p className="font-label text-[18px]">{pack.finishedLine}</p>
        </Card>
      )}

      <p className="text-[12px] leading-[1.4] text-ink-muted">{FAVOR_NOTE}</p>

      <LayoutGroup>
        {PART_COLUMNS.map((c) => (
          <BoardColumn key={c.id} label={c.label} count={cols[c.id].length} testId={`col-${c.id}`}>
            {cols[c.id].map((p) => (
              <motion.div key={p.id} layout layoutId={p.id} transition={{ duration: 0.25, ease: "easeOut" }}>
                <PartCard
                  part={p}
                  helpers={circle.helpers}
                  style={concept?.style}
                  introNote={p.id === introPart && introName ? `Introduced by Nudgy · ${introName} said yes` : undefined}
                  onAsk={(h) => a.askForPart(p.id, h)}
                  onMyself={() => a.takePartMyself(p.id)}
                  onDone={() => a.markPartDone(p.id)}
                />
              </motion.div>
            ))}
          </BoardColumn>
        ))}
      </LayoutGroup>

      {(examples.skills || examples.creative) && (
        <section className="flex flex-col gap-2" aria-label="How matching works" data-testid="matches">
          <h2 className="font-label text-[14px]">TWO KINDS OF MATCH</h2>
          {examples.skills && (
            <Card className="flex items-center gap-2.5 p-3">
              <Avatar name={examples.skills.helper.avatar} size={36} />
              <p className="text-[13px] leading-[1.4]">
                <span className="font-label text-[12px] text-red">SKILLS MATCH</span> · &quot;your part snaps into mine&quot;<br />
                {examples.skills.helper.name}, {examples.skills.skills.join(", ")}
              </p>
            </Card>
          )}
          {examples.creative && (
            <Card className="flex items-center gap-2.5 p-3">
              <Avatar name={examples.creative.helper.avatar} size={36} />
              <p className="text-[13px] leading-[1.4]">
                <span className="font-label text-[12px] text-red">CREATIVE MATCH</span> · shared style<br />
                {examples.creative.helper.name}, {pack.makesVerb} in the same {concept?.style} style
              </p>
            </Card>
          )}
        </section>
      )}

      <section className="flex flex-col gap-2" aria-label="Tonight's helpers">
        <h2 className="font-label text-[14px]">TONIGHT&apos;S HELPERS</h2>
        <ul className="grid grid-cols-2 gap-2">
          {circle.helpers.map((h) => (
            <HelperCard key={h.id} helper={h} />
          ))}
        </ul>
      </section>
    </Screen>
  );
}
