"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";
import { Screen, ScreenTitle } from "@/components/Screen";
import { useScreen } from "@/components/useScreen";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Photo } from "@/components/art/Photo";
import { compressImage } from "@/components/compressImage";
import { useDemoStore } from "@/store/useDemoStore";
import type { Skill } from "@/lib/types";
import { ideaError } from "@/lib/start";

const SKILLS: { id: Skill; label: string }[] = [
  { id: "new", label: "New" },
  { id: "some", label: "Some experience" },
  { id: "experienced", label: "Experienced" },
];

export default function StartPage() {
  const ready = useScreen("/");
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const project = useDemoStore((s) => s.project);
  const fillDemo = useDemoStore((s) => s.useDemoProject);
  const setIdea = useDemoStore((s) => s.setIdea);
  const setSkill = useDemoStore((s) => s.setSkill);
  const setPartsPhoto = useDemoStore((s) => s.setPartsPhoto);
  const submitStart = useDemoStore((s) => s.submitStart);
  if (!ready) return null;

  const error = ideaError(project.idea);
  const canSubmit = !error;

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
              submitStart();
              router.push("/scope");
            }}
          >
            CHECK IF I CAN BUILD IT
          </Button>
        </div>
      }
    >
      <ScreenTitle className="pt-2">WHAT ARE YOU MAKING?</ScreenTitle>

      <Button variant="secondary" className="self-start" onClick={() => fillDemo()}>
        Use demo project
      </Button>

      <label className="flex flex-col gap-1.5">
        <span className="font-label text-[13px]">YOUR IDEA</span>
        <textarea
          value={project.idea}
          onChange={(e) => setIdea(e.target.value)}
          rows={4}
          placeholder="Describe it in a sentence or two."
          className="w-full resize-none rounded-[14px] border border-line bg-surface p-3 text-[16px] leading-[1.45] text-ink outline-none placeholder:text-ink-muted focus-visible:border-red"
        />
      </label>

      <div className="flex flex-col gap-1.5">
        <span className="font-label text-[13px]">YOUR PARTS</span>
        <div className="flex items-center gap-3 rounded-[14px] border border-line bg-surface p-3">
          <div className="flex h-[72px] w-[108px] shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-line bg-bg">
            {project.partsPhoto ? (
              <Photo photo={project.partsPhoto} alt="Parts photo" className="h-full w-full" />
            ) : (
              <Camera className="size-6 text-ink-muted" strokeWidth={1.75} aria-hidden />
            )}
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[13px] text-ink-muted">{project.partsPhoto ? "Parts photo added" : "A photo of what you have"}</span>
            <Button variant="text" className="self-start" onClick={() => fileRef.current?.click()}>
              {project.partsPhoto ? "Change photo" : "Add photo"}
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
              if (file) setPartsPhoto(await compressImage(file));
              e.target.value = "";
            }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="font-label text-[13px]">YOUR SKILL</span>
        <ToggleGroup
          aria-label="Your skill"
          value={project.skill ? [project.skill] : []}
          onValueChange={(v) => v[0] && setSkill(v[0] as Skill)}
        >
          {SKILLS.map((s) => (
            <ToggleGroupItem key={s.id} value={s.id} className="text-[13px] leading-tight">
              {s.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </Screen>
  );
}
