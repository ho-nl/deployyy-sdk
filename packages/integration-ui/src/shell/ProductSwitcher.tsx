"use client"

import Link from "next/link"
import { CheckIcon, ChevronsUpDownIcon, BoxesIcon, LayersIcon } from "lucide-react"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@deployyy/ui/Popover"
import { cn } from "@deployyy/ui/lib/utils"

export interface PlatformProduct {
  slug: string
  name: string
  origin: string
  icon?: string | null
  visibility?: "PUBLIC" | "INTERNAL"
}

function ProductGlyph({ icon }: { icon?: string | null }) {
  if (icon === "boxes") return <BoxesIcon className="size-4 shrink-0" />
  return <LayersIcon className="size-4 shrink-0" />
}

/**
 * Top-left brand mark and multi-app Product Switcher.
 * Preserves the active team slug when navigating across Deployyy ecosystem apps.
 */
export function ProductSwitcher({
  currentSlug,
  currentName,
  products,
  teamSlug,
  homeHref = "/",
  className,
}: {
  currentSlug: string
  currentName: string
  products: readonly PlatformProduct[]
  teamSlug?: string
  homeHref?: string
  className?: string
}) {
  if (products.length <= 1) {
    return (
      <Link
        prefetch={false}
        href={homeHref}
        className={cn(
          "flex h-12 items-center gap-2.5 px-3 text-sm font-semibold text-sidebar-accent-foreground",
          className
        )}
      >
        <ProductGlyph icon={products[0]?.icon} />
        <span className="truncate">{currentName}</span>
      </Link>
    )
  }

  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            aria-label="Switch product"
            className={cn(
              "flex h-12 w-full items-center justify-between gap-2 px-3 text-left text-sm font-semibold text-sidebar-accent-foreground transition-colors hover:bg-sidebar-hover focus-visible:outline-2 focus-visible:outline-sidebar-ring",
              className
            )}
          />
        }
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <ProductGlyph icon={products.find((p) => p.slug === currentSlug)?.icon} />
          <span className="truncate">{currentName}</span>
        </span>
        <ChevronsUpDownIcon className="size-3.5 shrink-0 text-sidebar-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={6} className="w-60 p-1.5">
        <div className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
          Deployyy ecosystem
        </div>
        <ul className="flex flex-col gap-0.5">
          {products.map((product) => {
            const active = product.slug === currentSlug
            const target = teamSlug
              ? `${product.origin.replace(/\/$/, "")}/${encodeURIComponent(teamSlug)}`
              : product.origin
            return (
              <li key={product.slug}>
                <a
                  href={target}
                  className={cn(
                    "flex h-8 items-center justify-between gap-2 rounded-option px-2 text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                    active && "bg-accent/70 font-medium"
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <ProductGlyph icon={product.icon} />
                    <span className="truncate">{product.name}</span>
                  </span>
                  {active ? <CheckIcon className="size-3.5 shrink-0" /> : null}
                </a>
              </li>
            )
          })}
        </ul>
      </PopoverContent>
    </Popover>
  )
}
