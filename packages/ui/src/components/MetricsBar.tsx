"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import * as React from "react"
import { Line, LineChart, YAxis } from "recharts"

import { Button } from "./Button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./Tooltip"
import { cn } from "../lib/utils"

/**
 * The Polaris metrics bar (`s-metrics-bar`): an optional leading control, such as the period, then one `Metric` per
 * figure. The bar scrolls sideways with arrow buttons when the metrics do not fit.
 */
function MetricsBar({
  leading,
  label,
  className,
  children,
}: {
  leading?: React.ReactNode
  /** The accessible name of the list of metrics. */
  label: string
  className?: string
  children: React.ReactNode
}) {
  const scroller = React.useRef<HTMLDivElement>(null)
  const [edges, setEdges] = React.useState({ start: true, end: true })
  React.useEffect(() => {
    const element = scroller.current
    if (!element) return
    const measure = () => {
      const start = element.scrollLeft <= 0
      const end =
        element.scrollLeft + element.clientWidth >= element.scrollWidth - 1
      setEdges((current) =>
        current.start === start && current.end === end
          ? current
          : { start, end }
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    element.addEventListener("scroll", measure, { passive: true })
    return () => {
      observer.disconnect()
      element.removeEventListener("scroll", measure)
    }
  }, [])
  // One step is the width of the first metric.
  const scroll = (direction: 1 | -1) => {
    const element = scroller.current
    const step = element?.firstElementChild?.clientWidth ?? 225
    element?.scrollBy({ left: direction * step, behavior: "smooth" })
  }
  return (
    <div
      data-slot="metrics-bar"
      className={cn("flex h-17 min-w-0 items-stretch", className)}
    >
      {leading ? (
        <div className="flex shrink-0 items-center border-r px-3">
          {leading}
        </div>
      ) : null}
      <div
        ref={scroller}
        role="list"
        aria-label={label}
        className="flex min-w-0 flex-1 [scrollbar-width:none] overflow-x-auto overscroll-x-contain"
      >
        {children}
      </div>
      {edges.start && edges.end ? null : (
        <div className="flex shrink-0 items-center pr-2 pl-1">
          <div className="flex rounded-full bg-muted p-0.5">
            {(
              [
                ["Previous metrics", ChevronLeftIcon, -1, !edges.start],
                ["Next metrics", ChevronRightIcon, 1, !edges.end],
              ] as const
            ).map(([name, Icon, direction, enabled]) => (
              <Button
                key={name}
                variant="ghost"
                size="icon-sm"
                aria-label={name}
                disabled={!enabled}
                onClick={() => scroll(direction)}
                className="rounded-full"
              >
                <Icon />
              </Button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

/** One figure of a `MetricsBar`. With `href` or `onClick`, the metric is a link or a button with a hover field. */
function Metric({
  label,
  definition,
  value,
  sparkline,
  href,
  onClick,
}: {
  label: string
  /** One sentence in the tooltip of the label, which shows a dotted line. */
  definition?: string
  value: React.ReactNode
  /** A `Sparkline` beside the value. */
  sparkline?: React.ReactNode
  href?: string
  onClick?: () => void
}) {
  const field = cn(
    "flex h-full w-full flex-col justify-center rounded-element px-3 py-1 text-left text-sm font-semibold outline-none",
    (href || onClick) &&
      "hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
  )
  const content = (
    <>
      <span className="flex min-w-0 leading-4">
        {definition ? (
          <Tooltip>
            <TooltipTrigger
              render={
                <span className="truncate border-b-2 border-dotted border-border" />
              }
            >
              {label}
            </TooltipTrigger>
            <TooltipContent>{definition}</TooltipContent>
          </Tooltip>
        ) : (
          <span className="truncate">{label}</span>
        )}
      </span>
      <span className="grid grid-cols-[minmax(4.5rem,auto)_5rem] items-center gap-3 leading-5">
        <span className="truncate tabular-nums">{value}</span>
        {sparkline}
      </span>
    </>
  )
  return (
    <div
      role="listitem"
      data-slot="metric"
      className="min-w-[225px] flex-[1_0_auto] p-2"
    >
      {href ? (
        <a href={href} className={field}>
          {content}
        </a>
      ) : onClick ? (
        <button type="button" onClick={onClick} className={field}>
          {content}
        </button>
      ) : (
        <div className={field}>{content}</div>
      )}
    </div>
  )
}

/** The values of a `Metric` over its period as a line of 80 by 20 px without axes, from 0 at the bottom; null values while they load. Null in `values` is a step without a value. */
function Sparkline({ values }: { values: readonly (number | null)[] | null }) {
  if (!values) return <span aria-hidden className="h-5 w-20" />
  return (
    <LineChart
      width={80}
      height={20}
      data={values.map((value) => ({ value }))}
      margin={{ top: 1, right: 1, bottom: 1, left: 1 }}
      aria-hidden
    >
      <YAxis hide domain={[0, (highest: number) => highest || 1]} />
      <Line
        dataKey="value"
        type="linear"
        stroke="var(--series-1)"
        strokeWidth={1.5}
        // A value between two steps without a value has no line: it shows as a dot.
        dot={({ cx, cy, index }) =>
          values[index] != null &&
          values[index - 1] == null &&
          values[index + 1] == null ? (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r={1.5}
              fill="var(--series-1)"
            />
          ) : (
            <g key={index} />
          )
        }
        connectNulls={false}
        isAnimationActive={false}
      />
    </LineChart>
  )
}

export { Metric, MetricsBar, Sparkline }
