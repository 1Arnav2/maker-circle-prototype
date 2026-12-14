import type { RecapLine } from "@/lib/recap";

/** Vertical line in --line, red dots for done events, mono text. */
export function RecapTimeline({ lines }: { lines: RecapLine[] }) {
  return (
    <ol className="relative flex flex-col gap-3 pl-6" aria-label="Build recap">
      <span aria-hidden className="absolute top-2 bottom-2 left-[5px] w-[2px] bg-line" />
      {lines.map((l) => (
        <li key={l.label} className="relative text-[14px] leading-[1.35]">
          <span aria-hidden className="absolute top-[5px] -left-6 size-3 rounded-full bg-red" />
          <span className="text-ink-muted">{l.label} · </span>
          <span>{l.value}</span>
        </li>
      ))}
    </ol>
  );
}
