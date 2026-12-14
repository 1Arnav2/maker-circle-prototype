import { CheckpointArt } from "./CheckpointArt";
import { PartsArt } from "./PartsArt";

/** Renders a photo: an art key from the seed, or a data URL the maker picked. */
export function Photo({ photo, className, alt = "Photo" }: { photo: string; className?: string; alt?: string }) {
  if (photo.startsWith("data:")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo} alt={alt} className={`object-cover ${className ?? ""}`} />;
  }
  if (photo === "parts-maya") return <PartsArt className={className} />;
  return <CheckpointArt className={className} />;
}
