"use client"

import type { ComponentProps, ReactElement, ReactNode } from "react"

import { DESKTOP, useMediaQuery } from "../hooks/useMediaQuery"
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "./Drawer"
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "./Popover"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./Tooltip"
import { cn } from "../lib/utils"

/** A popover from `trigger` on a desktop, a bottom sheet on a phone; the server renders the sheet trigger. */
export function PopoverOrSheet({
  trigger,
  title,
  footer,
  open,
  onOpenChange,
  onOpenChangeComplete,
  side,
  align = "start",
  sideOffset,
  hideDesktopHeader = false,
  tooltip,
  tooltipClassName,
  className,
  children,
}: {
  trigger: ReactElement
  title: ReactNode
  /** The actions, such as "Apply" and "Reset". */
  footer?: ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onOpenChangeComplete?: (open: boolean) => void
  side?: ComponentProps<typeof PopoverContent>["side"]
  align?: ComponentProps<typeof PopoverContent>["align"]
  sideOffset?: number
  /** Omit the desktop popover title header when the content supplies its own top header. */
  hideDesktopHeader?: boolean
  tooltip?: ReactNode
  tooltipClassName?: string
  /** The classes of the popover; the sheet is as wide as the screen. */
  className?: string
  children: ReactNode
}) {
  const desktop = useMediaQuery(DESKTOP)
  if (desktop) {
    const popoverTrigger = <PopoverTrigger render={trigger} />
    return (
      <Popover
        open={open}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
      >
        {tooltip ? (
          <Tooltip disabled={Boolean(open)}>
            <TooltipTrigger render={popoverTrigger} />
            <TooltipContent
              side={side ?? "right"}
              sideOffset={10}
              className={tooltipClassName}
            >
              {tooltip}
            </TooltipContent>
          </Tooltip>
        ) : (
          popoverTrigger
        )}
        <PopoverContent
          side={side}
          align={align}
          sideOffset={sideOffset}
          className={cn("w-80", className)}
        >
          {hideDesktopHeader ? null : (
            <PopoverHeader>
              <PopoverTitle>{title}</PopoverTitle>
            </PopoverHeader>
          )}
          {children}
          {footer ? (
            <div className="flex justify-end gap-2">{footer}</div>
          ) : null}
        </PopoverContent>
      </Popover>
    )
  }
  return (
    <Drawer
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      <DrawerTrigger render={trigger} />
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>{title}</DrawerTitle>
        </DrawerHeader>
        <div className="flex flex-col gap-4 px-4 pb-4">{children}</div>
        {footer ? <DrawerFooter>{footer}</DrawerFooter> : null}
      </DrawerContent>
    </Drawer>
  )
}
