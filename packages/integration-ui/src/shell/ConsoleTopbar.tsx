"use client"

import Link from "@deployyy/ui/Link"
import { ChevronDownIcon, ChevronLeftIcon } from "lucide-react"
import * as React from "react"
import {
  Children,
  Fragment,
  isValidElement,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react"
import { createPortal } from "react-dom"

const ReactViewTransition = (
  React as unknown as {
    ViewTransition?: React.ComponentType<{
      name?: string
      share?: string
      default?: string
      children?: ReactNode
    }>
  }
).ViewTransition

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@deployyy/ui/Breadcrumb"
import { Button, ButtonLink } from "@deployyy/ui/Button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@deployyy/ui/DropdownMenu"
import { SidebarTrigger } from "@deployyy/ui/Sidebar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@deployyy/ui/Tooltip"
import { useT } from "@deployyy/ui/I18n"

import { useHeaderSlots, useHeaderTargets } from "./ConsolePanels.tsx"

export interface HeaderPlace {
  back?: string
  row?: {
    href: string
    label: string
    icon?: ReactNode
  }
}

export function ConsoleTopbar({ place }: { place?: HeaderPlace }) {
  const t = useT()
  const { title, filters, actions } = useHeaderTargets()
  const inner = (
    <div
      data-testid="topbar-areas-cell"
      className="flex min-w-0 flex-1 items-center gap-2"
    >
      <SidebarTrigger
        data-testid="topbar-sidebar-trigger"
        className="md:hidden"
      />
      {place?.back ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <ButtonLink
                variant="outline"
                size="icon"
                aria-label={t("Back")}
                data-testid="topbar-back"
                className="shrink-0"
                render={<Link prefetch={false} href={place.back} />}
              />
            }
          >
            <ChevronLeftIcon />
          </TooltipTrigger>
          <TooltipContent>{t("Back")}</TooltipContent>
        </Tooltip>
      ) : null}
      <Breadcrumb className="-m-1 min-w-0 overflow-hidden p-1">
        <div className="flex flex-nowrap items-center gap-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground sm:gap-2.5">
          {place?.row ? (
            <BreadcrumbList className="contents">
              <BreadcrumbItem
                className={place.back ? "min-w-0 max-md:hidden" : "min-w-0"}
                data-testid="row-crumb"
              >
                {place.back ? (
                  <BreadcrumbLink
                    className="flex min-w-0 items-center gap-1.5 text-muted-foreground"
                    render={<Link prefetch={false} href={place.row.href} />}
                  >
                    {place.row.icon}
                    <span className="truncate">{place.row.label}</span>
                  </BreadcrumbLink>
                ) : (
                  <span className="flex min-w-0 items-center gap-2 text-foreground">
                    {place.row.icon}
                    <span className="truncate">{place.row.label}</span>
                  </span>
                )}
              </BreadcrumbItem>
            </BreadcrumbList>
          ) : null}
          <BreadcrumbList
            ref={title}
            data-testid="topbar-title-slot"
            className="contents"
          />
        </div>
      </Breadcrumb>
      <div ref={filters} className="contents" />
      <div
        ref={actions}
        data-testid="topbar-actions"
        className="ml-auto flex shrink-0 items-center gap-2"
      />
    </div>
  )

  return (
    <header
      data-testid="console-topbar"
      className="@container/topbar sticky top-0 z-30 flex h-(--console-topbar-height) w-full shrink-0 topbar-scroll items-center gap-2 px-3 lg:px-4"
    >
      {ReactViewTransition ? (
        <ReactViewTransition
          name="console-topbar"
          share="console-shell"
          default="none"
        >
          {inner}
        </ReactViewTransition>
      ) : (
        inner
      )}
    </header>
  )
}

export function PageHeader({
  title,
  icon,
  backHref,
  parentCrumb,
  actions,
  saveBar,
  filters,
}: {
  title: ReactNode
  icon?: ReactNode
  backHref?: string
  parentCrumb?: { href: string; label: string; icon?: ReactNode }
  actions?: ReactNode
  saveBar?: ReactNode
  filters?: ReactNode
}) {
  const t = useT()
  const slots = useHeaderSlots()
  if (!slots) return null

  return (
    <>
      {createPortal(
        <>
          {backHref ? (
            <BreadcrumbItem className="mr-1 shrink-0">
              <Tooltip>
                <TooltipTrigger
                  render={
                    <ButtonLink
                      variant="outline"
                      size="icon"
                      aria-label={t("Back")}
                      data-testid="topbar-back"
                      className="shrink-0"
                      render={<Link prefetch={false} href={backHref} />}
                    />
                  }
                >
                  <ChevronLeftIcon />
                </TooltipTrigger>
                <TooltipContent>{t("Back")}</TooltipContent>
              </Tooltip>
            </BreadcrumbItem>
          ) : null}
          {parentCrumb ? (
            <>
              <BreadcrumbItem className="min-w-0 max-md:hidden">
                <BreadcrumbLink
                  className="flex min-w-0 items-center gap-1.5 text-muted-foreground"
                  render={<Link prefetch={false} href={parentCrumb.href} />}
                >
                  {parentCrumb.icon ? (
                    <span className="flex shrink-0 items-center text-muted-foreground [&_svg]:size-4">
                      {parentCrumb.icon}
                    </span>
                  ) : null}
                  <span className="truncate">{parentCrumb.label}</span>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="max-md:hidden" />
            </>
          ) : null}
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="flex min-w-0 items-center gap-2 font-medium text-foreground">
              {!parentCrumb && icon ? (
                <span className="flex shrink-0 items-center text-muted-foreground [&_svg]:size-4">
                  {icon}
                </span>
              ) : null}
              <span className="truncate">{title}</span>
            </BreadcrumbPage>
          </BreadcrumbItem>
        </>,
        slots.title
      )}
      {filters
        ? createPortal(
            <div
              data-testid="topbar-filters"
              className="flex min-w-0 shrink items-center gap-2 *:min-w-0"
            >
              {filters}
            </div>,
            slots.filters
          )
        : null}
      {createPortal(
        saveBar ?? (actions ? <PageActions actions={actions} /> : null),
        slots.actions
      )}
    </>
  )
}

type ActionProps = {
  children?: ReactNode
  onClick?: (event: MouseEvent<HTMLElement>) => void
  disabled?: boolean
  variant?: string | null
  tone?: string | null
  href?: string
  render?: ReactElement
  "data-menu"?: string
  "data-testid"?: string
}

const MAX_SECONDARY = 3
const TITLE_ROOM = 160

/**
 * Standard Console page header toolbar actions:
 * keeps primary CTA last on the right, shows up to 3 secondary actions inline,
 * and folds excess or `data-menu` actions into a `More actions` dropdown.
 */
function PageActions({ actions }: { actions: ReactNode }) {
  const t = useT()
  const parts = Children.toArray(actions).flatMap((part) =>
    isValidElement<{ children?: ReactNode }>(part) && part.type === Fragment
      ? Children.toArray(part.props.children)
      : [part]
  )
  const last = parts.at(-1)
  const primary =
    last && !(isMenuItem(last) && last.props.variant === "outline")
      ? last
      : null
  const secondary = primary ? parts.slice(0, -1) : parts
  const fixed = secondary.filter((part) => !isMenuItem(part))
  const items = secondary.flatMap((part) =>
    isMenuItem(part) && part.props["data-menu"] === undefined ? [part] : []
  )
  const menuItems = secondary.flatMap((part) =>
    isMenuItem(part) && part.props["data-menu"] !== undefined ? [part] : []
  )
  const row = useRef<HTMLDivElement>(null)
  const widths = useRef<number[]>([])
  const limit = Math.max(0, MAX_SECONDARY - fixed.length)
  const [shown, setShown] = useState(Math.min(items.length, limit))

  useLayoutEffect(() => {
    const element = row.current
    const cell = element?.closest<HTMLElement>(
      "[data-testid=topbar-areas-cell]"
    )
    if (!element || !cell) return
    const fit = () => {
      const gap = 8
      element
        .querySelectorAll<HTMLElement>("[data-action-index]")
        .forEach((action) => {
          if (action.offsetWidth)
            widths.current[Number(action.dataset.actionIndex)] =
              action.offsetWidth + gap
        })
      const others = [...cell.children]
        .flatMap((child) =>
          getComputedStyle(child).display === "contents"
            ? [...child.children]
            : [child]
        )
        .filter((child) => child.checkVisibility() && !child.contains(element))
        .reduce(
          (sum, child) =>
            sum +
            gap +
            (child.matches("nav")
              ? Math.min(child.scrollWidth, TITLE_ROOM)
              : child.getBoundingClientRect().width),
          0
        )
      const kept = [...element.children]
        .filter(
          (child) =>
            !child.matches("[data-action-index]") &&
            !child.matches("[data-testid=topbar-more-actions]")
        )
        .reduce(
          (sum, child) => sum + child.getBoundingClientRect().width + gap,
          0
        )
      const room = cell.clientWidth - others - kept
      const menu = 140
      let next = 0
      let used = 0
      for (const [index, width] of widths.current.entries()) {
        if (index >= items.length) break
        const rest = menuItems.length > 0 || index < items.length - 1 ? menu : 0
        if (used + width + rest > room) break
        used += width
        next = index + 1
      }
      setShown(Math.min(next, limit))
    }
    fit()
    let frame = 0
    let lastWidth = cell.clientWidth
    const observer = new ResizeObserver(() => {
      if (cell.clientWidth === lastWidth) return
      lastWidth = cell.clientWidth
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        fit()
      })
    })
    observer.observe(cell)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [items.length, menuItems.length, limit])

  const overflow = [...items.slice(shown), ...menuItems]
  return (
    <div
      ref={row}
      data-testid="topbar-page-actions"
      className="flex shrink-0 items-center gap-2"
    >
      {fixed}
      {items.map((item, index) => (
        <span
          key={item.key}
          data-action-index={index}
          className={index < shown ? "flex shrink-0" : "hidden"}
        >
          {item}
        </span>
      ))}
      {overflow.length > 0 ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="outline" data-testid="topbar-more-actions" />
            }
          >
            <span className="max-sm:sr-only">{t("More actions")}</span>
            <ChevronDownIcon data-icon="inline-end" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {overflow.map(({ key, props }) => (
              <DropdownMenuItem
                key={key}
                data-testid={props["data-testid"]}
                disabled={props.disabled}
                variant={props.tone === "critical" ? "destructive" : "default"}
                onClick={props.onClick}
                render={
                  props.render ??
                  (props.href ? (
                    <Link prefetch={false} href={props.href} />
                  ) : undefined)
                }
              >
                {props.children}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
      {primary}
    </div>
  )
}

const isMenuItem = (part: unknown): part is ReactElement<ActionProps> =>
  isValidElement<ActionProps>(part) &&
  !!part.props.children &&
  (!!part.props.onClick || !!part.props.href || !!part.props.render)
