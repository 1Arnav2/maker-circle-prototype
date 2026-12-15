"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { preload } from "react-dom";
import { MotionConfig, motion, preloadFeatures } from "motion/react";
import { PhoneFrame } from "./PhoneFrame";
import { Stepper } from "./Stepper";
import { ResetButton } from "./ResetButton";
import { preloadStories } from "./stories";
import { getPack } from "@/data/projects";
import { packFromSearch } from "@/lib/pack";
import { canonicalPath, STEPPER } from "@/lib/stage";
import { useDemoStore, useHydrated } from "@/store/useDemoStore";

const ROUTES = ["/", "/visualize", "/build", "/circle", "/finish"];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const stage = useDemoStore((s) => s.project.stage);
  const packId = useDemoStore((s) => s.project.packId);
  const circleSkipped = useDemoStore((s) => !s.project.circleJoined);
  const reset = useDemoStore((s) => s.reset);
  const pack = getPack(packId);

  // Images used later in the demo are fetched now so they work offline (PRD G5).
  preload("/img/incraftibles-logo-cream.png", { as: "image" });

  // Each screen opens at its top, not at the scroll position of the one before.
  useEffect(() => {
    document.getElementById("screen")?.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    // Prefetch every screen so client navigation keeps working offline.
    for (const r of ROUTES) router.prefetch(r);
    // Motion lazy-loads its layout and drag features on first use; fetch them now.
    void preloadFeatures();
    // The talking map's clips, so the map talks offline.
    preloadStories(getPack("map").stories);
  }, [router]);

  useEffect(() => {
    if (!hydrated) return;
    const params = new URLSearchParams(window.location.search);
    const wanted = packFromSearch(window.location.search);
    const current = useDemoStore.getState().project.packId;
    if (params.get("reset") === "1" || (wanted && wanted !== current)) {
      reset(wanted ?? current);
      router.replace("/");
    }
  }, [hydrated, reset, router]);

  const path = canonicalPath(pathname);
  const seg = STEPPER.find((s) => s.href === path);
  const caption = seg && (
    <>
      <p className="font-label text-[13px] text-red">{seg.label}</p>
      <p className="text-[18px] leading-[1.45]">{pack.captions[seg.stage]}</p>
    </>
  );

  return (
    <MotionConfig reducedMotion="user">
      <PhoneFrame
        caption={hydrated ? caption : undefined}
        header={<Stepper pathname={pathname} furthest={hydrated ? stage : "start"} skipped={hydrated && circleSkipped ? ["circle"] : []} />}
        footer={
          <>
            {pathname === "/finish" ? (
              <span />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/img/incraftibles-logo-red.png" alt="The Incraftibles" width={73} height={18} className="h-[18px] w-auto" />
            )}
            <ResetButton />
          </>
        }
      >
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="flex min-h-full shrink-0 flex-col"
        >
          {children}
        </motion.div>
      </PhoneFrame>
    </MotionConfig>
  );
}
