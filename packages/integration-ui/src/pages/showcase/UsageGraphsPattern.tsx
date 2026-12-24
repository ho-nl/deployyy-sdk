"use client"

import { DownloadIcon } from "lucide-react"
import { useMemo, useState } from "react"
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis,
} from "recharts"

import { Button } from "@deployyy/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "@deployyy/ui/Card"
import { ChartTooltipContent } from "@deployyy/ui/ChartTooltip"
import { Checkbox } from "@deployyy/ui/Checkbox"
import { DataTable, type DataTableColumn } from "@deployyy/ui/DataTable"
import { DonutChart } from "@deployyy/ui/DonutChart"
import { Metric, MetricsBar, Sparkline } from "@deployyy/ui/MetricsBar"
import { ToggleGroup, ToggleGroupItem } from "@deployyy/ui/ToggleGroup"
import { UsageMeterCell } from "@deployyy/ui/UsageMeter"
import { toast } from "@deployyy/ui/lib/toast"

import { Part } from "./Part.tsx"

type ProductDay = {
  label: string
  compute: number
  storage: number
  cdn: number
}

type ProjectDay = {
  label: string
  core: number
  storefront: number
  mobile: number
}

const DAILY_BY_PRODUCT: readonly ProductDay[] = [
  { label: "Dec 11", compute: 5.4, storage: 2.1, cdn: 1.3 },
  { label: "Dec 12", compute: 6.1, storage: 2.2, cdn: 1.6 },
  { label: "Dec 13", compute: 5.8, storage: 2.3, cdn: 1.4 },
  { label: "Dec 14", compute: 4.9, storage: 2.3, cdn: 1.1 },
  { label: "Dec 15", compute: 4.7, storage: 2.4, cdn: 1.2 },
  { label: "Dec 16", compute: 6.9, storage: 2.5, cdn: 1.9 },
  { label: "Dec 17", compute: 7.4, storage: 2.6, cdn: 2.2 },
  { label: "Dec 18", compute: 7.1, storage: 2.7, cdn: 2.0 },
  { label: "Dec 19", compute: 6.8, storage: 2.7, cdn: 1.8 },
  { label: "Dec 20", compute: 7.6, storage: 2.8, cdn: 2.3 },
  { label: "Dec 21", compute: 6.2, storage: 2.9, cdn: 1.7 },
  { label: "Dec 22", compute: 6.5, storage: 2.9, cdn: 1.9 },
  { label: "Dec 23", compute: 7.9, storage: 3.0, cdn: 2.4 },
  { label: "Dec 24", compute: 7.2, storage: 3.1, cdn: 2.1 },
]

const DAILY_BY_PROJECT: readonly ProjectDay[] = [
  { label: "Dec 11", core: 4.1, storefront: 3.2, mobile: 1.5 },
  { label: "Dec 12", core: 4.5, storefront: 3.7, mobile: 1.7 },
  { label: "Dec 13", core: 4.3, storefront: 3.5, mobile: 1.7 },
  { label: "Dec 14", core: 3.8, storefront: 3.0, mobile: 1.5 },
  { label: "Dec 15", core: 3.7, storefront: 3.1, mobile: 1.5 },
  { label: "Dec 16", core: 4.9, storefront: 4.4, mobile: 2.0 },
  { label: "Dec 17", core: 5.2, storefront: 4.8, mobile: 2.2 },
  { label: "Dec 18", core: 5.1, storefront: 4.5, mobile: 2.2 },
  { label: "Dec 19", core: 4.8, storefront: 4.4, mobile: 2.1 },
  { label: "Dec 20", core: 5.3, storefront: 5.0, mobile: 2.4 },
  { label: "Dec 21", core: 4.6, storefront: 4.2, mobile: 2.0 },
  { label: "Dec 22", core: 4.8, storefront: 4.4, mobile: 2.1 },
  { label: "Dec 23", core: 5.6, storefront: 5.2, mobile: 2.5 },
  { label: "Dec 24", core: 5.1, storefront: 4.9, mobile: 2.4 },
]

const COMPUTE_DISTRIBUTION = [
  { from: 0.0, share: 0.06 },
  { from: 0.25, share: 0.14 },
  { from: 0.5, share: 0.28 },
  { from: 0.75, share: 0.34 },
  { from: 1.0, share: 0.21 },
  { from: 1.25, share: 0.12 },
  { from: 1.5, share: 0.06 },
  { from: 1.75, share: 0.03 },
  { from: 2.0, share: 0 },
] as const

const METRIC_SERIES = [
  { time: "09:00", cpu: 28, p95: 94 },
  { time: "10:00", cpu: 41, p95: 118 },
  { time: "11:00", cpu: 52, p95: 142 },
  { time: "12:00", cpu: 47, p95: 131 },
  { time: "13:00", cpu: 64, p95: 168 },
  { time: "14:00", cpu: 58, p95: 149 },
  { time: "15:00", cpu: 49, p95: 126 },
  { time: "16:00", cpu: 44, p95: 115 },
  { time: "17:00", cpu: 36, p95: 102 },
] as const

const DONUT_SEGMENTS = [
  { name: "Waiting", value: 0.385, color: "var(--series-1)" },
  { name: "Redis cache", value: 0.038, color: "var(--series-2)" },
  { name: "PostgreSQL", value: 0.017, color: "var(--series-3)" },
  { name: "Other", value: 0.117, color: "var(--series-other)" },
] as const

type UsageLine = {
  key: string
  name: string
  color: string
  trend: readonly number[]
  resource: "CPU" | "MEMORY" | "STORAGE"
  used: number
  reserved: number
  target: number | null
  charge: number
}

function formatEur(value: number) {
  return `€ ${value.toFixed(2)}`
}

const AXIS_TICK = { fill: "var(--muted-foreground)", fontSize: 12 }

/**
 * Usage & Observability charts extracted directly from Deployyy Console:
 * 1. `Usage.tsx` cost breakdown: `MetricsBar` + `Sparkline`s, grouping/view/cumulative controls, Recharts `BarChart` with `ChartTooltipContent`, and `DataTable` breakdown with `UsageMeterCell`.
 * 2. `EnvironmentPartCompute.tsx` & `ConsolePartsPreview.tsx` telemetry: step `AreaChart` with reservation/target reference lines, multi-series `LineChart`, and `DonutChart`.
 */
export function UsageGraphsPattern() {
  const [grouping, setGrouping] = useState<"product" | "project">("product")
  const [period, setPeriod] = useState<"daily" | "weekly">("daily")
  const [cumulative, setCumulative] = useState(false)

  const seriesMeta = useMemo(
    () =>
      grouping === "product"
        ? ([
            { key: "compute", name: "Compute", color: "var(--series-1)" },
            {
              key: "storage",
              name: "Object storage",
              color: "var(--series-2)",
            },
            { key: "cdn", name: "CDN & egress", color: "var(--series-3)" },
          ] as const)
        : ([
            { key: "core", name: "Core Platform", color: "var(--series-1)" },
            {
              key: "storefront",
              name: "Website Relaunch",
              color: "var(--series-2)",
            },
            { key: "mobile", name: "Mobile App v2", color: "var(--series-3)" },
          ] as const),
    [grouping]
  )

  const chartData = useMemo(() => {
    const raw: Record<string, string | number>[] =
      grouping === "product"
        ? DAILY_BY_PRODUCT.map((d) => ({ ...d }))
        : DAILY_BY_PROJECT.map((d) => ({ ...d }))

    const grouped =
      period === "daily"
        ? raw
        : [
            raw.slice(0, 7).reduce<Record<string, string | number>>(
              (acc, row) => {
                for (const s of seriesMeta) {
                  acc[s.key] =
                    Number(acc[s.key] ?? 0) + Number(row[s.key] ?? 0)
                }
                return acc
              },
              { label: "Week 50" }
            ),
            raw.slice(7).reduce<Record<string, string | number>>(
              (acc, row) => {
                for (const s of seriesMeta) {
                  acc[s.key] =
                    Number(acc[s.key] ?? 0) + Number(row[s.key] ?? 0)
                }
                return acc
              },
              { label: "Week 51" }
            ),
          ]

    if (!cumulative) return grouped

    const running: Record<string, number> = {}
    return grouped.map((row) => {
      const next: Record<string, string | number> = { label: row.label }
      for (const s of seriesMeta) {
        running[s.key] = (running[s.key] ?? 0) + Number(row[s.key] ?? 0)
        next[s.key] = Number(running[s.key].toFixed(2))
      }
      return next
    })
  }, [grouping, period, cumulative, seriesMeta])

  const breakdownRows = useMemo<UsageLine[]>(() => {
    if (grouping === "product") {
      return [
        {
          key: "compute",
          name: "Compute",
          color: "var(--series-1)",
          trend: DAILY_BY_PRODUCT.map((d) => d.compute),
          resource: "CPU",
          used: 1.42,
          reserved: 2.0,
          target: 1.75,
          charge: DAILY_BY_PRODUCT.reduce((sum, d) => sum + d.compute, 0),
        },
        {
          key: "storage",
          name: "Object storage",
          color: "var(--series-2)",
          trend: DAILY_BY_PRODUCT.map((d) => d.storage),
          resource: "STORAGE",
          used: 48 * 2 ** 30,
          reserved: 100 * 2 ** 30,
          target: null,
          charge: DAILY_BY_PRODUCT.reduce((sum, d) => sum + d.storage, 0),
        },
        {
          key: "cdn",
          name: "CDN & egress",
          color: "var(--series-3)",
          trend: DAILY_BY_PRODUCT.map((d) => d.cdn),
          resource: "MEMORY",
          used: 3.1 * 2 ** 30,
          reserved: 4.0 * 2 ** 30,
          target: 3.5 * 2 ** 30,
          charge: DAILY_BY_PRODUCT.reduce((sum, d) => sum + d.cdn, 0),
        },
      ]
    }
    return [
      {
        key: "core",
        name: "Core Platform",
        color: "var(--series-1)",
        trend: DAILY_BY_PROJECT.map((d) => d.core),
        resource: "CPU",
        used: 1.12,
        reserved: 1.5,
        target: 1.25,
        charge: DAILY_BY_PROJECT.reduce((sum, d) => sum + d.core, 0),
      },
      {
        key: "storefront",
        name: "Website Relaunch",
        color: "var(--series-2)",
        trend: DAILY_BY_PROJECT.map((d) => d.storefront),
        resource: "MEMORY",
        used: 2.6 * 2 ** 30,
        reserved: 3.0 * 2 ** 30,
        target: null,
        charge: DAILY_BY_PROJECT.reduce((sum, d) => sum + d.storefront, 0),
      },
      {
        key: "mobile",
        name: "Mobile App v2",
        color: "var(--series-3)",
        trend: DAILY_BY_PROJECT.map((d) => d.mobile),
        resource: "STORAGE",
        used: 18 * 2 ** 30,
        reserved: 50 * 2 ** 30,
        target: null,
        charge: DAILY_BY_PROJECT.reduce((sum, d) => sum + d.mobile, 0),
      },
    ]
  }, [grouping])

  const totalCharge = breakdownRows.reduce((sum, row) => sum + row.charge, 0)

  const columns: DataTableColumn<UsageLine>[] = [
    {
      id: "name",
      header: grouping === "product" ? "Product" : "Project",
      accessorKey: "name",
      footer: () => <span className="font-medium">Total</span>,
      cell: ({ row: { original: line } }) => (
        <span className="flex items-center gap-2">
          <span
            aria-hidden
            className="size-2 shrink-0 rounded-[2px]"
            style={{ backgroundColor: line.color }}
          />
          <span>{line.name}</span>
        </span>
      ),
      meta: { primary: true },
    },
    {
      id: "trend",
      header: "Trend",
      enableSorting: false,
      cell: ({ row: { original: line } }) => <Sparkline values={line.trend} />,
    },
    {
      id: "utilization",
      header: "Utilization",
      enableSorting: false,
      cell: ({ row: { original: line } }) => (
        <UsageMeterCell
          resource={line.resource}
          used={line.used}
          reserved={line.reserved}
          target={line.target}
        />
      ),
    },
    {
      id: "charge",
      header: "Charge",
      accessorKey: "charge",
      footer: () => <span className="font-medium">{formatEur(totalCharge)}</span>,
      cell: ({ row: { original: line } }) => formatEur(line.charge),
      meta: { numeric: true },
    },
  ]

  const totalSeries = DAILY_BY_PRODUCT.map(
    (d) => d.compute + d.storage + d.cdn
  )

  return (
    <Part
      name="Usage & telemetry graphs (Usage.tsx & Compute charts)"
      use="MetricsBar with Sparklines, interactive BarChart cost breakdown with ChartTooltipContent and DataTable UsageMeter rows, plus step AreaChart, multi-series LineChart, and DonutChart"
    >
      <div className="flex w-full max-w-[60rem] flex-col gap-6">
        {/* MetricsBar summary strip */}
        <Card className="overflow-hidden py-0">
          <MetricsBar label="Usage summary">
            <Metric
              label="Period total"
              definition="Metered usage charges accrued over the last 14 days."
              value={formatEur(totalCharge)}
              sparkline={<Sparkline values={totalSeries} />}
            />
            <Metric
              label="Compute"
              definition="CPU and memory reservation charges across active services."
              value={formatEur(
                DAILY_BY_PRODUCT.reduce((sum, d) => sum + d.compute, 0)
              )}
              sparkline={
                <Sparkline values={DAILY_BY_PRODUCT.map((d) => d.compute)} />
              }
            />
            <Metric
              label="Object storage"
              definition="Stored bytes and S3 bucket operations."
              value={formatEur(
                DAILY_BY_PRODUCT.reduce((sum, d) => sum + d.storage, 0)
              )}
              sparkline={
                <Sparkline values={DAILY_BY_PRODUCT.map((d) => d.storage)} />
              }
            />
            <Metric
              label="CDN & egress"
              definition="Edge cache transfer and outbound bandwidth."
              value={formatEur(
                DAILY_BY_PRODUCT.reduce((sum, d) => sum + d.cdn, 0)
              )}
              sparkline={
                <Sparkline values={DAILY_BY_PRODUCT.map((d) => d.cdn)} />
              }
            />
          </MetricsBar>
        </Card>

        {/* Cost breakdown BarChart + controls */}
        <section className="grid gap-4" aria-labelledby="demo-usage-breakdown">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h3 id="demo-usage-breakdown" className="mr-auto text-heading">
              Cost breakdown
            </h3>
            <ToggleGroup
              aria-label="Group by"
              value={[grouping]}
              onValueChange={(next: string[]) => {
                if (next[0] === "product" || next[0] === "project") {
                  setGrouping(next[0])
                }
              }}
            >
              <ToggleGroupItem value="product">By product</ToggleGroupItem>
              <ToggleGroupItem value="project">By project</ToggleGroupItem>
            </ToggleGroup>
            <ToggleGroup
              aria-label="Interval"
              value={[period]}
              onValueChange={(next: string[]) => {
                if (next[0] === "daily" || next[0] === "weekly") {
                  setPeriod(next[0])
                }
              }}
            >
              <ToggleGroupItem value="daily">Daily</ToggleGroupItem>
              <ToggleGroupItem value="weekly">Weekly</ToggleGroupItem>
            </ToggleGroup>
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <Checkbox
                checked={cumulative}
                onCheckedChange={(checked: boolean) => setCumulative(checked)}
              />
              Cumulative
            </label>
            <Button
              type="button"
              variant="outline"
              onClick={() => toast.info("Exported usage breakdown CSV")}
            >
              <DownloadIcon data-icon="inline-start" />
              Export CSV
            </Button>
          </div>

          <div className="h-64 min-w-0">
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 920, height: 256 }}
            >
              <BarChart data={chartData} barCategoryGap="20%">
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={24}
                  tick={AXIS_TICK}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width="auto"
                  tick={AXIS_TICK}
                  tickFormatter={(value: number) => `€${value}`}
                />
                <ChartTooltip
                  cursor={{ fill: "var(--muted)" }}
                  content={({ active, payload, label }) => (
                    <ChartTooltipContent
                      active={active}
                      payload={payload}
                      label={label}
                      format={(value) => formatEur(value)}
                      order={(dataKey) =>
                        -seriesMeta.findIndex((s) => s.key === dataKey)
                      }
                    />
                  )}
                />
                {seriesMeta.map((series) => (
                  <Bar
                    key={series.key}
                    dataKey={series.key}
                    name={series.name}
                    stackId="usage"
                    fill={series.color}
                    stroke="var(--card)"
                    strokeWidth={1}
                    isAnimationActive={false}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>

          <Card>
            <DataTable
              id="pattern-usage-lines"
              columns={columns}
              data={breakdownRows}
              getRowId={(line) => line.key}
              emptyLabel="No usage in this range"
              columnMenu={false}
              showFooter
            />
          </Card>
        </section>

        {/* Secondary telemetry row: Compute AreaChart, Live LineChart, DonutChart */}
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1.15fr]">
          <Card>
            <CardHeader>
              <CardTitle>CPU distribution</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              <p className="text-xs text-muted-foreground">
                Minutes per core bucket against reserved (1.5 CPU) and target
                (1.25 CPU)
              </p>
              <div className="h-36 min-w-0">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                  initialDimension={{ width: 280, height: 144 }}
                >
                  <AreaChart
                    data={[...COMPUTE_DISTRIBUTION]}
                    margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid vertical={false} stroke="var(--border)" />
                    <XAxis
                      dataKey="from"
                      type="number"
                      domain={[0, 2]}
                      ticks={[0, 0.5, 1, 1.5, 2]}
                      tickFormatter={(v: number) => `${v} CPU`}
                      tickLine={false}
                      axisLine={false}
                      tickMargin={4}
                      tick={AXIS_TICK}
                    />
                    <YAxis
                      domain={[0, 0.4]}
                      ticks={[0, 0.1, 0.2, 0.3, 0.4]}
                      tickLine={false}
                      axisLine={false}
                      width="auto"
                      tickMargin={4}
                      tick={AXIS_TICK}
                      tickFormatter={(v: number) => `${Math.round(v * 100)}%`}
                    />
                    <ChartTooltip
                      content={({ active, payload, label }) => (
                        <ChartTooltipContent
                          active={active}
                          payload={payload}
                          label={label}
                          formatLabel={(v) => `${Number(v)} CPU`}
                          format={(v) => `${Math.round(v * 100)}%`}
                        />
                      )}
                    />
                    <Area
                      type="stepAfter"
                      dataKey="share"
                      name="Minutes"
                      stroke="var(--series-2)"
                      fill="var(--series-2)"
                      fillOpacity={0.8}
                      isAnimationActive={false}
                    />
                    <ReferenceLine
                      x={1.5}
                      stroke="var(--muted-foreground)"
                      strokeDasharray="3 3"
                    />
                    <ReferenceLine
                      x={1.25}
                      stroke="var(--foreground)"
                      strokeWidth={1.5}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>CPU &amp; P95 latency</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2">
              <p className="text-xs text-muted-foreground">
                Hourly load (%) and response latency (ms)
              </p>
              <div className="h-36 min-w-0">
                <ResponsiveContainer
                  width="100%"
                  height="100%"
                  initialDimension={{ width: 280, height: 144 }}
                >
                  <LineChart
                    data={[...METRIC_SERIES]}
                    margin={{ top: 4, right: 6, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid vertical={false} stroke="var(--border)" />
                    <XAxis
                      dataKey="time"
                      tickLine={false}
                      axisLine={false}
                      tick={AXIS_TICK}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      width="auto"
                      tick={AXIS_TICK}
                    />
                    <ChartTooltip
                      content={({ active, payload, label }) => (
                        <ChartTooltipContent
                          active={active}
                          payload={payload}
                          label={label}
                          format={(value, key) =>
                            key === "cpu" ? `${value}%` : `${value}ms`
                          }
                        />
                      )}
                    />
                    <Line
                      dataKey="cpu"
                      name="CPU"
                      stroke="var(--series-1)"
                      strokeWidth={1.75}
                      dot={false}
                      isAnimationActive={false}
                    />
                    <Line
                      dataKey="p95"
                      name="P95 latency"
                      stroke="var(--series-2)"
                      strokeWidth={1.75}
                      dot={false}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Request breakdown</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-row items-center gap-3">
              <DonutChart
                values={DONUT_SEGMENTS}
                format={(value) => `${Math.round(value * 1000)}ms`}
              />
              <dl className="grid min-w-0 flex-1 gap-1.5 text-xs">
                {DONUT_SEGMENTS.map((segment) => (
                  <div
                    key={segment.name}
                    className="flex items-center gap-2 tabular-nums"
                  >
                    <span
                      aria-hidden
                      className="size-2 shrink-0 rounded-[2px]"
                      style={{ backgroundColor: segment.color }}
                    />
                    <dt className="mr-auto truncate text-muted-foreground">
                      {segment.name}
                    </dt>
                    <dd>{Math.round(segment.value * 1000)}ms</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </Part>
  )
}
