"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { preload } from "react-dom";
import { motion, preloadFeatures } from "motion/react";
import { PhoneFrame } from "./PhoneFrame";
import { Stepper } from "./Stepper";
import { ResetButton } from "./ResetButton";
import { useDemoStore, useHydrated } from "@/store/useDemoStore";

const ROUTES = ["/", "/scope", "/build", "/circle", "/finish"];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const stage = useDemoStore((s) => s.project.stage);
  const circleSkipped = useDemoStore((s) => !s.project.circlePostId);
  const reset = useDemoStore((s) => s.reset);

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
  }, [router]);

  useEffect(() => {
    if (!hydrated) return;
    if (new URLSearchParams(window.location.search).get("reset") === "1") {
      reset();
      router.replace("/");
    }
  }, [hydrated, reset, router]);

  return (
    <PhoneFrame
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
        className="flex min-h-full flex-col"
      >
        {children}
      </motion.div>
    </PhoneFrame>
  );
}
