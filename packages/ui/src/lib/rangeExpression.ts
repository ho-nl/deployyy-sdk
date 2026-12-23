import { TZDate } from "@date-fns/tz"
import {
  addDays,
  addMilliseconds,
  addMonths,
  endOfDay,
  endOfMonth,
  endOfQuarter,
  endOfWeek,
  endOfYear,
  startOfDay,
  startOfMonth,
  startOfQuarter,
  startOfWeek,
  startOfYear,
} from "date-fns"
import { hasKey } from "./narrow.ts"
import {
  RANGE_DAY,
  periodSeconds,
  rangeInstant,
  rangeLimits,
  rangeTimeZone,
  rangeUtcTime,
  type RangeBounds,
  type RangeOptions,
  type RangeSearch,
} from "./range.ts"

const expression =
  /^now(?:([+-])(\d{1,5})([mhdwMQy]))?(?:\/([dwMQy]))?(?:([+-])(\d{1,5})([mhdwMQy]))?$/u
const minute = 60_000
const hour = 60 * minute
const week = { weekStartsOn: 1 } as const
const boundaries = {
  d: [startOfDay, endOfDay],
  w: [
    (date: Date) => startOfWeek(date, week),
    (date: Date) => endOfWeek(date, week),
  ],
  M: [startOfMonth, endOfMonth],
  Q: [startOfQuarter, endOfQuarter],
  y: [startOfYear, endOfYear],
} as const
const elapsed = { m: minute, h: hour, d: RANGE_DAY, w: 7 * RANGE_DAY } as const
const months = { M: 1, Q: 3, y: 12 } as const
const calendarPresets = {
  yesterday: ["now-1d/d", "now-1d/d"],
  "day-before-yesterday": ["now-2d/d", "now-2d/d"],
  "day-last-week": ["now-7d/d", "now-7d/d"],
  "previous-week": ["now-1w/w", "now-1w/w"],
  "previous-month": ["now-1M/M", "now-1M/M"],
  "previous-quarter": ["now-1Q/Q", "now-1Q/Q"],
  "previous-year": ["now-1y/y", "now-1y/y"],
  today: ["now/d", "now/d"],
  "today-so-far": ["now/d", "now"],
  "this-week": ["now/w", "now/w"],
  "this-week-so-far": ["now/w", "now"],
  "this-month": ["now/M", "now/M"],
  "this-month-so-far": ["now/M", "now"],
  "this-quarter": ["now/Q", "now/Q"],
  "this-quarter-so-far": ["now/Q", "now"],
  "this-year": ["now/y", "now/y"],
  "this-year-so-far": ["now/y", "now"],
  "6months": ["now-6M", "now"],
  "1year": ["now-1y", "now"],
  "2years": ["now-2y", "now"],
  "5years": ["now-5y", "now"],
} as const

export function isRangeExpression(value: string) {
  return expression.test(value)
}

export function rangeExpressionPreset(
  period: string,
  options: Pick<RangeOptions, "mode" | "presetSeconds" | "presetExpressions">
): RangeBounds | undefined {
  const preset = options.presetExpressions?.[period]
  if (preset) return preset
  const seconds = options.presetSeconds?.[period] ?? periodSeconds(period)
  if (seconds !== undefined) {
    if (options.mode === "date") {
      const days = (seconds * 1000) / RANGE_DAY
      if (!Number.isInteger(days) || days < 2) return
      return { from: `now-${days - 1}d/d`, to: "now/d" }
    }
    const [unit, scale] = Object.entries(elapsed)
      .reverse()
      .find(([, scale]) => (seconds * 1000) % scale === 0) ?? ["m", minute]
    return { from: `now-${(seconds * 1000) / scale}${unit}`, to: "now" }
  }
  if (hasKey(calendarPresets, period)) {
    if (options.mode === "date" && period === "today-so-far") return
    const [from, to] = calendarPresets[period]
    if (options.mode === "date" && to === "now")
      return { from: from.includes("/") ? from : `${from}+1d`, to: "now/d" }
    return { from, to }
  }
}

function shiftDate(
  date: Date,
  sign: string,
  count: string,
  unit: string,
  calendarDays: boolean
) {
  const offset = Number(count) * (sign === "+" ? 1 : -1)
  if (hasKey(months, unit)) return addMonths(date, offset * months[unit])
  if (calendarDays && (unit === "d" || unit === "w"))
    return addDays(date, offset * (unit === "w" ? 7 : 1))
  if (hasKey(elapsed, unit))
    return addMilliseconds(date, offset * elapsed[unit])
  return date
}

export function parseRangeField(
  input: string,
  now: number,
  endpoint: keyof RangeBounds,
  mode: RangeOptions["mode"],
  original = "",
  timeZone?: string
) {
  const text = input.trim().replace(/^now/iu, "now")
  const match = expression.exec(text)
  if (!match) {
    const value =
      mode === "time"
        ? rangeUtcTime(text.replace(" ", "T"), original, timeZone)
        : text
    const stamp = rangeInstant(value, mode)
    return { value: Number.isFinite(stamp) ? value : "", stamp }
  }

  const [
    ,
    sign = "",
    count = "0",
    unit = "",
    round = "",
    finalSign = "",
    finalCount = "0",
    finalUnit = "",
  ] = match
  const dateOnly = mode === "date"
  if (
    dateOnly &&
    [unit, finalUnit].some((each) => each === "m" || each === "h")
  )
    return { value: "", stamp: NaN }
  const base = timeZone ? new TZDate(now, timeZone) : new Date(now)
  let date = shiftDate(base, sign, count, unit, dateOnly || !!round)
  if (hasKey(boundaries, round))
    date = boundaries[round][endpoint === "from" ? 0 : 1](date)
  date = shiftDate(date, finalSign, finalCount, finalUnit, dateOnly)
  const stamp =
    mode === "date"
      ? Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
      : +date
  return { value: text, stamp }
}

export function resolveRange(
  range: RangeSearch,
  now: number,
  options: RangeOptions
) {
  const { mode } = options
  const timeZone = rangeTimeZone(range.timezone) ?? "UTC"
  const from = range.from ?? ""
  const to = range.to ?? ""
  const resolve = (value: string, endpoint: keyof RangeBounds) =>
    isRangeExpression(value)
      ? parseRangeField(value, now, endpoint, mode, "", timeZone).stamp
      : rangeInstant(value, mode)
  const start = resolve(from, "from")
  const end = resolve(to, "to")
  const { earliest, latest, maxSpan } = rangeLimits(options, now, timeZone)
  const span = end - start + (mode === "date" ? RANGE_DAY : 0)
  if (
    !(span > 0) ||
    (earliest && start < rangeInstant(earliest, mode)) ||
    (latest && end > (mode === "time" ? now : rangeInstant(latest, mode))) ||
    (maxSpan !== undefined && span > maxSpan)
  )
    return null

  return {
    from,
    to,
    start,
    end,
    openEnd: mode === "time" && to === "now",
    relative: isRangeExpression(from) || isRangeExpression(to),
  }
}

export function resolveRangePreset(
  period: string,
  now: number,
  options: RangeOptions,
  timezone?: string
) {
  const bounds = rangeExpressionPreset(period, options)
  return bounds ? resolveRange({ ...bounds, timezone }, now, options) : null
}

/** The window of a range: its endpoints, else its preset. Null without a valid range. */
export function rangeWindow(
  value: RangeSearch,
  now: number,
  options: RangeOptions
) {
  return (
    resolveRange(value, now, options) ??
    resolveRangePreset(value.period ?? "", now, options, value.timezone)
  )
}
