"use client"

import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area"
import type { Ref } from "react"

import { cn } from "../lib/utils"

/**
 * The content fades out at an edge where more content is to scroll. A `panel`, such as the page panel or a drawer, scrolls below its sticky header row, without the fade.
 * The scrollbar follows `data-scrollbars` of the root layout: an overlay scrollbar shows only while the area scrolls or under the pointer.
 */
function ScrollArea({
  className,
  viewportClassName,
  contentClassName,
  children,
  viewportRef,
  horizontal,
  scrollbars = true,
  panel,
  ...props
}: ScrollAreaPrimitive.Root.Props & {
  viewportClassName?: string
  contentClassName?: string
  viewportRef?: Ref<HTMLDivElement>
  horizontal?: boolean
  scrollbars?: boolean
  panel?: boolean
}) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative flex min-w-0 flex-col", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        ref={viewportRef}
        data-slot="scroll-area-viewport"
        className={cn(
          "size-full max-h-[inherit] overscroll-contain rounded-[inherit] transition-[color,box-shadow] outline-none [corner-shape:inherit] focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1",
          !scrollbars && "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          panel
            ? "overflow-x-hidden!"
            : horizontal
              ? "[mask-image:linear-gradient(to_bottom,transparent_0,black_min(2rem,var(--scroll-area-overflow-y-start,0px)),black_calc(100%_-_min(2rem,var(--scroll-area-overflow-y-end,0px))),transparent_100%),linear-gradient(to_right,transparent_0,black_min(2rem,var(--scroll-area-overflow-x-start,0px)),black_calc(100%_-_min(2rem,var(--scroll-area-overflow-x-end,0px))),transparent_100%)] [mask-composite:intersect]"
              : "[mask-image:linear-gradient(to_bottom,transparent_0,black_min(2rem,var(--scroll-area-overflow-y-start,0px)),black_calc(100%_-_min(2rem,var(--scroll-area-overflow-y-end,0px))),transparent_100%)]",
          !panel &&
            scrollbars &&
            "in-data-[scrollbars=classic]:data-has-overflow-y:pr-3.5",
          viewportClassName
        )}
      >
        <ScrollAreaPrimitive.Content
          data-slot="scroll-area-content"
          className={cn(!horizontal && "w-full min-w-0!", contentClassName)}
        >
          {children}
        </ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      {scrollbars ? (
        <>
          <ScrollBar
            className={
              panel ? "top-(--console-topbar-height)! z-40" : undefined
            }
          />
          {horizontal ? <ScrollBar orientation="horizontal" /> : null}
          <ScrollAreaPrimitive.Corner />
        </>
      ) : null}
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollAreaPrimitive.Scrollbar.Props) {
  return (
    <ScrollAreaPrimitive.Scrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        "flex touch-none p-px transition-opacity duration-500 select-none in-data-[scrollbars=overlay]:opacity-0 in-data-[scrollbars=overlay]:hover:opacity-100 in-data-[scrollbars=overlay]:hover:duration-150 in-data-[scrollbars=overlay]:data-scrolling:opacity-100 in-data-[scrollbars=overlay]:data-scrolling:duration-150 data-horizontal:h-2.5 data-horizontal:flex-col data-horizontal:border-t data-horizontal:border-t-transparent data-vertical:h-full data-vertical:w-2.5 data-vertical:border-l data-vertical:border-l-transparent",
        className
      )}
      {...props}
    >
      <ScrollAreaPrimitive.Thumb
        data-slot="scroll-area-thumb"
        className="relative flex-1 rounded-full bg-border"
      />
    </ScrollAreaPrimitive.Scrollbar>
  )
}

export { ScrollArea, ScrollBar }
