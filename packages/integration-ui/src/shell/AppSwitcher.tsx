"use client"

import Link from "@deployyy/ui/Link"
import {
  BoxesIcon,
  LayoutGridIcon,
  LayersIcon,
  SparklesIcon,
} from "lucide-react"
import type { ReactNode } from "react"

import { BrandMark } from "@deployyy/ui/BrandMark"
import { Popover, PopoverContent, PopoverTrigger } from "@deployyy/ui/Popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "@deployyy/ui/Tooltip"
import { cn } from "@deployyy/ui/lib/utils"
import { useT } from "@deployyy/ui/I18n"

import type { SwitcherProduct } from "./ProductSwitcher.tsx"

function renderTileIcon({
  product,
  active,
  currentIcon,
}: {
  product: SwitcherProduct
  active: boolean
  currentIcon?: ReactNode
}) {
  if (active && currentIcon) {
    return (
      <span className="flex size-11 items-center justify-center rounded-2xl bg-foreground text-background shadow-xs">
        {currentIcon}
      </span>
    )
  }
  if (product.icon === "layers" || product.slug === "console") {
    return (
      <span className="flex size-11 items-center justify-center rounded-2xl bg-zinc-900 text-white shadow-xs dark:bg-zinc-800">
        <BrandMark className="size-6 text-white [&_path]:fill-white [&_polygon]:fill-white" />
      </span>
    )
  }
  if (product.icon === "boxes" || product.slug === "demo") {
    return (
      <span className="flex size-11 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-xs">
        <BoxesIcon className="size-5" />
      </span>
    )
  }
  const Icon = product.icon === "layers" ? LayersIcon : SparklesIcon
  return (
    <span className="flex size-11 items-center justify-center rounded-2xl bg-muted text-foreground shadow-xs">
      <Icon className="size-5" />
    </span>
  )
}

/**
 * Google-style ecosystem app switcher rendered at the top-right of the dark
 * top bar using a 2×2 grid icon (`LayoutGridIcon`).
 */
export function AppSwitcher({
  currentSlug,
  currentName,
  currentIcon,
  products,
  activeTeamSlug,
}: {
  currentSlug: string
  currentName: string
  currentIcon?: ReactNode
  products: readonly SwitcherProduct[]
  activeTeamSlug?: string
}) {
  const t = useT()
  const list: readonly SwitcherProduct[] =
    products.length > 0
      ? products.map((p) =>
          p.slug === currentSlug ? { ...p, name: currentName } : p
        )
      : [{ slug: currentSlug, name: currentName, origin: "" }]

  const compact = list.length <= 2

  return (
    <Popover>
      <Tooltip>
        <TooltipTrigger
          render={
            <PopoverTrigger
              aria-label={t("Apps")}
              data-testid="topbar-app-switcher"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-popover text-sidebar-foreground transition-colors outline-none hover:bg-white/10 hover:text-sidebar-accent-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring data-popup-open:bg-white/14 data-popup-open:text-sidebar-accent-foreground"
            />
          }
        >
          <LayoutGridIcon className="size-4" aria-hidden />
        </TooltipTrigger>
        <TooltipContent side="bottom" align="end">
          {t("Apps")}
        </TooltipContent>
      </Tooltip>
      <PopoverContent
        align="end"
        sideOffset={8}
        className={cn(
          "gap-2 rounded-container bg-popover p-2.5 ring-1 ring-border/70",
          compact ? "w-52" : "w-72"
        )}
        data-testid="topbar-app-switcher-menu"
      >
        <div className="px-1.5 pt-0.5 text-xs font-medium text-muted-foreground">
          {t("Apps")}
        </div>
        <div
          className={cn(
            "grid gap-1.5",
            compact ? "grid-cols-2" : "grid-cols-3"
          )}
        >
          {list.map((item) => {
            const active = item.slug === currentSlug
            const href = item.origin
              ? activeTeamSlug
                ? `${item.origin.replace(/\/$/, "")}/${encodeURIComponent(activeTeamSlug)}`
                : item.origin
              : "/"
            const inner = (
              <>
                <div className="relative">
                  {renderTileIcon({
                    product: item,
                    active,
                    currentIcon,
                  })}
                  {active ? (
                    <span
                      aria-label={t("Current app")}
                      className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full bg-primary ring-2 ring-popover"
                    />
                  ) : null}
                </div>
                <span className="max-w-full truncate text-xs font-medium text-foreground">
                  {item.name}
                </span>
              </>
            )
            const tileClass = cn(
              "flex flex-col items-center justify-center gap-2 rounded-xl px-2 py-2.5 text-center transition-colors outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
              active && "bg-accent/70"
            )
            return active ? (
              <Link
                key={item.slug}
                prefetch={false}
                href={
                  activeTeamSlug
                    ? `/${encodeURIComponent(activeTeamSlug)}`
                    : "/"
                }
                className={tileClass}
                data-testid={`app-switcher-${item.slug}`}
              >
                {inner}
              </Link>
            ) : (
              <a
                key={item.slug}
                href={href}
                className={tileClass}
                data-testid={`app-switcher-${item.slug}`}
              >
                {inner}
              </a>
            )
          })}
        </div>
      </PopoverContent>
    </Popover>
  )
}
