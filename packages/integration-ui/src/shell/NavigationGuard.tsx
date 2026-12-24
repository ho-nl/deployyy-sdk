"use client"

import {
  AppRouterContext,
  type AppRouterInstance,
} from "next/dist/shared/lib/app-router-context.shared-runtime"
import { use, useEffect, useMemo, type ReactNode } from "react"

import { refuseNavigation, refuseTraversal } from "./navigationGuard.ts"

export function NavigationGuard({ children }: { children: ReactNode }) {
  const router = use(AppRouterContext)
  const guarded = useMemo(
    (): AppRouterInstance | null =>
      router && {
        ...router,
        push: (href, options) => {
          if (!refuseNavigation(location.href, href)) router.push(href, options)
        },
        replace: (href, options) => {
          if (!refuseNavigation(location.href, href))
            router.replace(href, options)
        },
        back: () => {
          if (!refuseNavigation(location.href)) router.back()
        },
        forward: () => {
          if (!refuseNavigation(location.href)) router.forward()
        },
      },
    [router]
  )
  useEffect(() => {
    const click = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      )
        return
      const anchor = event.target.closest("a[href]")
      if (
        !(anchor instanceof HTMLAnchorElement) ||
        (anchor.target && anchor.target !== "_self") ||
        anchor.hasAttribute("download")
      )
        return
      if (!refuseNavigation(location.href, anchor.href)) return
      event.preventDefault()
      event.stopPropagation()
    }
    const unload = (event: BeforeUnloadEvent) => {
      if (refuseNavigation(location.href)) event.preventDefault()
    }
    const traverse = () => {
      refuseTraversal()
    }
    document.addEventListener("click", click, true)
    window.addEventListener("popstate", traverse)
    window.addEventListener("beforeunload", unload)
    return () => {
      document.removeEventListener("click", click, true)
      window.removeEventListener("popstate", traverse)
      window.removeEventListener("beforeunload", unload)
    }
  }, [])
  return <AppRouterContext value={guarded}>{children}</AppRouterContext>
}
