import * as React from "react"
import { cn } from "cn"

/* Pill tag: 1.5 px red outline, red mono 12 px (deck "7 POWERS" tags). */
function Badge({
  className,
  tone = "red",
  ...props
}: React.ComponentProps<"span"> & { tone?: "red" | "muted" | "solid" }) {
  return (
    <span
      data-slot="badge"
      className={cn(
        "inline-flex items-center rounded-full border-[1.5px] px-2 py-[1px] font-mono text-[12px] leading-[18px] whitespace-nowrap",
        tone === "red" && "border-red text-red",
        tone === "muted" && "border-disabled text-ink-muted",
        tone === "solid" && "border-red bg-red text-bg",
        className
      )}
      {...props}
    />
  )
}

export { Badge }
