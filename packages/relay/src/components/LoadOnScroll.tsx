"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import type { usePaginationFragment } from "react-relay"
import type { OperationType } from "relay-runtime"
import { toast } from "@deployyy/ui/lib/toast"

import { Loader } from "@deployyy/ui/Loader"
import { useT } from "@deployyy/ui/I18n"

export type Pagination = Pick<
  ReturnType<typeof usePaginationFragment<OperationType, never>>,
  "hasNext" | "isLoadingNext" | "loadNext"
>

/**
 * The end of a list of a Relay connection. It loads `pageSize` more edges when it comes within 200px of `root`, or of
 * the viewport, and shows a loader in a row of table row height while a page loads. A failed page shows a toast and
 * stops the loading.
 */
export function LoadOnScroll({
  pagination: { hasNext, isLoadingNext, loadNext },
  pageSize,
  root,
}: {
  pagination: Pagination
  pageSize: number
  root?: RefObject<HTMLElement | null>
}) {
  const t = useT()
  const end = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!end.current || !hasNext || isLoadingNext || failed) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        loadNext(pageSize, {
          onComplete: (error) => {
            if (!error) return
            setFailed(true)
            toast.error(t.message(error.message))
          },
        })
      },
      { root: root?.current, rootMargin: "0px 0px 200px 0px" }
    )
    observer.observe(end.current)
    return () => observer.disconnect()
  }, [hasNext, isLoadingNext, failed, loadNext, pageSize, root])
  if (!isLoadingNext && (!hasNext || failed)) return null
  return (
    <div
      ref={end}
      data-slot="load-on-scroll"
      className="flex h-8 items-center justify-center empty:h-0"
    >
      {isLoadingNext ? <Loader size="inline" label={t("Loading")} /> : null}
    </div>
  )
}
