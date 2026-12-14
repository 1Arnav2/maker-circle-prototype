import * as React from "react"
import { cn } from "cn"

/* Card: surface, 1 px line border, radius 14. Highlight: solid red, cream text. */
function Card({
  className,
  tone = "default",
  ...props
}: React.ComponentProps<"div"> & { tone?: "default" | "highlight" }) {
  return (
    <div
      data-slot="card"
      data-tone={tone}
      className={cn(
        "rounded-[14px] p-4",
        tone === "highlight" ? "bg-red text-bg" : "border border-line bg-surface text-ink",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"h2">) {
  return <h2 data-slot="card-title" className={cn("font-label text-[14px] leading-tight", className)} {...props} />
}

export { Card, CardTitle }
