import { TZDate, tzOffset } from "@date-fns/tz"
import { hasKey } from "./narrow.ts"

export type RangeBounds = { from: string; to: string }
export type RangeValue = RangeBounds & { period: string; timezone: string }
export type RangeSearch = Partial<RangeValue>

export function rangeSearch(params: Pick<URLSearchParams, "get">): RangeValue {
  return {
    period: params.get("period") ?? "",
    from: params.get("from") ?? "",
    to: params.get("to") ?? "",
    timezone: params.get("timezone") ?? "",
  }
}

/** The range of one URL value: a preset such as `7d`, a calendar preset with its time zone such as `today,Europe/Amsterdam`, or `<from>,<to>,<timezone>`. */
export function rangeOfText(text: string): RangeValue {
  const parts = text.split(",")
  const [first = "", second = "", third = ""] = parts
  return parts.length < 3
    ? { period: first, from: "", to: "", timezone: second }
    : { period: "", from: first, to: second, timezone: third }
}

/** The URL value of a range: its preset, with the time zone of a calendar preset, else its endpoints and time zone. */
export function rangeText({ period, from, to, timezone }: RangeValue): string {
  if (period)
    return timezone && (hasKey(previous, period) || hasKey(current, period))
      ? `${period},${timezone}`
      : period
  return from || to ? [from, to, timezone].join(",") : ""
}

export const RANGE_DAY = 86_400_000

const rolling = {
  "5m": ["Last 5 minutes", 5 * 60],
  "15m": ["Last 15 minutes", 15 * 60],
  "30m": ["Last 30 minutes", 30 * 60],
  "1h": ["Last 1 hour", 3600],
  "3h": ["Last 3 hours", 3 * 3600],
  "6h": ["Last 6 hours", 6 * 3600],
  "12h": ["Last 12 hours", 12 * 3600],
  "24h": ["Last 24 hours", 86400],
  "2d": ["Last 2 days", 2 * 86400],
  "3d": ["Last 3 days", 3 * 86400],
  "7d": ["Last 7 days", 7 * 86400],
  "30d": ["Last 30 days", 30 * 86400],
  "90d": ["Last 90 days", 90 * 86400],
} as const

const months = {
  "6months": ["Last 6 months", 6],
  "1year": ["Last 1 year", 12],
  "2years": ["Last 2 years", 24],
  "5years": ["Last 5 years", 60],
} as const

const previous = {
  yesterday: "Yesterday",
  "day-before-yesterday": "Day before yesterday",
  "day-last-week": "This day last week",
  "previous-week": "Previous week",
  "previous-month": "Previous month",
  "previous-quarter": "Previous quarter",
  "previous-year": "Previous year",
}

const current = {
  today: "Today",
  "today-so-far": "Today so far",
  "this-week": "This week",
  "this-week-so-far": "This week so far",
  "this-month": "This month",
  "this-month-so-far": "This month so far",
  "this-quarter": "This quarter",
  "this-quarter-so-far": "This quarter so far",
  "this-year": "This year",
  "this-year-so-far": "This year so far",
}

const last = Object.fromEntries(
  [...Object.entries(rolling), ...Object.entries(months)].map(
    ([key, [label]]) => [key, label]
  )
)

export const TIME_PERIODS: Readonly<Record<string, string>> = {
  ...last,
  ...previous,
  ...current,
}
export const RANGE_PRESETS = [
  Object.fromEntries(Object.entries(last).filter(([key]) => key !== "3d")),
  previous,
  current,
]

/** The presets of a range filter, as the options of its column. */
export const RANGE_OPTIONS = RANGE_PRESETS.flatMap((group) =>
  Object.entries(group).map(([value, label]) => ({ value, label }))
)

/** The range filter of a time column that the API reads once for the whole list. The URL holds the endpoints, the preset and the time zone. */
export const TIME_RANGE_FILTER = {
  filter: "dateRange",
  param: { from: "from", to: "to", period: "period", timezone: "timezone" },
  eachAlternative: true,
  filterOptions: RANGE_OPTIONS,
} as const

/** The params of `TIME_RANGE_FILTER`: the range applies to each alternative of a list. */
export const RANGE_PARAM_KINDS = Object.fromEntries(
  Object.values(TIME_RANGE_FILTER.param).map((param) => [
    param,
    "each" as const,
  ])
)

export type TimePeriod = keyof typeof rolling

export function periodSeconds(period: string) {
  return hasKey(rolling, period) ? rolling[period][1] : undefined
}

export type RangeOptions = {
  mode: "date" | "time"
  earliest?: string
  maxSpan?: number
  lookback?: number
  allowFuture?: boolean
  presetSeconds?: Readonly<Record<string, number>>
  presetExpressions?: Readonly<Record<string, RangeBounds>>
}

export function rangeTimeZone(value?: string) {
  if (!value) return
  try {
    return new Intl.DateTimeFormat("en", { timeZone: value }).resolvedOptions()
      .timeZone
  } catch {
    return undefined
  }
}

export function rangeLimits(
  options: RangeOptions,
  now: number,
  timeZone?: string
) {
  if (options.mode === "date") now = localClock(now, timeZone)
  const size = options.mode === "date" ? 10 : 16
  return {
    earliest: options.lookback
      ? new Date(now - options.lookback).toISOString().slice(0, size)
      : options.earliest,
    latest: options.allowFuture
      ? undefined
      : new Date(now).toISOString().slice(0, size),
    maxSpan: options.maxSpan,
  }
}

const localClock = (stamp: number, timeZone?: string) => {
  const date = new Date(stamp)
  return (
    stamp +
    (timeZone ? tzOffset(timeZone, date) : -date.getTimezoneOffset()) * 60_000
  )
}

export function rangeInputTime(value: string, timeZone?: string) {
  const stamp = rangeInstant(value, "time")
  return Number.isFinite(stamp)
    ? new Date(localClock(stamp, timeZone)).toISOString().slice(0, 16)
    : value
}

export function rangeUtcTime(value: string, original = "", timeZone?: string) {
  if (original && rangeInputTime(original, timeZone) === value) return original
  const clock = rangeInstant(value, "time")
  if (!Number.isFinite(clock)) return ""
  const date = new Date(clock)
  const stamp = timeZone
    ? +new TZDate(
        date.getUTCFullYear(),
        date.getUTCMonth(),
        date.getUTCDate(),
        date.getUTCHours(),
        date.getUTCMinutes(),
        timeZone
      )
    : Date.parse(date.toISOString().slice(0, -1))
  return localClock(stamp, timeZone) === clock
    ? new Date(stamp).toISOString().slice(0, 16)
    : ""
}

export function rangeInstant(value: string, mode: "date" | "time") {
  const size = mode === "date" ? 10 : 16
  if (value.length !== size) return NaN
  const stamp = Date.parse(`${value}${mode === "date" ? "T00:00:00Z" : "Z"}`)
  return Number.isFinite(stamp) &&
    new Date(stamp).toISOString().slice(0, size) === value
    ? stamp
    : NaN
}
