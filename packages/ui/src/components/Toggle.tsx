"use client"

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "../lib/utils"

/** Polaris press button: a secondary button that stays pressed. */
const toggleVariants = cva(
  "group/toggle relative inline-flex items-center justify-center gap-0.5 rounded-full text-xs font-medium whitespace-nowrap transition-[background-color,box-shadow,transform] duration-400 ease-emphasized outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid active:[transform:scale(0.97)] active:shadow-button-inset disabled:pointer-events-none disabled:bg-disabled disabled:text-disabled-foreground disabled:shadow-none data-pressed:bg-secondary-active data-pressed:shadow-button-inset motion-reduce:transition-none dark:data-pressed:bg-secondary-active [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-secondary text-secondary-foreground shadow-button hover:bg-secondary-hover focus-visible:bg-secondary-hover active:bg-secondary-active",
        outline:
          "bg-card text-foreground shadow-button-page hover:bg-accent focus-visible:bg-accent active:bg-accent dark:bg-muted dark:hover:bg-secondary",
      },
      size: {
        default:
          "h-7 min-w-7 px-3 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        sm: "h-6 min-w-6 px-2 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        lg: "h-8 min-w-8 px-3 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Toggle({
  className,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
