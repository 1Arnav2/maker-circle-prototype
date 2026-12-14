import type { ReactNode } from "react";
import { cn } from "cn";

/** Screen body: 20 px padding, 12 px gaps, optional sticky primary action at the bottom. */
export function Screen({ children, action, className }: { children: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div data-screen-bg className={cn("flex min-h-full flex-1 flex-col", className)}>
      <div className="flex flex-1 flex-col gap-3 px-5 pt-1 pb-4">{children}</div>
      {action && <div className="sticky bottom-0 z-10 bg-bg px-5 pt-2 pb-4">{action}</div>}
    </div>
  );
}

export function ScreenTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h1 className={cn("font-label text-[26px] leading-[1.1]", className)}>{children}</h1>;
}
