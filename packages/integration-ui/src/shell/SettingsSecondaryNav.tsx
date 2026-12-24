"use client"

import Link from "next/link"
import { ChevronLeftIcon, SearchIcon, XIcon } from "lucide-react"
import * as React from "react"

import { ScrollArea } from "@deployyy/ui/ScrollArea"
import { SidebarSecondary, useSidebar } from "@deployyy/ui/Sidebar"
import { cn } from "@deployyy/ui/lib/utils"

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
 * `data-secondary-stagger` item entrance, and optional footer slot.
 */
export function SettingsSecondaryNav({
  title = "Settings",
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

  const searchLabel = `Search ${title.toLowerCase()}`
  let itemIndex = 0

  return (
    <SidebarSecondary aria-label={title} data-testid="sidebar-secondary">
      <div className="flex h-12 shrink-0 items-center px-3">
        <Link
          prefetch={false}
          href={backHref}
          aria-label={`Back from ${title}`}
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
            <span data-slot="sidebar-back-label">Back</span>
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
              aria-label="Clear search"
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
        viewportClassName="flex flex-col gap-3 px-3 pb-3"
      >
        {filtered.length ? (
          filtered.map((group) => {
            const headingIndex = itemIndex++
            return (
              <section
                key={group.heading}
                className="flex flex-col gap-0.5"
                data-secondary-stagger=""
                style={
                  {
                    "--secondary-stagger-index": headingIndex,
                  } as React.CSSProperties
                }
              >
                <div className="px-2 pt-1 pb-1">
                  <div className="truncate text-sm font-medium text-sidebar-accent-foreground">
                    {group.heading}
                  </div>
                  {group.subheading ? (
                    <div className="truncate text-xs text-sidebar-muted-foreground">
                      {group.subheading}
                    </div>
                  ) : null}
                </div>
                <ul className="flex flex-col gap-0.5">
                  {group.items.map((item) => {
                    const active = item.href === activeHref
                    const rowIndex = itemIndex++
                    return (
                      <li
                        key={item.href}
                        data-secondary-stagger=""
                        style={
                          {
                            "--secondary-stagger-index": rowIndex,
                          } as React.CSSProperties
                        }
                      >
                        <Link
                          prefetch={false}
                          href={item.href}
                          onClick={() => {
                            onNavigate?.()
                            setOpenMobile(false)
                          }}
                          data-active={active || undefined}
                          className={cn(
                            "flex h-8 items-center gap-2.5 rounded-element px-2 text-sm font-medium text-sidebar-foreground transition-colors duration-150 hover:bg-sidebar-hover hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-muted-foreground",
                            active &&
                              "bg-sidebar-accent text-sidebar-accent-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)] [&>svg]:text-sidebar-accent-foreground"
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
          <p className="px-2 py-4 text-xs text-sidebar-muted-foreground">
            No matching items
          </p>
        )}
      </ScrollArea>

      {footer ? (
        <div className="shrink-0 border-t border-white/10 p-3">{footer}</div>
      ) : null}
    </SidebarSecondary>
  )
}
