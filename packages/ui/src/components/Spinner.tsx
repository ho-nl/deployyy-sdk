import type { ComponentProps } from "react"

import { cn } from "../lib/utils"

/** The Polaris 20px loading spinner: a grey track with a turning arc. */
export function Spinner({ className, ...props }: ComponentProps<"svg">) {
  return (
    <svg
      data-slot="spinner"
      viewBox="0 0 20 20"
      aria-hidden
      className={cn(
        "size-5 animate-[spin_500ms_linear_infinite] motion-reduce:animate-[spin_1.5s_linear_infinite]",
        className
      )}
      {...props}
    >
      <circle
        cx="10"
        cy="10"
        r="7"
        fill="none"
        strokeWidth="2"
        className="stroke-disabled-foreground"
      />
      <path
        d="M17 10a7 7 0 0 0-7-7"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        className="stroke-foreground"
      />
    </svg>
  )
}
