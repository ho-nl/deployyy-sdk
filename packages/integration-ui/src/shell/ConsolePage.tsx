"use client"

import * as React from "react"
import { Suspense, useContext, type ReactNode } from "react"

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
import { RowsPending } from "@deployyy/ui/DataTable"
import { LoaderPanel } from "@deployyy/ui/Loader"
import { SidebarInset } from "@deployyy/ui/Sidebar"
import { PAGE_WIDTH, type PageWidth } from "@deployyy/ui/pageWidth"
import { cn } from "@deployyy/ui/lib/utils"

import { useDrawerPage } from "./Drawer.tsx"
import { PageHeader } from "./ConsoleTopbar.tsx"

export function ConsolePage({
  title,
  icon,
  backHref,
  parentCrumb,
  actions,
  saveBar,
  filters,
  width = "base",
  children,
}: {
  title: ReactNode
  icon?: ReactNode
  backHref?: string
  parentCrumb?: { href: string; label: string; icon?: ReactNode }
  actions?: ReactNode
  saveBar?: ReactNode
  filters?: ReactNode
  width?: PageWidth
  children: ReactNode
}) {
  return (
    <>
      <Suspense>
        <PageHeader
          title={title}
          icon={icon}
          backHref={backHref}
          parentCrumb={parentCrumb}
          actions={actions}
          saveBar={saveBar}
          filters={filters}
        />
      </Suspense>
      <PageBody width={width}>{children}</PageBody>
    </>
  )
}

export function TeamPage(props: Parameters<typeof ConsolePage>[0]) {
  return <ConsolePage {...props} />
}

export function AccountPage(props: Parameters<typeof ConsolePage>[0]) {
  return <ConsolePage {...props} />
}

export function ConsolePageLoading({ width = "base" }: { width?: PageWidth }) {
  return (
    <PageBody width={width}>
      <div className="flex flex-1" data-testid="console-content-loading">
        <LoaderPanel />
      </div>
    </PageBody>
  )
}

function PageBody({
  width,
  children,
}: {
  width: PageWidth
  children: ReactNode
}) {
  const body = (
    <SidebarInset>
      <div
        ref={useDrawerPage()}
        data-page-width={width}
        className={cn(
          "@container/main flex flex-1 flex-col gap-6",
          PAGE_WIDTH[width]
        )}
      >
        {children}
      </div>
    </SidebarInset>
  )
  if (useContext(RowsPending) || !ReactViewTransition) return body
  return (
    <ReactViewTransition
      name="console-content"
      share="console-shell"
      default="none"
    >
      {body}
    </ReactViewTransition>
  )
}
