import type { Message } from "@deployyy/ui/I18n"
import { translator, type Translate } from "@deployyy/ui/lib/translate"

/** One locale on every machine, so the server and the browser format alike. */
export const LOCALE = "en-GB"

export type DateValue = Date | string | number | null | undefined

function cached<F>(cache: Map<string, F>, options: object, create: () => F): F {
  const key = JSON.stringify(options)
  const hit = cache.get(key)
  if (hit) return hit
  const value = create()
  cache.set(key, value)
  return value
}

const numberFormats = new Map<string, Intl.NumberFormat>()
const dateTimeFormats = new Map<string, Intl.DateTimeFormat>()
const listFormats = new Map<string, Intl.ListFormat>()
const displayNamesFormats = new Map<string, Intl.DisplayNames>()

export const numberFormat = (
  options: Intl.NumberFormatOptions,
  locale: Intl.LocalesArgument = LOCALE
) => cached(numberFormats, { locale, options }, () => new Intl.NumberFormat(locale, options))

export const dateTimeFormat = (
  options: Intl.DateTimeFormatOptions,
  locale: Intl.LocalesArgument = LOCALE
) => cached(dateTimeFormats, { locale, options }, () => new Intl.DateTimeFormat(locale, options))

export const listFormat = (
  options: Intl.ListFormatOptions,
  locale: Intl.LocalesArgument = LOCALE
) => cached(listFormats, { locale, options }, () => new Intl.ListFormat(locale, options))

export const displayNames = (
  options: Intl.DisplayNamesOptions,
  locale: Intl.LocalesArgument = LOCALE
) => cached(displayNamesFormats, { locale, options }, () => new Intl.DisplayNames(locale, options))

export function toDate(value: DateValue): Date | undefined {
  if (value === null || value === undefined || value === "") return undefined
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

const UNITS = [
  { seconds: 60 * 60 * 24 * 365, unit: "year" },
  { seconds: 60 * 60 * 24 * 30, unit: "month" },
  { seconds: 60 * 60 * 24 * 7, unit: "week" },
  { seconds: 60 * 60 * 24, unit: "day" },
  { seconds: 60 * 60, unit: "hour" },
  { seconds: 60, unit: "minute" },
  { seconds: 1, unit: "second" },
] as const

/** The largest unit that fits `seconds`, with the value in that unit and the seconds that remain. */
export function relativeTimeFormatUnitAuto(seconds: number): {
  value: number
  unit: Intl.RelativeTimeFormatUnit
  remainder: number
} {
  const { seconds: size, unit } =
    UNITS.find((entry) => Math.abs(seconds) >= entry.seconds) ?? UNITS[6]
  return {
    value: Math.trunc(seconds / size),
    unit,
    remainder: seconds % size,
  }
}

const WEEK = 7 * 86_400_000

/** Relative within 7 days of `now` in short units, such as "12s ago", "3h ago" or "in 2d"; else, and without `now`, "14 Aug 2026". */
export function dateText(
  date: Date,
  now: number | null,
  timeZone?: string,
  { t, locale }: { t: Translate<Message>; locale: string } = {
    t: translator({}),
    locale: LOCALE,
  }
): string {
  const delta = now === null ? Infinity : date.getTime() - now
  if (Math.abs(delta) >= WEEK) return dateTimeFormat({ dateStyle: "medium", timeZone }, locale).format(date)
  const { value, unit } = relativeTimeFormatUnitAuto(Math.trunc(delta / 1000))
  if (value === 0) return t("now")
  const amount = numberFormat({ style: "unit", unit, unitDisplay: "narrow" }, locale).format(
    Math.abs(value)
  )
  return t(value < 0 ? "{amount} ago" : "in {amount}", { amount })
}
