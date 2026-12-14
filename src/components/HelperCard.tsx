import { Avatar } from "@/components/art/Avatar";
import { Badge } from "@/components/ui/badge";
import { asksLabel } from "@/lib/board";
import type { Helper } from "@/lib/types";

export function HelperCard({ helper }: { helper: Helper }) {
  const full = helper.asksLeft <= 0;
  return (
    <li
      data-testid={`helper-${helper.id}`}
      data-full={full}
      aria-disabled={full}
      className={`flex min-w-0 flex-col gap-1.5 rounded-[14px] border p-2.5 ${full ? "border-line bg-bg" : "border-line bg-surface"}`}
    >
      <div className="flex items-center gap-2">
        <Avatar name={helper.avatar} size={28} muted={full} />
        <span className={`font-label text-[14px] ${full ? "text-disabled" : ""}`}>{helper.name}</span>
      </div>
      <div className="flex flex-wrap gap-1">
        {helper.skills.map((s) => (
          <Badge key={s} tone={full ? "muted" : "red"}>{s}</Badge>
        ))}
      </div>
      <span className={`mt-auto text-[12px] ${full ? "text-ink-muted" : ""}`}>{asksLabel(helper.asksLeft)}</span>
    </li>
  );
}
