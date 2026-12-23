"use client"

import { Cell, Pie, PieChart, Tooltip as ChartTooltip } from "recharts"
import { ChartTooltipContent } from "./ChartTooltip"

const SIZE = 128

/** The shares of a whole as a ring, in the order of `values`, with the name and the value of a part on a hover. */
export function DonutChart({
  values,
  format,
}: {
  values: readonly { name: string; value: number; color: string }[]
  format: (value: number) => string
}) {
  return (
    <PieChart
      width={SIZE}
      height={SIZE}
      className="shrink-0"
      data-testid="donut-chart"
    >
      <Pie
        data={[...values]}
        dataKey="value"
        nameKey="name"
        innerRadius={SIZE / 4}
        outerRadius={SIZE / 2}
        startAngle={90}
        endAngle={-270}
        stroke="var(--background)"
        strokeWidth={1}
        isAnimationActive={false}
      >
        {values.map((part) => (
          <Cell key={part.name} fill={part.color} />
        ))}
      </Pie>
      <ChartTooltip
        content={({ active, payload }) => (
          <ChartTooltipContent
            active={active}
            payload={payload?.map((item) => ({
              ...item,
              color: values.find((part) => part.name === item.name)?.color,
            }))}
            format={format}
          />
        )}
      />
    </PieChart>
  )
}
