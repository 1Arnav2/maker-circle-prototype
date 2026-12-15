"use client";

import { useState, type ReactNode } from "react";
import { FrameContext } from "./FrameContext";

/** 390x844 frame centered on cream at desktop; full-bleed under 500 px (PRD G1). A caption sits beside it for the projector. */
export function PhoneFrame({ header, footer, caption, children }: { header: ReactNode; footer: ReactNode; caption?: ReactNode; children: ReactNode }) {
  const [frame, setFrame] = useState<HTMLElement | null>(null);
  return (
    <div className="relative flex min-h-dvh items-center justify-center bg-bg min-[500px]:p-6">
      <div className="relative w-full min-w-0 min-[500px]:w-auto">
        {caption && (
          <aside data-testid="projector-caption" className="absolute top-1/2 right-full mr-12 hidden w-[300px] -translate-y-1/2 flex-col gap-3 min-[1100px]:flex">
            {caption}
          </aside>
        )}
        <div
          ref={setFrame}
          data-testid="phone-frame"
          className="relative flex h-dvh w-full flex-col overflow-clip bg-bg min-[500px]:h-[844px] min-[500px]:w-[390px] min-[500px]:rounded-[36px] min-[500px]:border-[1.5px] min-[500px]:border-ink"
        >
          <FrameContext.Provider value={frame}>
            <header className="shrink-0 px-4 pt-[max(20px,env(safe-area-inset-top))] pb-3 min-[500px]:pt-5">{header}</header>
            <main id="screen" className="relative flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {children}
            </main>
            <footer className="flex min-h-12 shrink-0 items-center justify-between border-t border-line px-5 pb-[env(safe-area-inset-bottom)] min-[500px]:pb-0">{footer}</footer>
          </FrameContext.Provider>
        </div>
      </div>
    </div>
  );
}
