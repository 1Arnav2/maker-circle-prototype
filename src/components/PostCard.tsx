"use client";

import { useState } from "react";
import { Avatar } from "@/components/art/Avatar";
import { Photo } from "@/components/art/Photo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OWNER_NAMES } from "@/data/seed";
import { EVERYONE_BUSY } from "@/lib/board";
import { suggestionLine, type Pick } from "@/lib/match";
import type { Helper, Post } from "@/lib/types";

interface Props {
  post: Post;
  helpers: Helper[];
  /** Maya's card only: the suggestion (null when everyone is full) and who else can be asked */
  match?: { pick: Pick | null; others: Helper[] };
  onAsk?: (helperId: string) => void;
  onUnblock?: () => void;
  onSelfUnblock?: () => void;
}

export function PostCard({ post, helpers, match, onAsk, onUnblock, onSelfUnblock }: Props) {
  const [choosing, setChoosing] = useState(false);
  const mine = post.owner === "maya";
  const matched = post.status === "matched";
  const helper = helpers.find((h) => h.id === post.helperId);
  return (
    <article
      data-testid={`post-${post.id}`}
      data-status={post.status}
      className={`flex flex-col gap-2 rounded-[14px] bg-surface p-3 ${matched ? "border-2 border-red" : "border border-line"}`}
    >
      <header className="flex items-center gap-2">
        <Avatar name={post.owner} size={28} />
        <span className="font-label text-[13px]">{OWNER_NAMES[post.owner] ?? post.owner}</span>
        {mine && <Badge tone="solid" className="ml-auto">Yours</Badge>}
      </header>

      <div className="flex gap-3">
        <p className="flex-1 text-[14px] leading-[1.4] font-bold">{post.title}</p>
        {post.photo && (
          <div className="h-[56px] w-[88px] shrink-0 overflow-hidden rounded-[8px] border border-line">
            <Photo photo={post.photo} alt="Checkpoint photo" className="h-full w-full" />
          </div>
        )}
      </div>

      {post.tried && <p className="text-[13px] leading-[1.4] text-ink-muted">Tried: {post.tried}</p>}

      <div className="flex flex-wrap gap-1">
        {post.tags.map((t) => <Badge key={t}>{t}</Badge>)}
      </div>

      {mine && post.status === "need_eyes" && match?.pick && (
        <div className="flex flex-col gap-2 border-t border-line pt-2">
          <p className="text-[13px] text-red" data-testid="suggestion">{suggestionLine(match.pick)}</p>
          <Button variant="primary" className="h-11" onClick={() => onAsk?.(match.pick!.helper.id)}>
            Ask {match.pick.helper.name}
          </Button>
          {match.others.length > 0 && !choosing && (
            <Button variant="text" className="self-center" onClick={() => setChoosing(true)}>Ask someone else</Button>
          )}
          {choosing && (
            <div className="flex flex-wrap gap-2" data-testid="other-helpers">
              {match.others.map((h) => (
                <Button key={h.id} onClick={() => onAsk?.(h.id)}>Ask {h.name}</Button>
              ))}
            </div>
          )}
        </div>
      )}

      {mine && post.status === "need_eyes" && match && !match.pick && (
        <div className="flex flex-col gap-2 border-t border-line pt-2" data-testid="everyone-busy">
          <p className="text-[13px] text-ink-muted">{EVERYONE_BUSY}</p>
          <Button onClick={onSelfUnblock}>I fixed it myself</Button>
        </div>
      )}

      {matched && helper && (
        <div className="flex items-center justify-between gap-2 border-t border-line pt-2">
          <span className="flex items-center gap-2 text-[13px] text-red">
            <Avatar name={helper.avatar} size={24} /> {helper.name} is on it
          </span>
          {mine && <Button onClick={onUnblock}>Mark unblocked</Button>}
        </div>
      )}

      {post.status === "unblocked" && post.fix && (
        <p className="border-t border-line pt-2 text-[13px] leading-[1.4]">
          <span className="font-label text-[12px]">WHAT FIXED IT </span>
          {post.fix}
        </p>
      )}
    </article>
  );
}
