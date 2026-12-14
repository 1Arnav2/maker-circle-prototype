"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"
import { cn } from "cn"
import { XIcon } from "lucide-react"
import { useFrame } from "@/components/FrameContext"

/* Bottom sheet that lives inside the phone frame (docs/03 §3, §6). */
function Sheet({ ...props }: SheetPrimitive.Root.Props) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: SheetPrimitive.Popup.Props & { showCloseButton?: boolean }) {
  const frame = useFrame()
  return (
    <SheetPrimitive.Portal container={frame}>
      <SheetPrimitive.Backdrop
        data-slot="sheet-overlay"
        className="absolute inset-0 z-40 bg-ink/10 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0"
      />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        className={cn(
          "absolute inset-x-0 bottom-0 z-50 flex max-h-[85%] flex-col gap-3 overflow-y-auto rounded-t-[14px] border-t border-line bg-surface p-5 pb-6 text-ink shadow-[var(--shadow-sheet)] outline-none",
          "transition-transform duration-[220ms] ease-out data-ending-style:translate-y-full data-starting-style:translate-y-full",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            aria-label="Dismiss"
            className="absolute top-2 right-2 inline-flex size-11 items-center justify-center rounded-[12px] text-ink"
          >
            <XIcon className="size-5" strokeWidth={1.75} />
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPrimitive.Portal>
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return <SheetPrimitive.Title data-slot="sheet-title" className={cn("font-label text-[15px]", className)} {...props} />
}

function SheetDescription({ className, ...props }: SheetPrimitive.Description.Props) {
  return <SheetPrimitive.Description data-slot="sheet-description" className={cn("text-[14px] leading-[1.45]", className)} {...props} />
}

export { Sheet, SheetContent, SheetTitle, SheetDescription }
