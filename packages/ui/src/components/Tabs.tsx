"use client"

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs"

import { SEGMENTED, SegmentLabel } from "./Segmented"
import { cn } from "../lib/utils"

function Tabs({ className, ...props }: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col", className)}
      {...props}
    />
  )
}

/**
 * The Polaris segmented control: a track with one white indicator that slides
 * to the selected tab, as wide as its tabs: a caller sets `max-w-none w-full`
 * for the full width.
 */
function TabsList({ className, children, ...props }: TabsPrimitive.List.Props) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(SEGMENTED.track, className)}
      {...props}
    >
      {children}
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        className={SEGMENTED.indicator}
      />
    </TabsPrimitive.List>
  )
}

/** `fixedWidth={false}` renders the content once, for a tab that holds a control or reads data. */
function TabsTab({
  className,
  children,
  fixedWidth = true,
  ...props
}: TabsPrimitive.Tab.Props & { fixedWidth?: boolean }) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-tab"
      className={cn(SEGMENTED.segment, "data-active:font-medium", className)}
      {...props}
    >
      {fixedWidth ? <SegmentLabel>{children}</SegmentLabel> : children}
    </TabsPrimitive.Tab>
  )
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  )
}

export { Tabs, TabsContent, TabsList, TabsTab }
