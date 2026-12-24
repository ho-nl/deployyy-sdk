"use client"

import Link from "next/link"
import {
  BoxesIcon,
  CheckIcon,
  ChevronsUpDownIcon,
  LayersIcon,
  SparklesIcon,
} from "lucide-react"

import { BrandMark } from "@deployyy/ui/BrandMark"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@deployyy/ui/DropdownMenu"
import { SidebarTrigger } from "@deployyy/ui/Sidebar"

export interface SwitcherProduct {
  slug: string
  name: string
  origin: string
  icon?: string | null
  visibility?: string
}

function productIcon(icon?: string | null, slug?: string) {
  if (icon === "layers" || slug === "console") return LayersIcon
  if (icon === "boxes" || slug === "demo") return BoxesIcon
  return SparklesIcon
}

/**
 * Exact Console brand row at the top of the navigation:
 * logo + live product switcher + collapse button when expanded,
 * logo morphing with blur/scale into the expand button on hover when folded.
 */
export function ProductSwitcher({
  currentSlug,
  currentName,
  products,
  activeTeamSlug,
}: {
  currentSlug: string
  currentName: string
  products: readonly SwitcherProduct[]
  activeTeamSlug?: string
}) {
  const list: readonly SwitcherProduct[] =
    products.length > 0
      ? products
      : [{ slug: currentSlug, name: currentName, origin: "" }]

  return (
    <div
      data-testid="topbar-brand-cell"
      className="flex h-12 shrink-0 items-center justify-between gap-2 overflow-hidden px-3"
    >
      <div className="group/brand relative flex min-w-0 items-center gap-1.5">
        <div className="relative flex size-9 shrink-0 items-center justify-center">
          <Link
            prefetch={false}
            href="/"
            aria-label={currentName}
            className="flex size-9 items-center justify-center rounded-popover transition-[opacity,scale,filter] duration-250 ease-emphasized motion-reduce:transition-none sidebar-folded:group-focus-within/brand:scale-75 sidebar-folded:group-focus-within/brand:opacity-0 sidebar-folded:group-focus-within/brand:blur-[2px] sidebar-folded:group-hover/brand:scale-75 sidebar-folded:group-hover/brand:opacity-0 sidebar-folded:group-hover/brand:blur-[2px] sidebar-secondary:scale-100! sidebar-secondary:opacity-100! sidebar-secondary:blur-none!"
          >
            <BrandMark className="h-6 w-auto" />
          </Link>
          <SidebarTrigger
            direction="expand"
            tooltip="Expand navigation"
            shortcut={["⌘", "B"]}
            data-testid="sidebar-rail-trigger"
            className="pointer-events-none absolute inset-0 m-auto hidden scale-75 opacity-0 blur-[2px] md:inline-flex sidebar-folded:pointer-events-auto sidebar-folded:group-hover/brand:scale-100 sidebar-folded:group-hover/brand:opacity-100 sidebar-folded:group-hover/brand:blur-none sidebar-folded:focus-visible:scale-100 sidebar-folded:focus-visible:opacity-100 sidebar-folded:focus-visible:blur-none sidebar-secondary:hidden!"
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            data-testid="topbar-wordmark"
            className="flex min-w-0 items-center gap-1 rounded-popover px-1.5 py-1 text-heading font-semibold tracking-tight text-sidebar-accent-foreground transition-[opacity,visibility,background-color] duration-200 ease-emphasized hover:bg-sidebar-hover motion-reduce:transition-none sidebar-folded:pointer-events-none sidebar-folded:invisible sidebar-folded:opacity-0"
          >
            <span className="truncate">{currentName}</span>
            <ChevronsUpDownIcon className="size-3.5 shrink-0 text-sidebar-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-56">
            {list.map((item) => {
              const Icon = productIcon(item.icon, item.slug)
              const active = item.slug === currentSlug
              const host = item.origin.replace(/^https?:\/\//, "")
              const href = item.origin
                ? activeTeamSlug
                  ? `${item.origin.replace(/\/$/, "")}/${encodeURIComponent(activeTeamSlug)}`
                  : item.origin
                : "/"
              return (
                <DropdownMenuItem
                  key={item.slug}
                  render={
                    active ? (
                      <Link prefetch={false} href="/" />
                    ) : (
                      <a href={href} />
                    )
                  }
                >
                  <Icon className="size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{item.name}</div>
                    {host ? (
                      <div className="truncate text-xs text-muted-foreground">
                        {host}
                      </div>
                    ) : null}
                  </div>
                  {active ? (
                    <CheckIcon className="ml-auto size-3.5 shrink-0 text-primary" />
                  ) : null}
                </DropdownMenuItem>
              )
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <SidebarTrigger
        direction="collapse"
        tooltip="Collapse navigation"
        shortcut={["⌘", "B"]}
        data-testid="brand-sidebar-trigger"
        className="hidden shrink-0 md:inline-flex sidebar-folded:pointer-events-none sidebar-folded:invisible sidebar-folded:scale-75 sidebar-folded:opacity-0 sidebar-folded:blur-[2px]"
      />
    </div>
  )
}
