import * as React from "react"

import { passwordManagerProps } from "../lib/passwordManagerProps"
import { cn } from "../lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      {...passwordManagerProps(props.autoComplete)}
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-control bg-card px-3 py-1.5 text-base shadow-input outline-none placeholder:text-muted-foreground focus-visible:bg-card focus-visible:shadow-input-focus enabled:not-focus-visible:not-read-only:hover:bg-accent enabled:not-focus-visible:not-read-only:hover:shadow-input-hover disabled:cursor-not-allowed disabled:bg-transparent disabled:text-disabled-foreground disabled:shadow-input-disabled aria-invalid:shadow-input-critical aria-invalid:focus-visible:shadow-input-critical-focus md:text-sm dark:focus-visible:bg-muted dark:aria-invalid:bg-critical-surface [&[readonly]]:bg-muted [&[readonly]]:shadow-none",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
