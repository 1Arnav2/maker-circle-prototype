"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";

/** Small back link at the top of a screen. */
export function BackLink({ href, label = "Back", className = "text-ink" }: { href: string; label?: string; className?: string }) {
  return (
    <Link href={href} data-testid="back-link" className={`-ml-1 inline-flex min-h-11 items-center gap-0.5 self-start pr-2 font-mono text-[13px] underline underline-offset-2 ${className}`}>
      <ChevronLeft className="size-4" strokeWidth={1.75} aria-hidden />
      {label}
    </Link>
  );
}
