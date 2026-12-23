"use client"

import Link from "next/link"
import {
  BellIcon,
  ChevronLeftIcon,
  CreditCardIcon,
  FileTextIcon,
  KeyRoundIcon,
  ReceiptIcon,
  SearchIcon,
  SettingsIcon,
  UsersIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react"
import * as React from "react"
import { ScrollArea } from "@deployyy/ui/ScrollArea"
import { cn } from "@deployyy/ui/lib/utils"

export interface SettingsNavItem {
  key: string
  label: string
  href: string
  icon: LucideIcon
}

export interface SettingsNavGroup {
  key: string
  heading: string
  subheading?: string
  items: SettingsNavItem[]
}

/**
 * Builds the canonical shared Deployyy Settings groups (Team + Account),
 * matching Deployyy Console across every ecosystem SaaS product.
 */
export function buildSharedSettingsGroups({
  teamSlug,
  teamName,
  personalTeamSlug,
  accountName,
  extraGroups = [],
}: {
  teamSlug?: string
  teamName?: string
  personalTeamSlug?: string
  accountName: string
  extraGroups?: SettingsNavGroup[]
}): SettingsNavGroup[] {
  const groups: SettingsNavGroup[] = []
  if (teamSlug && teamName) {
    groups.push({
      key: "team",
      heading: teamName,
      subheading: "Team",
      items: [
        { key: "general", label: "General", href: `/${teamSlug}/~/settings`, icon: SettingsIcon },
        { key: "members", label: "Members", href: `/${teamSlug}/~/team`, icon: UsersIcon },
        { key: "audit", label: "Audit", href: `/${teamSlug}/~/audit`, icon: FileTextIcon },
        { key: "billing", label: "Billing", href: `/${teamSlug}/~/billing`, icon: CreditCardIcon },
        { key: "invoices", label: "Invoices", href: `/${teamSlug}/~/billing/invoices`, icon: ReceiptIcon },
      ],
    })
  }
  groups.push(...extraGroups)
  const accountItems: SettingsNavItem[] = [
    { key: "account-general", label: "General", href: "/~/account", icon: SettingsIcon },
    { key: "account-auth", label: "Authentication", href: "/~/account/authentication", icon: KeyRoundIcon },
    { key: "account-notifications", label: "Notifications", href: "/~/account/notifications", icon: BellIcon },
  ]
  if (personalTeamSlug && personalTeamSlug !== teamSlug) {
    accountItems.push(
      { key: "personal-audit", label: "Audit", href: `/${personalTeamSlug}/~/audit`, icon: FileTextIcon },
      { key: "personal-billing", label: "Billing", href: `/${personalTeamSlug}/~/billing`, icon: CreditCardIcon },
      { key: "personal-invoices", label: "Invoices", href: `/${personalTeamSlug}/~/billing/invoices`, icon: ReceiptIcon }
    )
  }
  groups.push({
    key: "account",
    heading: accountName,
    subheading: "Account",
    items: accountItems,
  })
  return groups
}

/**
 * Shared Settings secondary sidebar rendered beside the condensed product icon rail.
 */
export function SettingsSecondaryNav({
  title = "Settings",
  backHref,
  pathname,
  groups,
  footer,
}: {
  title?: string
  backHref: string
  pathname: string
  groups: SettingsNavGroup[]
  footer?: React.ReactNode
}) {
  const [query, setQuery] = React.useState("")
  const needle = query.trim().toLowerCase()

  const filtered = React.useMemo(() => {
    if (!needle) return groups
    return groups
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            item.label.toLowerCase().includes(needle) ||
            group.heading.toLowerCase().includes(needle) ||
            (group.subheading?.toLowerCase().includes(needle) ?? false)
        ),
      }))
      .filter((group) => group.items.length > 0)
  }, [groups, needle])

  const activeHref = React.useMemo(
    () =>
      filtered
        .flatMap((group) => group.items)
        .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
        .sort((a, b) => b.href.length - a.href.length)[0]?.href,
    [filtered, pathname]
  )

  return (
    <aside
      aria-label={title}
      className="flex h-full w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground"
    >
      <div className="flex h-12 shrink-0 items-center px-3">
        <Link
          prefetch={false}
          href={backHref}
          className="inline-flex h-8 items-center gap-2 rounded-element py-1 pr-3 pl-1.5 text-sm font-medium text-sidebar-foreground transition-colors hover:text-sidebar-accent-foreground"
        >
          <ChevronLeftIcon className="size-4 shrink-0 text-sidebar-muted-foreground" />
          <span>{title}</span>
        </Link>
      </div>

      <div className="px-3 pb-2.5">
        <div className="relative flex items-center">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute left-2.5 size-3.5 text-sidebar-muted-foreground"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={`Search ${title.toLowerCase()}`}
            className="h-8 w-full rounded-element bg-white/[0.06] pr-7 pl-8 text-sm text-sidebar-accent-foreground outline-none placeholder:text-sidebar-muted-foreground hover:bg-white/[0.09] focus-visible:bg-white/[0.09]"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-1.5 flex size-5 items-center justify-center rounded text-sidebar-muted-foreground hover:text-sidebar-accent-foreground"
            >
              <XIcon className="size-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      <ScrollArea className="min-h-0 flex-1" viewportClassName="flex flex-col gap-3 px-3 pb-3">
        {filtered.length ? (
          filtered.map((group) => (
            <section key={group.key} aria-label={group.heading} className="flex flex-col gap-0.5">
              <div className="flex flex-col px-2.5 pt-1 pb-1.5">
                <span className="truncate text-xs font-medium text-sidebar-accent-foreground">
                  {group.heading}
                </span>
                {group.subheading ? (
                  <span className="truncate text-[11px] text-sidebar-muted-foreground">
                    {group.subheading}
                  </span>
                ) : null}
              </div>
              <ul className="flex flex-col gap-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon
                  const active = item.href === activeHref
                  return (
                    <li key={`${group.key}-${item.key}`}>
                      <Link
                        prefetch={false}
                        href={item.href}
                        data-active={active || undefined}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex h-[30px] items-center gap-2.5 rounded-popover px-2.5 text-sm font-[450] text-sidebar-foreground transition-colors hover:bg-sidebar-hover hover:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground"
                        )}
                      >
                        <Icon
                          className={cn(
                            "size-4 shrink-0",
                            active ? "text-sidebar-accent-foreground" : "text-sidebar-muted-foreground"
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))
        ) : (
          <p className="px-2.5 py-2 text-sm text-sidebar-muted-foreground">No matching items</p>
        )}
      </ScrollArea>

      {footer ? <div className="shrink-0 border-t border-sidebar-border px-3 py-2.5">{footer}</div> : null}
    </aside>
  )
}
