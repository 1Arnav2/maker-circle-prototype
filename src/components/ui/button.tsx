import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

/* Restyled with tokens from docs/03 §4: primary, secondary, text. */
const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap outline-none select-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "font-label h-[52px] w-full rounded-[12px] bg-red px-4 text-[15px] text-bg active:bg-red-deep disabled:bg-disabled disabled:text-surface",
        secondary:
          "font-label h-11 min-w-11 rounded-[12px] border-[1.5px] border-ink bg-transparent px-3 text-[13px] text-ink active:bg-surface disabled:border-disabled disabled:text-disabled",
        text:
          "min-h-11 px-1 font-mono text-[13px] text-ink underline underline-offset-2",
      },
    },
    defaultVariants: { variant: "secondary" },
  }
)

function Button({
  className,
  variant,
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
