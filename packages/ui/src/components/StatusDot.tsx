import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "../lib/utils"

const statusDotVariants = cva(
  "inline-block size-2 shrink-0 rounded-[2px] outline-2 outline-solid corner-superellipse",
  {
    variants: {
      tone: {
        success: "bg-success outline-success-fill",
        warning: "bg-warning outline-warning-fill",
        critical: "bg-critical outline-critical-fill",
        info: "bg-info outline-info-fill",
        neutral: "bg-icon-secondary outline-secondary",
      },
    },
    defaultVariants: { tone: "neutral" },
  }
)

/** A small square that shows a state before its label. */
function StatusDot({
  className,
  tone,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof statusDotVariants>) {
  return (
    <span
      data-slot="status-dot"
      aria-hidden
      className={cn(statusDotVariants({ tone }), className)}
      {...props}
    />
  )
}

export { StatusDot }
