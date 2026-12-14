"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import { cn } from "cn"

/* Segmented single-choice control. Pressed: red outline, red text. */
function ToggleGroup({ className, ...props }: ToggleGroupPrimitive.Props) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      className={cn("grid auto-cols-fr grid-flow-col gap-2", className)}
      {...props}
    />
  )
}

function ToggleGroupItem({ className, ...props }: TogglePrimitive.Props) {
  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      className={cn(
        "inline-flex min-h-11 items-center justify-center rounded-[12px] border-[1.5px] border-line bg-surface px-2 text-center text-ink outline-none transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red",
        "data-[pressed]:border-red data-[pressed]:text-red",
        className
      )}
      {...props}
    />
  )
}

export { ToggleGroup, ToggleGroupItem }
