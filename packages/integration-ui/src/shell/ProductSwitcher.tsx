"use client"

import {
  BoxesIcon,
  CheckIcon,
  ChevronsUpDownIcon,
  ExternalLinkIcon,
  LayersIcon,
  PanelLeftIcon,
} from "lucide-react"
import * as React from "react"

import { BrandMark } from "@deployyy/ui/BrandMark"
import { PopoverOrSheet } from "@deployyy/ui/PopoverOrSheet"
import { SidebarHeader, useSidebar } from "@deployyy/ui/Sidebar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@deployyy/ui/Tooltip"
import { cn } from "@deployyy/ui/lib/utils"

export interface SwitcherProduct {
  slug: string
  name: string
  origin: string
  icon?: string | null
  visibility?: string
}

function ProductIcon({
  icon,
  slug,
}: {
  icon?: string | null
  slug: string
}) {
  if (slug === "console" || icon === "layers") {
    return <LayersIcon className="size-4 shrink-0 text-muted-foreground" />
  }
  return <BoxesIcon className="size-4 shrink-0 text-muted-foreground" />
}

/**
 * Console-exact top brand header:
 * - Expanded: `<BrandMark />` + ProductSwitcher dropdown + collapse trigger (`⌘B`).
 * - Collapsed (folded rail): `<BrandMark />` morphing on hover into `PanelLeftIcon` expand button (`⌘B`).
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
  const { folded, isMobile, toggleSidebar } = useSidebar()
  const [open, setOpen] = React.useState(false)

  const list =
    products.length > 0
      ? products
      : [{ slug: currentSlug, name: currentName, origin: "" }]

  const brandTrigger = (
    <button
      type="button"
      data-testid="product-switcher"
      className="group/brand inline-flex h-8 min-w-0 flex-1 items-center gap-2 rounded-element px-2 text-left text-sm font-medium text-sidebar-accent-foreground transition-colors hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-sidebar-ring"
    >
      <BrandMark className="h-[18px] w-auto text-sidebar-accent-foreground" />
      <span
        data-slot="sidebar-label"
        className="min-w-0 flex-1 truncate font-semibold tracking-tight"
      >
        {currentName}
      </span>
      <ChevronsUpDownIcon
        data-slot="sidebar-label"
        className="size-3.5 shrink-0 text-sidebar-muted-foreground"
      />
    </button>
  )

  return (
    <SidebarHeader className="h-12 flex-row items-center gap-1 px-2.5">
      {folded && !isMobile ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <button
                type="button"
                aria-label="Expand sidebar"
                data-testid="sidebar-expand"
                onClick={toggleSidebar}
                className="group/expand relative flex size-9 items-center justify-center rounded-element text-sidebar-accent-foreground transition-colors hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-sidebar-ring"
              />
            }
          >
            <BrandMark className="h-[18px] w-auto text-sidebar-accent-foreground transition-[opacity,transform] duration-200 group-hover/expand:scale-90 group-hover/expand:opacity-0" />
            <PanelLeftIcon className="absolute size-4 scale-90 text-sidebar-accent-foreground opacity-0 transition-[opacity,transform] duration-200 group-hover/expand:scale-100 group-hover/expand:opacity-100" />
          </TooltipTrigger>
          <TooltipContent
            side="right"
            className="dark bg-[#141414] text-sidebar-accent-foreground ring-1 ring-white/10"
          >
            Expand sidebar <kbd className="ml-1 opacity-70">⌘B</kbd>
          </TooltipContent>
        </Tooltip>
      ) : (
        <>
          <PopoverOrSheet
            open={open}
            onOpenChange={setOpen}
            side="bottom"
            align="start"
            sideOffset={6}
            title="Switch product"
            className="w-60 p-1.5"
            trigger={brandTrigger}
          >
            <div className="flex flex-col gap-0.5">
              <div className="px-2 py-1 text-xs font-medium text-muted-foreground">
                Deployyy Platform
              </div>
              {list.map((p) => {
                const isCurrent = p.slug === currentSlug
                const href = p.origin
                  ? activeTeamSlug
                    ? `${p.origin.replace(/\/$/, "")}/${encodeURIComponent(activeTeamSlug)}`
                    : p.origin
                  : "/"
                return (
                  <a
                    key={p.slug}
                    href={href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex h-8 items-center gap-2.5 rounded-option px-2 text-sm text-foreground transition-colors hover:bg-muted",
                      isCurrent && "bg-muted font-medium"
                    )}
                  >
                    <ProductIcon icon={p.icon} slug={p.slug} />
                    <span className="min-w-0 flex-1 truncate">{p.name}</span>
                    {isCurrent ? (
                      <CheckIcon className="size-3.5 shrink-0 text-foreground" />
                    ) : (
                      <ExternalLinkIcon className="size-3 shrink-0 text-muted-foreground" />
                    )}
                  </a>
                )
              })}
            </div>
          </PopoverOrSheet>

          {!isMobile ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <button
                    type="button"
                    aria-label="Collapse sidebar"
                    data-testid="sidebar-collapse"
                    onClick={toggleSidebar}
                    className="flex size-7 shrink-0 items-center justify-center rounded-element text-sidebar-muted-foreground transition-colors hover:bg-sidebar-hover hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring"
                  />
                }
              >
                <PanelLeftIcon className="size-4" />
              </TooltipTrigger>
              <TooltipContent
                side="right"
                className="dark bg-[#141414] text-sidebar-accent-foreground ring-1 ring-white/10"
              >
                Collapse sidebar <kbd className="ml-1 opacity-70">⌘B</kbd>
              </TooltipContent>
            </Tooltip>
          ) : null}
        </>
      )}
    </SidebarHeader>
  )
}
