"use client"

import Link from "next/link"
import { ChevronLeftIcon } from "lucide-react"
import * as React from "react"
import { type ReactNode } from "react"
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
import { ButtonLink } from "@deployyy/ui/Button"
import { SidebarTrigger } from "@deployyy/ui/Sidebar"
import { Tooltip, TooltipContent, TooltipTrigger } from "@deployyy/ui/Tooltip"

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
                aria-label="Back"
                data-testid="topbar-back"
                className="shrink-0"
                render={<Link prefetch={false} href={place.back} />}
              />
            }
          >
            <ChevronLeftIcon />
          </TooltipTrigger>
          <TooltipContent>Back</TooltipContent>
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
  backHref,
  parentCrumb,
  actions,
  saveBar,
  filters,
}: {
  title: ReactNode
  backHref?: string
  parentCrumb?: { href: string; label: string }
  actions?: ReactNode
  saveBar?: ReactNode
  filters?: ReactNode
}) {
  const slots = useHeaderSlots()
  if (!slots) return null

  return (
    <>
      {createPortal(
        <>
          {backHref ? (
            <BreadcrumbItem className="mr-1 shrink-0">
              <ButtonLink
                variant="outline"
                size="icon-sm"
                aria-label="Back"
                render={<Link prefetch={false} href={backHref} />}
              >
                <ChevronLeftIcon className="size-4" />
              </ButtonLink>
            </BreadcrumbItem>
          ) : null}
          {parentCrumb ? (
            <>
              <BreadcrumbItem className="min-w-0 max-md:hidden">
                <BreadcrumbLink
                  className="truncate text-muted-foreground"
                  render={<Link prefetch={false} href={parentCrumb.href} />}
                >
                  {parentCrumb.label}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="max-md:hidden" />
            </>
          ) : null}
          <BreadcrumbItem className="min-w-0">
            <BreadcrumbPage className="truncate font-medium text-foreground">
              {title}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </>,
        slots.title
      )}
      {filters ? createPortal(filters, slots.filters) : null}
      {saveBar
        ? createPortal(saveBar, slots.actions)
        : actions
          ? createPortal(actions, slots.actions)
          : null}
    </>
  )
}
