"use client"

import type { ReactNode } from "react"
import { cn } from "@deployyy/ui/lib/utils"
import { useT } from "@deployyy/ui/I18n"

/**
 * Centered two-column detail editor layout extracted directly from Deployyy Console's
 * `BoardLayout`: 1040px max-width with a fluid main column and a sticky 17.5rem
 * right-hand metadata rail.
 *
 * Always use this inside a `ConsolePage` / `TeamPage` for rich detail editors
 * (never let a detail form stretch full-width).
 */
export function DetailLayout({
  main,
  aside,
  asideLabel: ownAsideLabel,
  className,
}: {
  main: ReactNode
  aside: ReactNode
  asideLabel?: string
  className?: string
}) {
  const t = useT()
  const asideLabel = ownAsideLabel ?? t("Details")
  return (
    <div className={cn("@container/detail-layout", className)}>
      <div className="mx-auto grid w-full max-w-[1040px] grid-cols-1 items-start gap-8 @min-[52rem]/detail-layout:grid-cols-[minmax(0,1fr)_17.5rem] @min-[52rem]/detail-layout:gap-10">
        <div className="flex min-w-0 flex-col gap-6">{main}</div>
        <aside
          data-slot="page-aside"
          aria-label={asideLabel}
          className="min-w-0 @min-[52rem]/detail-layout:sticky @min-[52rem]/detail-layout:top-6"
        >
          {aside}
        </aside>
      </div>
    </div>
  )
}
