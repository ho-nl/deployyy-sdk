"use client"

import Link from "@deployyy/ui/Link"
import { useLinkStatus } from "next/link"
import { usePathname } from "@deployyy/ui/I18n"
import type { ReactNode } from "react"

import { Spinner } from "@deployyy/ui/Spinner"
import { Tooltip, TooltipContent, TooltipTrigger } from "@deployyy/ui/Tooltip"
import { cn } from "@deployyy/ui/lib/utils"

/**
 * Console's Location / Scope path primitives extracted from `AppPath.tsx` & `EnvironmentPath.tsx`:
 * renders hierarchical scope parts (e.g. Project → Resource) in a table's Location column
 * or a page heading, with clickable links that sit above full-row stretched links (`z-10`)
 * and show an inline `Spinner` while Next.js navigates.
 */
export function LocationPath({
  tight = true,
  className,
  children,
}: {
  /** Compact table cell spacing (`gap-2`) vs heading spacing (`gap-3`). */
  tight?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <span
      data-slot="location-path"
      className={cn(
        "inline-flex max-w-full min-w-0 items-center align-top",
        tight ? "gap-2 *:not-last:shrink-0" : "gap-3",
        className
      )}
    >
      {children}
    </span>
  )
}

/**
 * One segment of a `LocationPath`. When `href` is given (and differs from the
 * current pathname), renders a link above the stretched row link (`relative z-10`)
 * with an inline pending spinner on navigation.
 */
export function LocationPart({
  href,
  icon,
  iconOnly = false,
  label,
  className,
}: {
  href?: string
  icon?: ReactNode
  /** In compact multi-part table cells, show just the icon with the label in a tooltip. */
  iconOnly?: boolean
  label: string
  className?: string
}) {
  const pathname = usePathname()
  const content =
    iconOnly && icon ? (
      <Tooltip>
        <TooltipTrigger
          render={
            <span className="inline-flex shrink-0 items-center justify-center" />
          }
        >
          {icon}
        </TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    ) : (
      <span
        className={cn(
          "inline-flex min-w-0 items-center gap-1.5 truncate",
          className
        )}
      >
        {icon ? (
          <span className="inline-flex shrink-0 items-center justify-center">
            {icon}
          </span>
        ) : null}
        <span className="truncate">{label}</span>
      </span>
    )

  if (!href || href === pathname) return content

  return (
    <Link
      prefetch={false}
      href={href}
      className="relative z-10 inline-flex min-w-0 items-center text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <PendingLabel>{content}</PendingLabel>
    </Link>
  )
}

/** Replaces the link label with a centered inline spinner while navigation is pending. */
export function PendingLabel({ children }: { children: ReactNode }) {
  const { pending } = useLinkStatus()
  return (
    <span className="relative inline-flex min-w-0" aria-busy={pending || undefined}>
      <span className={pending ? "invisible inline-flex min-w-0" : "inline-flex min-w-0"}>
        {children}
      </span>
      {pending ? (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner className="size-3.5" />
        </span>
      ) : null}
    </span>
  )
}
