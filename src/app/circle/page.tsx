"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { LayoutGroup, motion } from "motion/react";
import { Screen } from "@/components/Screen";
import { Eyebrow } from "@/components/Eyebrow";
import { useScreen } from "@/components/useScreen";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BoardColumn } from "@/components/BoardColumn";
import { HelperCard } from "@/components/HelperCard";
import { PostCard } from "@/components/PostCard";
import { COLUMNS, MAYA_POST_ID, postsByColumn } from "@/lib/board";
import { otherHelpers, pickHelper } from "@/lib/match";
import { useDemoStore } from "@/store/useDemoStore";

export default function CirclePage() {
  const ready = useScreen("/circle");
  const router = useRouter();
  const circle = useDemoStore((s) => s.circle);
  const a = useDemoStore.getState();
  const mine = circle.posts.find((p) => p.id === MAYA_POST_ID);
  const lastStatus = useRef(mine?.status);

  // When Maya's card changes column, keep it in view so the audience sees it move.
  useEffect(() => {
    if (!mine || mine.status === lastStatus.current) return;
    lastStatus.current = mine.status;
    const t = setTimeout(() => {
      document.querySelector(`[data-testid="post-${MAYA_POST_ID}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 280);
    return () => clearTimeout(t);
  }, [mine]);

  if (!ready) return null;

  const cols = postsByColumn(circle.posts);
  const pick = mine && mine.status === "need_eyes" ? pickHelper(mine, circle.helpers) : null;
  const match = { pick, others: otherHelpers(circle.helpers, pick?.helper.id) };
  const unblocked = mine?.status === "unblocked";

  return (
    <Screen
      action={
        unblocked ? (
          <Button
            variant="primary"
            onClick={() => {
              a.finish();
              router.push("/finish");
            }}
          >
            FINISH MY BUILD
          </Button>
        ) : undefined
      }
    >
      <Eyebrow>MAKER CIRCLE · COME WORK WITH US</Eyebrow>
      <Card tone="highlight" className="flex flex-col gap-1 py-3">
        <h1 className="font-label text-[22px] leading-[1.1]">{circle.title}</h1>
        <p className="text-[13px] leading-[1.35]">
          {circle.venue}
          <br />
          {circle.time}
        </p>
      </Card>

      <section className="flex flex-col gap-2" aria-label="Tonight's helpers">
        <h2 className="font-label text-[14px]">TONIGHT&apos;S HELPERS</h2>
        <ul className="grid grid-cols-2 gap-2">
          {circle.helpers.map((h) => (
            <HelperCard key={h.id} helper={h} />
          ))}
        </ul>
      </section>

      <LayoutGroup>
        {COLUMNS.map((c) => (
          <BoardColumn key={c.id} label={c.label} count={cols[c.id].length} testId={`col-${c.id}`}>
            {cols[c.id].map((p) => (
              <motion.div key={p.id} layout layoutId={p.id} transition={{ duration: 0.25, ease: "easeOut" }}>
                <PostCard
                  post={p}
                  helpers={circle.helpers}
                  match={p.id === MAYA_POST_ID ? match : undefined}
                  onAsk={(helperId) => a.askHelper(p.id, helperId)}
                  onUnblock={() => a.markUnblocked(p.id)}
                  onSelfUnblock={() => a.selfUnblock(p.id)}
                />
              </motion.div>
            ))}
          </BoardColumn>
        ))}
      </LayoutGroup>
    </Screen>
  );
}
