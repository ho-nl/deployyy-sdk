import type { ReactNode } from "react"
import { cn } from "@deployyy/ui/lib/utils"

/**
 * Console's exact showcase wrapper: a flat `<figure>` with a muted caption above
 * the component being demonstrated — NEVER a Card wrapper, so cards are never nested.
 */
export function Part({
  name,
  use,
  className,
  children,
}: {
  name: string
  use: string
  className?: string
  children: ReactNode
}) {
  return (
    <figure className={cn("flex min-w-0 flex-col gap-2", className)}>
      <figcaption className="text-xs leading-4.5 text-muted-foreground">
        <span className="font-medium text-foreground">{name}</span> {use}
      </figcaption>
      {children}
    </figure>
  )
}
