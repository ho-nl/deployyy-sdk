"use client"

import { useRef, type ReactNode } from "react"

import { LoadOnScroll, type Pagination } from "./LoadOnScroll"
import { ScrollArea } from "@deployyy/ui/ScrollArea"
import { cn } from "@deployyy/ui/lib/utils"

/**
 * A box of limited height that scrolls its list. The next page loads when the end of the list comes into view.
 * `className` sets another height, and `viewportClassName` styles the box that scrolls.
 */
export function InfiniteScroll({
  pagination,
  pageSize,
  className,
  viewportClassName,
  children,
}: {
  pagination: Pagination
  pageSize: number
  className?: string
  viewportClassName?: string
  children: ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  return (
    <ScrollArea
      viewportRef={box}
      className={cn("max-h-96", className)}
      viewportClassName={viewportClassName}
    >
      {children}
      <LoadOnScroll pagination={pagination} pageSize={pageSize} root={box} />
    </ScrollArea>
  )
}
