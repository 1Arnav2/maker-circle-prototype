"use client";

import { CheckpointArt } from "./CheckpointArt";
import { ConceptArt } from "./ConceptArt";
import { PartsArt } from "./PartsArt";
import { YarnShelfArt } from "./YarnShelfArt";
import { getPack } from "@/data/projects";
import { useDemoStore } from "@/store/useDemoStore";
import type { BoroughId } from "@/lib/mapGeometry";

/** Boroughs knit by the end of each map step, for checkpoint photos. */
const MAP_PROGRESS: Record<string, BoroughId[]> = {
  m1: ["manhattan"],
  m2: ["manhattan", "brooklyn"],
  m3: ["manhattan", "brooklyn"],
};

/** Renders a photo: an art key from the seed, or a data URL the maker picked. */
export function Photo({ photo, className, alt = "Photo" }: { photo: string; className?: string; alt?: string }) {
  const project = useDemoStore((s) => s.project);
  const pack = getPack(project.packId);
  if (photo.startsWith("data:")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo} alt={alt} className={`object-cover ${className ?? ""}`} />;
  }
  if (photo === "yarn-shelf") return <YarnShelfArt shelf={getPack("map").shelf} className={className} label={alt} />;
  if (photo === "parts-maya") return <PartsArt className={className} />;
  const stepId = photo.replace("checkpoint-", "");
  const concept = project.scope?.concepts?.find((c) => c.id === project.conceptId);
  if (pack.art === "map" && concept) {
    const bodega = pack.stories.find((s) => s.id === "bodega");
    return (
      <div className={`bg-surface ${className ?? ""}`} role="img" aria-label={alt}>
        <ConceptArt pack={pack} concept={concept} tweaks={project.tweaks} boroughs={MAP_PROGRESS[stepId]} landmarks={bodega && stepId !== "m1" ? [bodega] : []} className="block h-full w-full" label="" />
      </div>
    );
  }
  return <CheckpointArt className={className} />;
}
