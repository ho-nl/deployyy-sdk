"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { useTransition } from "react"
import { hrefWithQuery } from "./readableQuery.ts"

/** Writes search parameters of the page: an empty value removes the parameter. */
export function useSearchParamsSet() {
  const params = useSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const set = (values: Record<string, string>) => {
    const next = new URLSearchParams(params.toString())
    for (const [name, value] of Object.entries(values)) {
      if (value) next.set(name, value)
      else next.delete(name)
    }
    startTransition(() =>
      router.replace(hrefWithQuery(pathname, next), {
        scroll: false,
      })
    )
  }
  return [pending, set] as const
}
