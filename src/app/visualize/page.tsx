"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { LampDesk } from "lucide-react";
import { Screen } from "@/components/Screen";
import { Eyebrow } from "@/components/Eyebrow";
import { BackLink } from "@/components/BackLink";
import { useScreen } from "@/components/useScreen";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Thinking } from "@/components/Thinking";
import { ConceptCard } from "@/components/ConceptCard";
import { ConceptArt } from "@/components/art/ConceptArt";
import { ChipRow } from "@/components/ChipRow";
import { HaveNeed } from "@/components/HaveNeed";
import { Swatch } from "@/components/Swatch";
import { getScope } from "@/components/getScope";
import { PICK_REQUIRED, VERDICT_LABEL } from "@/lib/scope";
import { planSummary, tweakValue } from "@/lib/visualize";
import { useDemoStore, usePack } from "@/store/useDemoStore";

export default function VisualizePage() {
  const ready = useScreen("/visualize");
  const router = useRouter();
  const pack = usePack();
  const scope = useDemoStore((s) => s.project.scope);
  const conceptId = useDemoStore((s) => s.project.conceptId);
  const tweaks = useDemoStore((s) => s.project.tweaks);
  const a = useDemoStore.getState();
  const asked = useRef(false);

  useEffect(() => {
    if (!ready || scope || asked.current) return;
    asked.current = true;
    const { packId, idea, skill, partsPhoto } = useDemoStore.getState().project;
    getScope({ packId, idea, skill, partsPhoto }).then(a.loadScope);
  }, [ready, scope, a.loadScope]);

  if (!ready) return null;
  if (!scope) {
    return (
      <Screen>
        <Eyebrow>IDEA VISUALIZER</Eyebrow>
        <Thinking lines={pack.thinking} knitting={pack.art === "map"} />
      </Screen>
    );
  }

  const concepts = scope.concepts ?? [];
  const concept = concepts.find((c) => c.id === conceptId);
  const option = scope.options.find((o) => o.id === (concept?.optionId ?? scope.options[0].id)) ?? scope.options[0];
  const bodega = pack.stories.find((s) => s.id === "bodega");

  return (
    <Screen
      action={
        <div className="flex flex-col gap-1.5">
          {!concept && <p role="status" data-testid="pick-error" className="text-center text-[13px] text-ink-muted">{PICK_REQUIRED}</p>}
          <Button
            variant="primary"
            disabled={!concept}
            onClick={() => {
              a.startBuilding();
              router.push("/build");
            }}
          >
            BUILD WITH NUDGY
          </Button>
        </div>
      }
    >
      <BackLink href="/" label="Change my idea" />
      <Eyebrow>IDEA VISUALIZER</Eyebrow>
      <p className="text-[13px] leading-[1.4]" data-testid="verdict">
        <span className="font-label">{VERDICT_LABEL[scope.verdict]}</span> · {scope.reason}
      </p>

      <div className="flex flex-col gap-2">
        <span className="font-label text-[13px]">{concepts.length} VERSIONS IN WHAT YOU HAVE</span>
        <div role="radiogroup" aria-label="Pick a version" className={`grid gap-2 ${concepts.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
          {concepts.map((c, i) => (
            <ConceptCard key={c.id} pack={pack} concept={c} tweaks={tweaks} index={i} selected={c.id === conceptId} onSelect={() => a.chooseConcept(c.id)} />
          ))}
        </div>
        {!concept && <p className="text-[13px] text-ink-muted">Pick one to tweak it.</p>}
      </div>

      {concept && (
        <>
          <Card className="flex flex-col gap-3" data-testid="preview">
            <div className="flex flex-col gap-0.5">
              <CardTitle>YOUR {pack.noun.toUpperCase()} · {concept.name}</CardTitle>
              <span className="text-[12px] text-ink-muted">{concept.summary}</span>
            </div>
            <ConceptArt
              pack={pack}
              concept={concept}
              tweaks={tweaks}
              landmarks={bodega ? [bodega] : []}
              pulse={scope.missingPiece && bodega ? bodega : undefined}
              className="mx-auto aspect-square w-full max-w-[300px]"
            />
            <p className="text-[13px]" data-testid="plan-summary">{planSummary(pack, concept, tweaks)}</p>
            {pack.tweaks.map((t) => (
              <ChipRow
                key={t.id}
                testId={`tweak-${t.id}`}
                label={t.label}
                value={t.id === pack.accentTweak ? tweaks[t.id] ?? concept.palette[2] : tweakValue(tweaks, t)}
                onChange={(v) => a.setTweak(t.id, v)}
                options={t.options.map((o) => {
                  const y = t.id === pack.accentTweak ? pack.shelf.find((s) => s.id === o.id) : undefined;
                  return { ...o, icon: y ? <Swatch yarn={y} size={16} /> : undefined };
                })}
              />
            ))}
          </Card>

          <HaveNeed have={pack.have} need={pack.need} />

          {scope.missingPiece && (
            <Card tone="highlight" className="flex flex-col gap-1.5" data-testid="missing-piece">
              <p className="font-label text-[14px] leading-[1.25]">{scope.missingPiece.title}</p>
              <p className="text-[14px] leading-[1.45]">{scope.missingPiece.text}</p>
            </Card>
          )}

          <Card className="flex flex-col gap-2" data-testid="build-plan">
            <CardTitle>BUILD PLAN · {option.steps.length} STEPS</CardTitle>
            <ol className="flex flex-col gap-1.5">
              {option.steps.map((s, i) => (
                <li key={s.id} className="flex items-start gap-2 text-[13px] leading-[1.35]">
                  <span className="font-label w-4 shrink-0 text-[12px]">{i + 1}</span>
                  <span className="flex-1">{s.title}</span>
                  {s.risky && <LampDesk className="size-4 shrink-0 text-red" strokeWidth={1.75} aria-label="Hard to undo" />}
                </li>
              ))}
            </ol>
          </Card>
        </>
      )}
    </Screen>
  );
}
