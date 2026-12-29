"use client"

import Link from "@deployyy/ui/Link"
import type { ReactNode } from "react"

import { BrandMark } from "@deployyy/ui/BrandMark"
import { SidebarTrigger } from "@deployyy/ui/Sidebar"
import { useT } from "@deployyy/ui/I18n"

export interface SwitcherProduct {
  slug: string
  name: string
  origin: string
  icon?: string | null
  visibility?: string
}

/**
 * Brand row at the top of the navigation sidebar:
 * product mark + product name + collapse button when expanded,
 * logo morphing with blur/scale into the expand button on hover when folded.
 * Ecosystem app switching lives in the top-right `AppSwitcher`.
 */
export function ProductSwitcher({
  currentName,
  icon,
  href = "/",
}: {
  currentSlug?: string
  currentName: string
  icon?: ReactNode
  href?: string
  products?: readonly SwitcherProduct[]
  activeTeamSlug?: string
}) {
  const t = useT()
  return (
    <div
      data-testid="topbar-brand-cell"
      className="flex h-12 shrink-0 items-center justify-between gap-1 overflow-hidden px-2.5"
    >
      <div className="group/brand relative flex min-w-0 items-center gap-1.5">
        <div className="relative flex size-9 shrink-0 items-center justify-center">
          <Link
            prefetch={false}
            href={href}
            aria-label={currentName}
            className="flex size-9 items-center justify-center rounded-popover transition-[opacity,scale,filter] duration-250 ease-emphasized motion-reduce:transition-none sidebar-folded:group-focus-within/brand:scale-75 sidebar-folded:group-focus-within/brand:opacity-0 sidebar-folded:group-focus-within/brand:blur-[2px] sidebar-folded:group-hover/brand:scale-75 sidebar-folded:group-hover/brand:opacity-0 sidebar-folded:group-hover/brand:blur-[2px] sidebar-secondary:scale-100! sidebar-secondary:opacity-100! sidebar-secondary:blur-none!"
          >
            {icon ?? <BrandMark className="h-6 w-auto" />}
          </Link>
          <SidebarTrigger
            direction="expand"
            tooltip={t("Expand navigation")}
            shortcut={["⌘", "B"]}
            data-testid="sidebar-rail-trigger"
            className="pointer-events-none absolute inset-0 m-auto hidden scale-75 opacity-0 blur-[2px] md:inline-flex sidebar-folded:pointer-events-auto sidebar-folded:group-hover/brand:scale-100 sidebar-folded:group-hover/brand:opacity-100 sidebar-folded:group-hover/brand:blur-none sidebar-folded:focus-visible:scale-100 sidebar-folded:focus-visible:opacity-100 sidebar-folded:focus-visible:blur-none sidebar-secondary:hidden!"
          />
        </div>
        <Link
          prefetch={false}
          href={href}
          data-testid="topbar-wordmark"
          className="flex min-w-0 items-center rounded-popover px-1 py-1 text-sm font-semibold tracking-tight text-sidebar-accent-foreground transition-[opacity,visibility,background-color] duration-200 ease-emphasized hover:bg-sidebar-hover motion-reduce:transition-none sidebar-folded:pointer-events-none sidebar-folded:invisible sidebar-folded:opacity-0"
        >
          <span className="truncate">{currentName}</span>
        </Link>
      </div>
      <SidebarTrigger
        direction="collapse"
        tooltip={t("Collapse navigation")}
        shortcut={["⌘", "B"]}
        data-testid="brand-sidebar-trigger"
        className="hidden shrink-0 md:inline-flex sidebar-folded:pointer-events-none sidebar-folded:invisible sidebar-folded:scale-75 sidebar-folded:opacity-0 sidebar-folded:blur-[2px]"
      />
    </div>
  )
}
