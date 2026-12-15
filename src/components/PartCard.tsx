"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { Avatar } from "@/components/art/Avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EVERYONE_BUSY, MAYA, ownerName } from "@/lib/board";
import { otherHelpers, pickForPart, suggestionLine } from "@/lib/match";
import type { BoardPart, Helper } from "@/lib/types";

interface Props {
  part: BoardPart;
  helpers: Helper[];
  style?: string;
  /** "Introduced by Nudgy · Leo said yes" on the part Nudgy found a person for */
  introNote?: string;
  onAsk: (helperId: string) => void;
  onMyself: () => void;
  onDone: () => void;
}

/** One standard part of the big project: open (ask someone), in progress (mark done) or done. */
export function PartCard({ part, helpers, style, introNote, onAsk, onMyself, onDone }: Props) {
  const [others, setOthers] = useState(false);
  const pick = part.status === "open" ? pickForPart(part, helpers, style) : null;
  const rest = pick ? otherHelpers(helpers, pick.helper.id) : [];
  const owner = ownerName(part.ownerId, helpers);
  const ownerAvatar = part.ownerId === MAYA ? "maya" : helpers.find((h) => h.id === part.ownerId)?.avatar;

  return (
    <article
      data-testid={`part-${part.id}`}
      data-status={part.status}
      className={`flex flex-col gap-2 rounded-[14px] bg-surface p-3 ${part.status === "in_progress" ? "border-[1.5px] border-red" : "border border-line"}`}
    >
      <div className="flex items-start gap-2">
        {part.status === "done" && <Check className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} aria-hidden />}
        <p className={`flex-1 text-[14px] leading-[1.35] ${part.status === "done" ? "text-ink-muted" : ""}`}>{part.title}</p>
        <Badge tone={part.status === "done" ? "muted" : "red"}>{part.needs}</Badge>
      </div>
      {part.sharedNote && part.status !== "done" && <p className="text-[12px] leading-[1.4] text-ink-muted" data-testid="shared-note">{part.sharedNote}</p>}

      {introNote && part.status === "open" && <p className="text-[12px] leading-[1.4]" data-testid="intro-note">{introNote}</p>}
      {part.status === "open" && pick && (
        <>
          <p className="text-[12px] text-red" data-testid="suggestion">{suggestionLine(pick)}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Button className="gap-1.5" onClick={() => onAsk(pick.helper.id)}>
              <Avatar name={pick.helper.avatar} size={22} />
              Ask {pick.helper.name}
            </Button>
            {rest.length > 0 && !others && <Button variant="text" onClick={() => setOthers(true)}>Ask someone else</Button>}
          </div>
          {others && (
            <div className="flex flex-wrap gap-2" data-testid="others">
              {rest.map((h) => (
                <Button key={h.id} variant="text" onClick={() => onAsk(h.id)}>Ask {h.name}</Button>
              ))}
            </div>
          )}
        </>
      )}
      {part.status === "open" && !pick && (
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[13px] text-ink-muted">{EVERYONE_BUSY}</p>
          <Button onClick={onMyself}>I&apos;ll do it myself</Button>
        </div>
      )}
      {part.status === "in_progress" && (
        <div className="flex flex-wrap items-center gap-2">
          {ownerAvatar && <Avatar name={ownerAvatar} size={22} />}
          <span className="text-[13px] text-red">{owner} is on it</span>
          <Button className="ml-auto" onClick={onDone}>Mark done</Button>
        </div>
      )}
      {part.status === "done" && owner && (
        <p className="flex items-center gap-1.5 text-[12px] text-ink-muted">
          {ownerAvatar && <Avatar name={ownerAvatar} size={20} />}
          {owner} · done
        </p>
      )}
    </article>
  );
}
