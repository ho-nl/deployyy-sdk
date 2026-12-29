"use client"

import { usePathname } from "@deployyy/ui/I18n"
import { useSearchParams } from "next/navigation"
import { useMemo } from "react"

import {
  ALL_VIEW,
  openView,
  valuesOf,
  type TableView,
} from "@deployyy/ui/lib/tableViews"

import { useTableViews } from "./useTableViews.ts"
import { useSidebarViewActions } from "../shell/useSidebarViewActions.tsx"
import type { PrimaryNavSubItem } from "../shell/AppShell.tsx"

/**
 * Single-source-of-truth helper connecting a table's predefined `views` and
 * persisted Operator `TableView` records to the left sidebar submenu
 * (with hover `...` Rename/Duplicate/Delete actions) AND preserving extra URL
 * scope params such as `?project=...`.
 */
export function useSidebarTableViews({
  teamSlug,
  table,
  baseHref,
  views,
  preserveParams = [],
}: {
  teamSlug: string
  table: string
  baseHref: string
  views: readonly TableView[]
  preserveParams?: readonly string[]
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentView = searchParams.get("view")

  const viewActions = useSidebarViewActions({
    teamSlug,
    table,
    activeView: currentView,
  })

  const preservedKey = preserveParams
    .map((k) => `${k}=${searchParams.get(k) ?? ""}`)
    .join("&")

  const buildHref = (viewId?: string) => {
    const params = new URLSearchParams()
    for (const key of preserveParams) {
      const val = searchParams.get(key)
      if (val) params.set(key, val)
    }
    if (viewId) params.set("view", viewId)
    const qs = params.toString()
    return qs ? `${baseHref}?${qs}` : baseHref
  }

  const children: PrimaryNavSubItem[] = useMemo(() => {
    const builtIn: PrimaryNavSubItem[] = views
      .filter((v) => !v.default && v.id !== ALL_VIEW.id)
      .map((view) => ({
        id: view.id,
        label: view.name,
        href: buildHref(view.id),
        active: pathname === baseHref && currentView === view.id,
        action: viewActions.renderMenu({
          id: view.id,
          name: view.name,
          query: view.query,
          columns: view.columns ?? [],
          table,
          baseHref,
          saved: false,
        }),
      }))

    const saved: PrimaryNavSubItem[] = viewActions.views.map((view) => ({
      id: view.id,
      label: view.name,
      href: buildHref(view.id),
      active: pathname === baseHref && currentView === view.id,
      action: viewActions.renderMenu({
        id: view.id,
        name: view.name,
        query: view.query,
        columns: view.columns,
        table,
        baseHref,
        saved: true,
      }),
    }))

    return [...builtIn, ...saved]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseHref, currentView, pathname, preservedKey, table, viewActions, views])

  return {
    href: buildHref(),
    children,
    dialogs: viewActions.dialogs,
    activeView: currentView,
  }
}

/**
 * Resolves the active `TableView` (built-in or saved team view) and exposes
 * URL+view merged filter parameter readers so server-side Relay query variables
 * always match `<DataTable>` / `<UrlFilters>` 1:1.
 */
export function useResolvedTableView({
  teamSlug,
  table,
  views,
}: {
  teamSlug: string
  table: string
  views: readonly TableView[]
}) {
  const searchParams = useSearchParams()
  const { teamViews, views: savedViews } = useTableViews(teamSlug, table)

  const urlParams = useMemo(
    () => new URLSearchParams(searchParams.toString()),
    [searchParams]
  )

  const allViews = useMemo<readonly TableView[]>(
    () => [
      ...views,
      ...savedViews.map((v) => ({
        id: v.id,
        name: v.name,
        query: v.query,
        columns: v.columns,
      })),
    ],
    [savedViews, views]
  )

  const activeView = useMemo(
    () => openView(urlParams, allViews),
    [allViews, urlParams]
  )

  const values = (param: string): string[] =>
    valuesOf(urlParams, activeView, param)

  const first = (param: string): string | undefined => values(param)[0]

  return {
    teamViews,
    activeView,
    values,
    first,
    urlParams,
  }
}
