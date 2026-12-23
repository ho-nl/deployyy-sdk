"use client"

import type { ReactNode } from "react"
import type { TooltipContentProps } from "recharts"
import { ChartSwatch, type SeriesLook } from "./ChartSwatch"

/**
 * The hover card of a chart in the popover style: the label, then
 * each series with its colour, name and value in tabular digits. `order`
 * sorts the series, for a stack read from the top.
 */
export function ChartTooltipContent({
  active,
  payload,
  label,
  format,
  formatLabel = (value) => value,
  order,
  looks,
}: Pick<TooltipContentProps<number, string>, "active" | "label"> & {
  /** The series of a recharts tooltip, or the values of a chart that draws its own marks. */
  payload?: readonly {
    dataKey?: unknown
    name?: string | number
    value?: unknown
    color?: string
  }[]
  format: (value: number, dataKey: string) => ReactNode
  /** Runs only while the card shows: an inactive tooltip has no label. */
  formatLabel?: (label: string | number) => ReactNode
  order?: (dataKey: string) => number
  /** The look of each series by its data key: its swatch in place of the square. */
  looks?: Readonly<Record<string, SeriesLook>>
}) {
  if (!active || !payload?.length) return null
  const items = order
    ? payload.toSorted(
        (a, b) => order(String(a.dataKey)) - order(String(b.dataKey))
      )
    : payload
  return (
    <div className="grid min-w-40 gap-1 rounded-popover bg-popover px-3 py-2 text-xs leading-4.5 text-popover-foreground shadow-popover">
      {label !== undefined ? (
        <p className="font-medium">{formatLabel(label)}</p>
      ) : null}
      {items.map((item) => (
        <p key={String(item.dataKey)} className="flex items-center gap-2">
          {looks?.[String(item.dataKey)] ? (
            <ChartSwatch look={looks[String(item.dataKey)]} />
          ) : (
            <span
              aria-hidden
              className="size-2 shrink-0 rounded-[2px]"
              style={{ backgroundColor: item.color }}
            />
          )}
          <span className="mr-auto text-muted-foreground">{item.name}</span>
          <span className="tabular-nums">
            {format(Number(item.value), String(item.dataKey))}
          </span>
        </p>
      ))}
    </div>
  )
}
