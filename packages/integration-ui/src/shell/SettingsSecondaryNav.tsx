"use client"

import Link from "@deployyy/ui/Link"
import { ChevronLeftIcon, SearchIcon, XIcon } from "lucide-react"
import * as React from "react"

import { ScrollArea } from "@deployyy/ui/ScrollArea"
import { SidebarSecondary, useSidebar } from "@deployyy/ui/Sidebar"
import { cn } from "@deployyy/ui/lib/utils"
import { useT } from "@deployyy/ui/I18n"

export interface SecondaryNavItem {
  label: string
  href: string
  icon?: React.ReactNode
}

export interface SecondaryNavGroup {
  heading: string
  subheading?: string
  items: SecondaryNavItem[]
}

/**
 * Exact Console secondary sidebar beside the condensed icon rail:
 * 3D rotateX flip-back button, live search filter, grouped sections with
 * staggered item entrance (`--nav-index`) and a sticky footer slot.
 */
export function SettingsSecondaryNav({
  title: ownTitle,
  backHref,
  pathname,
  groups,
  footer,
  onNavigate,
}: {
  title?: string
  backHref: string
  pathname: string
  groups: SecondaryNavGroup[]
  footer?: React.ReactNode
  onNavigate?: () => void
}) {
  const t = useT()
  const title = ownTitle ?? t("Settings")
  const { setOpenMobile } = useSidebar()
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
        .filter(
          (item) =>
            pathname === item.href || pathname.startsWith(`${item.href}/`)
        )
        .sort((a, b) => b.href.length - a.href.length)[0]?.href,
    [filtered, pathname]
  )

  const searchLabel = t("Search {title}", { title: title.toLowerCase() })
  let itemIndex = 0

  return (
    <SidebarSecondary aria-label={title} data-testid="sidebar-secondary">
      <div className="flex h-12 shrink-0 items-center px-3">
        <Link
          prefetch={false}
          href={backHref}
          aria-label={t("Back from {title}", { title })}
          data-testid="sidebar-secondary-back"
          onClick={() => {
            onNavigate?.()
            setOpenMobile(false)
          }}
          className="group/back inline-flex h-8 w-fit items-center gap-2 rounded-element py-1 pr-3 pl-1.5 text-sm font-medium text-sidebar-foreground transition-colors duration-150 hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring focus-visible:outline-solid"
        >
          <ChevronLeftIcon className="size-4 shrink-0 text-sidebar-muted-foreground transition-[transform,color] duration-300 ease-emphasized group-hover/back:-translate-x-0.5 group-hover/back:text-sidebar-accent-foreground motion-reduce:transition-none" />
          <span data-slot="sidebar-back-stage" aria-hidden="true">
            <span data-slot="sidebar-back-context">{title}</span>
            <span data-slot="sidebar-back-label">{t("Back")}</span>
          </span>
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
            placeholder={searchLabel}
            aria-label={searchLabel}
            data-testid="sidebar-secondary-search"
            className="h-8 w-full rounded-element bg-white/[0.06] pr-7 pl-8 text-sm text-sidebar-accent-foreground outline-none placeholder:text-sidebar-muted-foreground hover:bg-white/[0.09] focus-visible:bg-white/[0.09] focus-visible:outline-2 focus-visible:outline-sidebar-ring focus-visible:outline-solid [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              aria-label={t("Clear search")}
              onClick={() => setQuery("")}
              className="absolute right-1.5 flex size-5 items-center justify-center rounded text-sidebar-muted-foreground hover:text-sidebar-accent-foreground"
            >
              <XIcon className="size-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      <ScrollArea
        className="min-h-0 flex-1"
        viewportClassName="px-3 pb-3"
        contentClassName="flex w-full flex-col gap-3"
      >
        {filtered.length ? (
          filtered.map((group) => {
            const headingIndex = itemIndex++
            return (
              <section
                key={group.heading}
                aria-label={group.heading}
                className="flex flex-col gap-0.5"
              >
                <div
                  data-secondary-stagger=""
                  style={
                    { "--nav-index": String(headingIndex) } as React.CSSProperties
                  }
                  className="flex flex-col px-2.5 pt-1 pb-1.5"
                >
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
                    const active = item.href === activeHref
                    const staggerIndex = itemIndex++
                    return (
                      <li
                        key={item.href}
                        data-secondary-stagger=""
                        style={
                          {
                            "--nav-index": String(staggerIndex),
                          } as React.CSSProperties
                        }
                      >
                        <Link
                          prefetch={false}
                          href={item.href}
                          data-active={active || undefined}
                          aria-current={active ? "page" : undefined}
                          onClick={() => {
                            onNavigate?.()
                            setOpenMobile(false)
                          }}
                          className={cn(
                            "flex h-[30px] items-center gap-2.5 rounded-popover px-2.5 text-sm font-[450] text-sidebar-foreground transition-colors duration-150 hover:bg-sidebar-hover hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring focus-visible:outline-solid data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground data-active:shadow-nav-selected [&>svg]:size-4 [&>svg]:shrink-0",
                            active
                              ? "[&>svg]:text-sidebar-accent-foreground"
                              : "[&>svg]:text-sidebar-muted-foreground"
                          )}
                        >
                          {item.icon}
                          <span className="truncate">{item.label}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })
        ) : (
          <p className="px-2.5 py-2 text-sm text-sidebar-muted-foreground">
            {t("No matching items")}
          </p>
        )}
      </ScrollArea>

      {footer ? (
        <div className="shrink-0 border-t border-sidebar-border px-3 py-2.5">
          {footer}
        </div>
      ) : null}
    </SidebarSecondary>
  )
}
