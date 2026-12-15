"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { Camera, Check } from "lucide-react";
import { Screen, ScreenTitle } from "@/components/Screen";
import { useScreen } from "@/components/useScreen";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Photo } from "@/components/art/Photo";
import { compressImage } from "@/components/compressImage";
import { useDemoStore, usePack } from "@/store/useDemoStore";
import type { Skill } from "@/lib/types";
import { ideaError } from "@/lib/start";

const SKILLS: { id: Skill; label: string }[] = [
  { id: "new", label: "New" },
  { id: "some", label: "Some" },
  { id: "experienced", label: "Experienced" },
];

function YesNo({ label, yes, no, value, onChange }: { label: string; yes: string; no: string; value?: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[13px]">{label} <span className="text-ink-muted">· optional</span></span>
      <ToggleGroup aria-label={label} value={value === undefined ? [] : [value ? "yes" : "no"]} onValueChange={(v) => v[0] && onChange(v[0] === "yes")}>
        <ToggleGroupItem value="yes" className="text-[13px]">{yes}</ToggleGroupItem>
        <ToggleGroupItem value="no" className="text-[13px]">{no}</ToggleGroupItem>
      </ToggleGroup>
    </div>
  );
}

export default function StartPage() {
  const ready = useScreen("/");
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const pack = usePack();
  const project = useDemoStore((s) => s.project);
  const a = useDemoStore.getState();
  if (!ready) return null;

  const error = ideaError(project.idea);
  const canSubmit = !error;
  const req = pack.request;

  return (
    <Screen
      action={
        <div className="flex flex-col gap-1.5">
          {error && (
            <p role="status" data-testid="idea-error" className="text-center text-[13px] text-ink-muted">{error}</p>
          )}
          <Button
            variant="primary"
            disabled={!canSubmit}
            onClick={() => {
              if (!canSubmit) return;
              a.submitStart();
              router.push("/visualize");
            }}
          >
            SHOW ME WHAT I COULD MAKE
          </Button>
        </div>
      }
    >
      <ScreenTitle className="pt-1">WHAT DO YOU WANT TO MAKE?</ScreenTitle>

      {req && (
        <Card tone={project.requestTaken ? "default" : "highlight"} data-testid="request-card" className="flex flex-col gap-2">
          <p className={`font-label text-[13px] ${project.requestTaken ? "text-red" : ""}`}>OPEN REQUEST · {req.from}</p>
          <p className="text-[15px] leading-[1.45]">{req.text} {req.pay}</p>
          {project.requestTaken ? (
            <p role="status" className="flex items-center gap-1.5 text-[13px]">
              <Check className="size-4 text-red" strokeWidth={2.5} aria-hidden /> You took this on. Your idea is filled in below.
            </p>
          ) : (
            <Button className="self-start border-bg text-bg active:bg-red-deep" onClick={a.takeRequest}>Take this on</Button>
          )}
        </Card>
      )}

      <label className="flex flex-col gap-1.5">
        <span className="font-label text-[13px]">YOUR IDEA</span>
        <textarea
          value={project.idea}
          onChange={(e) => a.setIdea(e.target.value)}
          rows={3}
          placeholder="Describe it in a sentence or two."
          className="w-full resize-none rounded-[14px] border border-line bg-surface p-3 text-[16px] leading-[1.45] text-ink outline-none placeholder:text-ink-muted focus-visible:border-red"
        />
      </label>

      <div className="flex flex-col gap-1.5">
        <span className="font-label text-[13px]">WHAT YOU HAVE</span>
        <div className="flex items-center gap-3 rounded-[14px] border border-line bg-surface p-3">
          <div className="flex h-[72px] w-[108px] shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-line bg-bg">
            {project.partsPhoto ? (
              <Photo photo={project.partsPhoto} alt={`Parts photo: ${pack.photoLabel}`} className="h-full w-full" />
            ) : (
              <Camera className="size-6 text-ink-muted" strokeWidth={1.75} aria-hidden />
            )}
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[13px] text-ink-muted">{project.partsPhoto ? "Photo added" : "A photo of what you have"}</span>
            <Button variant="text" className="self-start" onClick={() => fileRef.current?.click()}>
              {project.partsPhoto ? "Change photo" : "Add photo of what I have"}
            </Button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            data-testid="parts-file"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (file) a.setPartsPhoto(await compressImage(file));
              e.target.value = "";
            }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="font-label text-[13px]">YOUR SKILL</span>
        <ToggleGroup aria-label="Your skill" value={project.skill ? [project.skill] : []} onValueChange={(v) => v[0] && a.setSkill(v[0] as Skill)}>
          {SKILLS.map((s) => (
            <ToggleGroupItem key={s.id} value={s.id} className="text-[13px] leading-tight">{s.label}</ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <YesNo label="Make with others?" yes="Yes" no="Just me" value={project.withOthers} onChange={a.setWithOthers} />
      <YesNo label="Get paid for my part?" yes="Yes" no="Not now" value={project.getPaid} onChange={a.setGetPaid} />

      <Button variant="text" className="self-center text-ink-muted" onClick={a.useDemoProject}>Use demo project</Button>
    </Screen>
  );
}
