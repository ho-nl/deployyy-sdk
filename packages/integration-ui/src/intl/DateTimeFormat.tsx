"use client"

import { useSyncExternalStore } from "react"

import { useLocale, useT } from "@deployyy/ui/I18n"


import { dateText, dateTimeFormat, toDate, type DateValue } from "./intl.ts"

const noSubscription = () => () => {}

/** False on the server and during hydration, true after it: the moment to switch to the browser's time zone. */
export function useHydrated() {
  return useSyncExternalStore(
    noSubscription,
    () => true,
    () => false
  )
}

const SECOND = 1000
const MINUTE = 60_000
/** Calls `onChange` at the start of each `step` of the clock. */
function subscribeEach(step: number) {
  return (onChange: () => void) => {
    let timer: ReturnType<typeof setTimeout>
    const wait = () => {
      timer = setTimeout(
        () => {
          onChange()
          wait()
        },
        step - (Date.now() % step)
      )
    }
    wait()
    return () => clearTimeout(timer)
  }
}

const CLOCKS = {
  [SECOND]: {
    subscribe: subscribeEach(SECOND),
    now: () => Math.floor(Date.now() / SECOND) * SECOND,
  },
  [MINUTE]: {
    subscribe: subscribeEach(MINUTE),
    now: () => Math.floor(Date.now() / MINUTE) * MINUTE,
  },
}

/** The current time to the `step`, updated each `step`; null on the server and during hydration. */
function useNow(step: typeof SECOND | typeof MINUTE = MINUTE): number | null {
  const clock = CLOCKS[step]
  return useSyncExternalStore(clock.subscribe, clock.now, () => null)
}

export type DateTimeFormatProps = Intl.DateTimeFormatOptions & {
  date: DateValue
  locale?: Intl.LocalesArgument
  className?: string
}

const FIELDS = [
  "weekday",
  "era",
  "year",
  "month",
  "day",
  "hour",
  "minute",
  "second",
  "fractionalSecondDigits",
  "timeZoneName",
] as const

/** The server and hydration render in UTC, the browser's time zone after that; the parts carry `data-part`. */
export function DateTimeFormat({ date, locale, className, ...options }: DateTimeFormatProps) {
  const pageLocale = useLocale()
  const hydrated = useHydrated()
  const value = toDate(date)
  if (!value) return null
  const styled =
    options.dateStyle || options.timeStyle || FIELDS.some((field) => options[field] !== undefined)
  const formatter = dateTimeFormat(
    {
      ...(styled ? {} : { dateStyle: "medium", timeStyle: "short" }),
      ...options,
      timeZone: options.timeZone ?? (hydrated ? undefined : "UTC"),
    },
    locale ?? pageLocale
  )
  return (
    <time dateTime={value.toISOString()} className={className}>
      {formatter.formatToParts(value).map((part, index) => (
        <span key={index} data-part={part.type}>
          {part.value}
        </span>
      ))}
    </time>
  )
}

/** A moment as "01-12-2026 11:46". The server and hydration render it in UTC. */
export function TimestampFormat({ date, className }: { date: DateValue; className?: string }) {
  const hydrated = useHydrated()
  const value = toDate(date)
  if (!value) return null
  const parts = Object.fromEntries(
    dateTimeFormat({
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: hydrated ? undefined : "UTC",
    })
      .formatToParts(value)
      .map((part) => [part.type, part.value])
  )
  return (
    <time dateTime={value.toISOString()} className={className}>
      {`${parts.day}-${parts.month}-${parts.year} ${parts.hour}:${parts.minute}`}
    </time>
  )
}

/** "12s ago" or "3d ago" within 7 days of now, else "14 Aug 2026", with the exact time as `title`. The server and hydration render the date in UTC. */
export function DateFormat({
  date,
  timeZone,
  className,
}: {
  date: DateValue
  /** A calendar date without a time, such as a Lago issuing date, sets `"UTC"`. */
  timeZone?: string
  className?: string
}) {
  const t = useT()
  const locale = useLocale()
  const value = toDate(date)
  const minute = useNow()
  // A date within 2 minutes shows seconds, so it reads the clock each second.
  const recent =
    value !== undefined && minute !== null && Math.abs(value.getTime() - minute) < 2 * MINUTE
  const now = useNow(recent ? SECOND : MINUTE)
  if (!value) return null
  const zone = timeZone ?? (now === null ? "UTC" : undefined)
  return (
    <time
      dateTime={value.toISOString()}
      title={dateTimeFormat(
        { dateStyle: "medium", timeStyle: "medium", timeZone: zone },
        locale
      ).format(value)}
      className={className}
    >
      {dateText(value, now, zone, { t, locale })}
    </time>
  )
}

/** A moment of today or tomorrow: "in 25 minutes" or "in 1 hour" within 2 hours of now, else "at 05:00". The server and hydration render the time in UTC. */
export function MomentFormat({ date, className }: { date: DateValue; className?: string }) {
  const t = useT()
  const locale = useLocale()
  const now = useNow()
  const value = toDate(date)
  if (!value) return null
  const minutes = now === null ? null : Math.round((value.getTime() - now) / MINUTE)
  const time = dateTimeFormat(
    {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: now === null ? "UTC" : undefined,
    },
    locale
  ).format(value)
  return (
    <time dateTime={value.toISOString()} className={className}>
      {minutes !== null && minutes > 0 && minutes < 60
        ? t(minutes === 1 ? "in {minutes} minute" : "in {minutes} minutes", { minutes })
        : minutes !== null && minutes >= 60 && minutes < 120
          ? t("in 1 hour")
          : t("at {time}", { time })}
    </time>
  )
}
