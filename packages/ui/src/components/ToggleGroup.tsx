"use client"

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle"
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group"
import { useCallback, useEffect, useState } from "react"

import { SEGMENTED, SegmentLabel } from "./Segmented"
import { cn } from "../lib/utils"

/**
 * A segmented control of toggles. One choice slides the white indicator to the
 * pressed segment, as the segmented tabs; with `multiple` each pressed segment
 * is white.
 */
function ToggleGroup({
  className,
  multiple,
  children,
  ref,
  ...props
}: ToggleGroupPrimitive.Props) {
  const [track, setTrack] = useState<HTMLDivElement | null>(null)
  const trackRef = useCallback(
    (element: HTMLDivElement | null) => {
      setTrack(element)
      if (typeof ref === "function") ref(element)
      else if (ref) ref.current = element
    },
    [ref]
  )
  const [indicator, setIndicator] = useState<{
    left: number
    width: number
  } | null>(null)
  useEffect(() => {
    const element = track
    if (!element || multiple) return
    // The pressed segment changes inside Base UI, so the attribute is the source.
    const measure = () => {
      const pressed = element.querySelector<HTMLElement>("[data-pressed]")
      setIndicator(
        pressed
          ? { left: pressed.offsetLeft, width: pressed.offsetWidth }
          : null
      )
    }
    measure()
    const observer = new MutationObserver(measure)
    observer.observe(element, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-pressed"],
    })
    const resize = new ResizeObserver(measure)
    resize.observe(element)
    return () => {
      observer.disconnect()
      resize.disconnect()
    }
  }, [track, multiple])
  return (
    <ToggleGroupPrimitive
      ref={trackRef}
      data-slot="toggle-group"
      multiple={multiple}
      data-multiple={multiple || undefined}
      className={cn("group/toggle-group", SEGMENTED.track, className)}
      style={
        indicator
          ? {
              "--active-tab-left": `${indicator.left}px`,
              "--active-tab-width": `${indicator.width}px`,
            }
          : undefined
      }
      {...props}
    >
      {children}
      {!multiple && indicator ? (
        <span
          data-slot="toggle-group-indicator"
          className={SEGMENTED.indicator}
        />
      ) : null}
    </ToggleGroupPrimitive>
  )
}

function ToggleGroupItem({
  className,
  children,
  ...props
}: TogglePrimitive.Props) {
  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      className={cn(
        SEGMENTED.segment,
        "data-pressed:font-medium group-data-multiple/toggle-group:data-pressed:bg-segment group-data-multiple/toggle-group:data-pressed:shadow-segment",
        className
      )}
      {...props}
    >
      <SegmentLabel>{children}</SegmentLabel>
    </TogglePrimitive>
  )
}

export { ToggleGroup, ToggleGroupItem }
