import type { ReactNode } from "react"

/** How a chart draws one series: the line on top and the fill below it. */
export type SeriesLook = {
  color: string
  line: "solid" | "thin" | "dashed" | "none"
  /** The opacity of the line. */
  lineOpacity?: number
  /** The opacity of the fill of an area, in the colour of `fillColor` or `color`. */
  fill?: number
  fillColor?: string
}

/** The dash of a dashed line of a chart. */
export const DASH = "4 3"

/** The swatch of a series in a legend and a tooltip, drawn as the chart draws the series. */
export function ChartSwatch({ look }: { look: SeriesLook }) {
  const top = look.fill === undefined ? 5 : 2
  return (
    <svg
      aria-hidden
      viewBox="0 0 14 10"
      className="h-2.5 w-3.5 shrink-0 overflow-visible"
    >
      {look.fill === undefined ? null : (
        <rect
          x="0"
          y={top}
          width="14"
          height={10 - top}
          fill={look.fillColor ?? look.color}
          fillOpacity={look.fill}
        />
      )}
      {look.line === "none" ? null : (
        <line
          x1="0"
          x2="14"
          y1={top}
          y2={top}
          stroke={look.color}
          strokeOpacity={look.lineOpacity ?? 1}
          strokeWidth={look.line === "thin" ? 1 : 2}
          strokeDasharray={look.line === "dashed" ? "3 2" : undefined}
        />
      )}
    </svg>
  )
}

/** The legend of a chart: each series with its swatch. */
export function ChartLegend({
  series,
  children,
}: {
  series: readonly { name: string; look: SeriesLook }[]
  /** Entries without a series, such as a reference line. */
  children?: ReactNode
}) {
  return (
    <>
      {series.map((item) => (
        <span key={item.name} className="flex items-center gap-2 text-sm">
          <ChartSwatch look={item.look} />
          {item.name}
        </span>
      ))}
      {children}
    </>
  )
}
