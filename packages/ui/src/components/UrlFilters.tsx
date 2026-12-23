"use client"

import { hrefWithQuery } from "../lib/readableQuery"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import * as React from "react"

import { UrlFilterContext } from "./DataTable"
import { replaceParams } from "../lib/tableViews"

/** URL search params for the views, the filters and the sort of the tables inside; a change drops `pageParam`. With `local`, updates stay in memory and sync the URL via History API without a server navigation. */
export function UrlFilters({
  pageParam,
  local = false,
  children,
}: {
  pageParam?: string
  local?: boolean
  children: React.ReactNode
}) {
  const initialSearchParams = useSearchParams()
  const [localParams, setLocalParams] = React.useState(
    () => new URLSearchParams(initialSearchParams.toString())
  )
  const [optimisticParams, setOptimisticParams] =
    React.useOptimistic<URLSearchParams>(initialSearchParams)
  const params = local ? localParams : optimisticParams
  const pathname = usePathname()
  const router = useRouter()
  const [pending, startTransition] = React.useTransition()
  const value = React.useMemo(() => {
    const href = (next: URLSearchParams) => hrefWithQuery(pathname, next)
    const page = Number(pageParam ? params.get(pageParam) : null)
    const replace = (next: URLSearchParams) => {
      if (pageParam) next.delete(pageParam)
      if (local) {
        setLocalParams(next)
        window.history.replaceState(null, "", href(next))
        return
      }
      startTransition(() => {
        setOptimisticParams(next)
        router.replace(href(next), { scroll: false })
      })
    }
    return {
      pending: local ? false : pending,
      params,
      get: (name: string) => params.get(name) ?? "",
      set: (values: Record<string, string>) => {
        const next = new URLSearchParams(params.toString())
        for (const [name, value] of Object.entries(values)) {
          if (value) next.set(name, value)
          else next.delete(name)
        }
        replace(next)
      },
      setAll: (values: Record<string, readonly string[]>) => {
        const next = replaceParams(params, values)
        if (local) {
          setLocalParams(next)
          window.history.replaceState(null, "", href(next))
          return
        }
        // The columns change no data: the History API updates the URL without a navigation.
        if (Object.keys(values).every((name) => name === "columns"))
          window.history.replaceState(null, "", href(next))
        else replace(next)
      },
      ...(pageParam
        ? {
            paging: {
              page: Number.isInteger(page) && page > 1 ? page : 1,
              setPage: (page: number) => {
                const next = new URLSearchParams(params.toString())
                if (page > 1) next.set(pageParam, String(page))
                else next.delete(pageParam)
                if (local) {
                  setLocalParams(next)
                  window.history.pushState(null, "", href(next))
                  return
                }
                startTransition(() => {
                  setOptimisticParams(next)
                  router.push(href(next), { scroll: false })
                })
              },
            },
          }
        : {}),
    }
  }, [params, setOptimisticParams, pathname, router, pageParam, pending, local])
  return <UrlFilterContext value={value}>{children}</UrlFilterContext>
}
