import { CheckIcon, MinusIcon, XIcon } from "lucide-react"

import { cn } from "../lib/utils"

/** The round marker of one step in a vertical stepper. */
export function StepMarker({
  state,
}: {
  state: "done" | "current" | "failed" | "stopped" | "ahead"
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full border bg-background",
        state === "done" && "border-primary bg-primary text-primary-foreground",
        state === "current" && "border-primary ring-4 ring-primary/15",
        state === "failed" &&
          "border-destructive bg-destructive text-primary-foreground",
        state === "stopped" && "text-muted-foreground"
      )}
    >
      {state === "done" ? (
        <CheckIcon className="size-3.5 animate-in duration-200 zoom-in-50 motion-reduce:animate-none" />
      ) : state === "failed" ? (
        <XIcon className="size-3.5" />
      ) : state === "stopped" ? (
        <MinusIcon className="size-3.5" />
      ) : state === "current" ? (
        <span className="size-2 animate-pulse rounded-full bg-primary motion-reduce:animate-none" />
      ) : null}
    </span>
  )
}
