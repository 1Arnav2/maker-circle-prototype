"use client";

import { useEffect, useState } from "react";
import { Volume2 } from "lucide-react";
import { ConceptArt } from "./art/ConceptArt";
import { playStory, stopStory } from "./stories";
import { sizeScale } from "@/lib/visualize";
import type { Concept, ProjectPack } from "@/lib/types";

/** The finished map. Tap a glowing block: the speaker rings, a neighbor's story plays, the caption shows. */
export function TalkingMap({ pack, concept, tweaks }: { pack: ProjectPack; concept: Concept; tweaks: Record<string, string> }) {
  const [playing, setPlaying] = useState<string | null>(null);
  useEffect(() => () => stopStory(), []);
  const story = pack.stories.find((s) => s.id === playing);
  // Hotspots follow the drawing, which the size tweak scales around the center.
  const k = sizeScale(tweaks, pack);
  const at = (v: number) => `${50 + (v - 50) * k}%`;

  return (
    <div className="flex flex-col gap-3">
      <div className="relative mx-auto aspect-square w-full max-w-[320px]" data-testid="talking-map">
        <ConceptArt pack={pack} concept={concept} tweaks={tweaks} landmarks={pack.stories} className="block h-full w-full" label={`The finished ${concept.name} ${pack.noun}`} />
        {pack.stories.map((s) => {
          const on = s.id === playing;
          return (
            <button
              key={s.id}
              type="button"
              aria-pressed={on}
              aria-label={`${s.place} block, ${s.borough}`}
              data-testid={`block-${s.id}`}
              onClick={() => {
                setPlaying(s.id);
                playStory(s);
              }}
              style={{ left: at(s.x), top: at(s.y) }}
              className="absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full"
            >
              <span aria-hidden className={`absolute inset-1.5 rounded-full border-[2.5px] ${on ? "border-red" : "border-transparent"}`} />
              {on && (
                <>
                  <span aria-hidden className="mc-speak absolute inset-1.5 rounded-full border-2 border-red" />
                  <span aria-hidden className="mc-speak-2 absolute inset-1.5 rounded-full border-2 border-red" />
                </>
              )}
              {!on && <span aria-hidden className="mc-ring absolute inset-2 rounded-full border-2 border-red" />}
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="min-h-[96px]">
        {story ? (
          <div className="flex flex-col gap-1.5 rounded-[14px] border-[1.5px] border-red bg-surface p-3 text-ink" data-testid="story-caption">
            <p className="font-label flex items-center gap-1.5 text-[13px] text-red">
              <Volume2 className="size-4" strokeWidth={2} aria-hidden />
              {story.place.toUpperCase()} · {story.borough.toUpperCase()}
            </p>
            <p className="text-[15px] leading-[1.45]">&quot;{story.line}&quot;</p>
            <p className="text-[12px] text-ink-muted">{story.speaker}</p>
          </div>
        ) : (
          <p className="pt-2 text-center text-[15px]" data-testid="tap-hint">{pack.unveilCaption}</p>
        )}
      </div>
    </div>
  );
}
