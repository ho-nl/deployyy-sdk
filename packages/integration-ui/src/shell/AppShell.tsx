"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { SettingsIcon, type LucideIcon } from "lucide-react"
import * as React from "react"
import { ScrollArea } from "@deployyy/ui/ScrollArea"
import { cn } from "@deployyy/ui/lib/utils"
import { AccountSwitcher, type SwitcherTeam, type SwitcherViewer } from "./AccountSwitcher.tsx"
import { ProductSwitcher, type PlatformProduct } from "./ProductSwitcher.tsx"
import {
  buildSharedSettingsGroups,
  SettingsSecondaryNav,
  type SettingsNavGroup,
} from "./SettingsSecondaryNav.tsx"

export interface PrimaryNavItem {
  key: string
  label: string
  href: string
  icon: LucideIcon
  badge?: number
}

const SETTINGS_SEGMENTS = new Set(["settings", "team", "audit", "billing"])

export function isSettingsPath(pathname: string): boolean {
  if (pathname === "/~/account" || pathname.startsWith("/~/account/")) return true
  const parts = pathname.split("/").filter(Boolean)
  const tilde = parts.indexOf("~")
  return tilde >= 0 && SETTINGS_SEGMENTS.has(parts[tilde + 1] ?? "")
}

/**
 * Polaris dark-frame application shell shared across Deployyy SaaS apps.
 * Supports primary navigation, dynamic Product Switcher, Account/Team Switcher,
 * and automatic slide-out SettingsSecondaryNav beside the condensed icon rail.
 */
export function AppShell({
  productSlug,
  productName,
  products,
  viewer,
  teams,
  activeTeamSlug,
  personalTeamSlug,
  navItems,
  extraSettingsGroups,
  topbar,
  bar,
  bottomPanel,
  aside,
  children,
}: {
  productSlug: string
  productName: string
  products: readonly PlatformProduct[]
  viewer: SwitcherViewer
  teams: readonly SwitcherTeam[]
  activeTeamSlug?: string
  personalTeamSlug?: string
  navItems: readonly PrimaryNavItem[]
  extraSettingsGroups?: SettingsNavGroup[]
  topbar?: React.ReactNode
  bar?: React.ReactNode
  bottomPanel?: React.ReactNode
  aside?: React.ReactNode
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const inSettings = isSettingsPath(pathname)
  const activeTeam = teams.find((t) => t.slug === activeTeamSlug) ?? teams[0]
  const settingsHref = activeTeam ? `/${activeTeam.slug}/~/settings` : "/~/account"
  const backHref = activeTeam ? `/${activeTeam.slug}` : "/"

  const settingsGroups = React.useMemo(
    () =>
      buildSharedSettingsGroups({
        teamSlug: activeTeam?.slug,
        teamName: activeTeam?.displayName,
        personalTeamSlug,
        accountName: viewer.name,
        extraGroups: extraSettingsGroups,
      }),
    [activeTeam?.slug, activeTeam?.displayName, personalTeamSlug, viewer.name, extraSettingsGroups]
  )

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-sidebar text-sidebar-foreground">
      {/* Primary sidebar (condenses to icon rail when SettingsSecondaryNav is open) */}
      <nav
        aria-label="Primary navigation"
        className={cn(
          "flex h-full shrink-0 flex-col border-r border-sidebar-border transition-[width] duration-200",
          inSettings ? "w-[60px]" : "w-60"
        )}
      >
        <ProductSwitcher
          currentSlug={productSlug}
          currentName={inSettings ? "" : productName}
          products={products}
          teamSlug={activeTeam?.slug}
          homeHref={backHref}
        />

        <ScrollArea className="min-h-0 flex-1" viewportClassName="flex flex-col gap-0.5 px-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon
            const active =
              !inSettings && (pathname === item.href || pathname.startsWith(`${item.href}/`))
            return (
              <Link
                key={item.key}
                prefetch={false}
                href={item.href}
                title={inSettings ? item.label : undefined}
                data-active={active || undefined}
                className={cn(
                  "flex h-8 items-center gap-2.5 rounded-popover px-2.5 text-sm font-[450] text-sidebar-foreground transition-colors hover:bg-sidebar-hover hover:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground",
                  inSettings && "justify-center px-0"
                )}
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    active ? "text-sidebar-accent-foreground" : "text-sidebar-muted-foreground"
                  )}
                />
                {!inSettings ? <span className="truncate">{item.label}</span> : null}
                {!inSettings && item.badge ? (
                  <span className="ml-auto rounded-full bg-white/15 px-1.5 py-0.5 text-[11px] font-medium">
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            )
          })}
        </ScrollArea>

        <div className="flex shrink-0 flex-col gap-1 border-t border-sidebar-border p-2">
          <Link
            prefetch={false}
            href={settingsHref}
            title={inSettings ? "Settings" : undefined}
            data-active={inSettings || undefined}
            className={cn(
              "flex h-8 items-center gap-2.5 rounded-popover px-2.5 text-sm font-[450] text-sidebar-foreground transition-colors hover:bg-sidebar-hover hover:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground",
              inSettings && "justify-center px-0"
            )}
          >
            <SettingsIcon className="size-4 shrink-0 text-sidebar-muted-foreground" />
            {!inSettings ? <span>Settings</span> : null}
          </Link>
          {!inSettings ? (
            <AccountSwitcher
              viewer={viewer}
              teams={teams}
              activeTeamSlug={activeTeam?.slug}
            />
          ) : null}
        </div>
      </nav>

      {/* Secondary Settings sidebar (identical across all Deployyy ecosystem apps) */}
      {inSettings ? (
        <SettingsSecondaryNav backHref={backHref} pathname={pathname} groups={settingsGroups} />
      ) : null}

      {/* Main Polaris rounded canvas */}
      <div className="flex min-w-0 flex-1 flex-col p-2 pl-0">
        {bar ? <div className="flex h-10 shrink-0 items-center px-2">{bar}</div> : null}
        <div className="flex min-h-0 flex-1 gap-2">
          <main className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-container bg-background text-foreground shadow-sm">
            {topbar ? (
              <header className="flex h-14 shrink-0 items-center justify-between border-b border-border px-6">
                {topbar}
              </header>
            ) : null}
            <ScrollArea className="min-h-0 flex-1">
              <div className="mx-auto w-full max-w-[966px] px-6 py-6">{children}</div>
            </ScrollArea>
            {bottomPanel ? (
              <div className="shrink-0 border-t border-border">{bottomPanel}</div>
            ) : null}
          </main>
          {aside ? (
            <aside className="w-80 shrink-0 overflow-hidden rounded-container bg-background text-foreground shadow-sm">
              {aside}
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  )
}
