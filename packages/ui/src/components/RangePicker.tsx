"use client"

import { TZDate } from "@daypicker/react"
import { dateTimeFormat } from "../lib/intl"
import type { Translate } from "../lib/translate"
import {
  addMonths,
  format as formatDay,
  startOfMonth,
  subMonths,
} from "date-fns"
import {
  ArrowRightIcon,
  CalendarIcon,
  ChevronDownIcon,
  ClockIcon,
  SearchIcon,
} from "lucide-react"
import { useMemo, useState } from "react"
import { DESKTOP, useMediaQuery } from "../hooks/useMediaQuery"
import { Button } from "./Button"
import { PickerTimeField, PickerTimeZone } from "./DateTimeFields"
import { useLocale, useT, type Message } from "./I18n"
import { Input } from "./Input"
import { PickerCalendar } from "./PickerCalendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./Popover"
import { ScrollArea } from "./ScrollArea"
import { Spinner } from "./Spinner"
import { RangeDraftField } from "./RangeDraftField"
import { hasKey } from "../lib/narrow"
import {
  RANGE_DAY,
  TIME_PERIODS,
  rangeInputTime,
  rangeInstant,
  rangeLimits,
  rangeTimeZone,
  type RangeBounds,
  type RangeOptions,
  type RangeValue,
} from "../lib/range"
import {
  isRangeExpression,
  parseRangeField,
  rangeExpressionPreset,
  resolveRange,
} from "../lib/rangeExpression"
import { useTimeZone } from "../lib/useTimeZone"
import { cn } from "../lib/utils"

export type { RangeValue } from "../lib/range"



export function rangeLabel(
  { from, to }: RangeBounds,
  mode: RangeOptions["mode"],
  { t, locale }: { t: Translate<Message>; locale: string },
  timeZone = "UTC"
) {
  const format =
    mode === "date"
      ? dateTimeFormat({ dateStyle: "medium", timeZone: "UTC" }, locale)
      : dateTimeFormat({ dateStyle: "medium", timeStyle: "short", timeZone }, locale)
  const start = rangeInstant(from, mode)
  const end = rangeInstant(to, mode)
  const hasStart = Number.isFinite(start)
  const hasEnd = Number.isFinite(end)
  const suffix = mode === "time" && timeZone === "UTC" ? " UTC" : ""
  if (isRangeExpression(from) || isRangeExpression(to)) {
    const left = hasStart ? `${format.format(start)}${suffix}` : from
    const right = hasEnd ? `${format.format(end)}${suffix}` : to
    return `${left} → ${right}`
  }
  if (hasStart && hasEnd && end >= start)
    return `${format.formatRange(start, end).replace(/\s+/gu, " ")}${suffix}`
  if (hasStart !== hasEnd)
    return t(hasStart ? "From {date}" : "To {date}", {
      date: `${format.format(hasStart ? start : end)}${suffix}`,
    })
  return ""
}

type RangePickerProps = {
  value: RangeValue
  periods?: readonly Record<string, string>[]
  custom: RangeOptions
  pending?: boolean
  onApply: (value: RangeValue) => void
}

export function RangePicker({
  value,
  periods = [],
  custom,
  pending = false,
  onApply,
}: RangePickerProps) {
  const t = useT()
  const locale = useLocale()
  const [openedAt, setOpenedAt] = useState<number | null>(null)
  const mode = custom.mode
  const browserZone = useTimeZone()
  const timeZone = rangeTimeZone(value.timezone) ?? browserZone
  const title = mode === "time" ? t("Time range") : t("Date range")
  const Icon = mode === "time" ? ClockIcon : CalendarIcon
  const period =
    periods.find((group) => Object.hasOwn(group, value.period))?.[
      value.period
    ] ?? (hasKey(TIME_PERIODS, value.period) ? TIME_PERIODS[value.period] : null)
  const label = period
    ? t.message(period)
    : rangeLabel(value, mode, { t, locale }, timeZone) || title
  return (
    <Popover
      open={openedAt !== null}
      onOpenChange={(open) => setOpenedAt(open ? Date.now() : null)}
    >
      <PopoverTrigger
        render={
          <Button
            variant="secondary"
            className="max-w-full min-w-0 gap-1.5"
            aria-label={`${title}, ${label}`}
            aria-busy={pending || undefined}
          />
        }
      >
        {pending ? <Spinner /> : <Icon aria-hidden />}
        <span className="truncate">{label}</span>
        <ChevronDownIcon
          className="size-3! group-aria-expanded/button:rotate-180"
          aria-hidden
        />
      </PopoverTrigger>
      <PopoverContent
        aria-label={title}
        align="start"
        initialFocus={(interaction) => interaction === "keyboard"}
        collisionPadding={8}
        className="max-h-[min(36rem,var(--available-height))] w-max max-w-[calc(100vw-1rem)] gap-0 overflow-auto p-0 data-open:zoom-in-100"
      >
        {openedAt !== null ? (
          <RangePickerPanel
            value={value}
            periods={periods}
            custom={custom}
            now={openedAt}
            onCancel={() => setOpenedAt(null)}
            onApply={(range) => {
              setOpenedAt(null)
              onApply(range)
            }}
          />
        ) : null}
      </PopoverContent>
    </Popover>
  )
}

export function RangePickerPanel({
  value,
  periods = [],
  custom,
  now,
  onApply,
  onCancel,
}: Omit<RangePickerProps, "pending"> & { now: number; onCancel: () => void }) {
  const t = useT()
  const desktop = useMediaQuery(DESKTOP)
  const mode = custom.mode
  const hasTime = mode === "time"
  const options = custom
  const browserZone = useTimeZone()
  const timeZone = rangeTimeZone(value.timezone) ?? browserZone
  const limits = rangeLimits(options, now, timeZone)
  const wall = (endpoint: string) =>
    hasTime ? rangeInputTime(endpoint, timeZone) : endpoint
  const timestamp = (stamp: number) =>
    Number.isFinite(stamp)
      ? new Date(stamp).toISOString().slice(0, hasTime ? 16 : 10)
      : ""
  const [initialDraft] = useState(() => {
    const bounds =
      value.from || value.to
        ? value
        : (rangeExpressionPreset(value.period, options) ?? value)
    return {
      period: value.period,
      from: wall(bounds.from).replace("T", " "),
      to: wall(bounds.to).replace("T", " "),
    }
  })
  const [draft, setDraft] = useState(initialDraft)
  const changed =
    draft.from.trim() !== initialDraft.from.trim() ||
    draft.to.trim() !== initialDraft.to.trim() ||
    (!draft.from && !draft.to && draft.period !== initialDraft.period)
  const [calendarTarget, setCalendarTarget] =
    useState<keyof RangeBounds>("from")
  const [timePickerOpen, setTimePickerOpen] = useState(false)
  const [invalid, setInvalid] = useState(false)
  const [search, setSearch] = useState("")
  const query = search.trim().toLowerCase()
  const optionsFor = useMemo(() => {
    const seenLabels = new Set<string>()
    return periods.map((group) =>
      Object.entries(group).flatMap(([period, name]) => {
        const label = t.message(name)
        if (seenLabels.has(label)) return []
        const bounds = rangeExpressionPreset(period, options)
        const window =
          bounds &&
          resolveRange({ ...bounds, timezone: timeZone }, now, options)
        if (bounds ? !window : hasKey(TIME_PERIODS, period)) return []
        seenLabels.add(label)
        return [{ period, label, bounds, window }]
      })
    )
  }, [now, options, periods, t, timeZone])
  const canSearch = optionsFor.flat().length >= 8
  const matches = optionsFor
    .map((group) =>
      group.filter(({ label }) => label.toLowerCase().includes(query))
    )
    .filter((group) => group.length)

  const selectedPreset = changed ? draft.period : initialDraft.period
  const fields = {
    from: parseRangeField(draft.from, now, "from", mode, value.from, timeZone),
    to: parseRangeField(draft.to, now, "to", mode, value.to, timeZone),
  }
  const exact = {
    from: timestamp(fields.from.stamp),
    to: timestamp(fields.to.stamp),
  }
  const range = {
    period: draft.period,
    from: fields.from.value,
    to: fields.to.value,
    timezone:
      isRangeExpression(fields.from.value) || isRangeExpression(fields.to.value)
        ? timeZone
        : "",
  }
  const valid = resolveRange({ ...range, timezone: timeZone }, now, options)
  const named = draft.period && !draft.from && !draft.to
  const earliest = limits.earliest && wall(limits.earliest)
  const latest = limits.latest && wall(limits.latest)
  const start = rangeInstant(wall(exact.from).slice(0, 10), "date")
  const end = rangeInstant(wall(exact.to).slice(0, 10), "date")
  const from = Number.isFinite(start) ? new TZDate(start, "UTC") : undefined
  const to = Number.isFinite(end) ? new TZDate(end, "UTC") : undefined
  const today = new TZDate(
    rangeInstant(
      rangeInputTime(new Date(now).toISOString().slice(0, 16), timeZone).slice(
        0,
        10
      ),
      "date"
    ),
    "UTC"
  )
  const numberOfMonths = desktop ? 2 : 1
  const [lastMonth, setLastMonth] = useState(() =>
    startOfMonth(to ?? from ?? today)
  )
  const inputError = invalid && !valid
  const selectedTime = timePickerOpen ? wall(exact[calendarTarget]) : ""
  const toggleCalendar = (endpoint: keyof RangeBounds) => {
    if (hasTime)
      setTimePickerOpen(!timePickerOpen || calendarTarget !== endpoint)
    setCalendarTarget(endpoint)
  }

  const editTime = (endpoint: keyof RangeBounds, picked: string | Date) => {
    let input: string
    if (typeof picked === "string") input = picked
    else {
      const day = formatDay(picked, "yyyy-MM-dd")
      const time =
        wall(exact[endpoint]).slice(11) ||
        (endpoint === "from" ? "00:00" : "23:59")
      const selected = hasTime ? `${day}T${time}` : day
      const dateTime = latest && selected > latest ? latest : selected
      input = dateTime.replace("T", " ")
    }
    setDraft((current) => ({ ...current, period: "", [endpoint]: input }))
    const field = parseRangeField(
      input,
      now,
      endpoint,
      mode,
      value[endpoint],
      timeZone
    )
    const at = timestamp(field.stamp)
    if (
      !at ||
      (limits.earliest && at < limits.earliest) ||
      (limits.latest && at > limits.latest)
    )
      return
    const day = rangeInstant(wall(at).slice(0, 10), "date")
    if (Number.isFinite(day)) setLastMonth(startOfMonth(new TZDate(day, "UTC")))
  }

  return (
    <div className="flex max-w-full flex-col max-sm:w-[min(23rem,calc(100dvw-1rem))] sm:flex-row">
      {optionsFor.some((group) => group.length) ? (
        <div className="max-w-full min-w-44 shrink-0 border-b border-border bg-muted/50 sm:flex sm:w-44 sm:flex-col sm:border-r sm:border-b-0">
          {canSearch ? (
            <label className="relative block border-b border-border p-2">
              <SearchIcon
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                aria-label={t("Search ranges")}
                placeholder={t("Search ranges")}
                type="search"
                className="pl-8"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>
          ) : null}
          <ScrollArea
            horizontal
            className="max-h-72 min-w-0 sm:max-h-none sm:min-h-0 sm:grow sm:basis-0"
          >
            <div className="max-sm:flex max-sm:w-max max-sm:min-w-full">
              {matches.map((group, index) => (
                <div
                  key={index}
                  className="grid gap-0.5 border-border p-2 max-sm:flex sm:not-first:border-t"
                >
                  {group.map(({ period, label, bounds, window }) => (
                    <Button
                      key={period}
                      variant="ghost"
                      aria-pressed={selectedPreset === period}
                      className="justify-start rounded-option px-2.5 font-normal aria-pressed:bg-secondary aria-pressed:font-medium"
                      onClick={() => {
                        if (!bounds && period === initialDraft.period) {
                          setDraft(initialDraft)
                          return
                        }
                        setDraft({
                          period,
                          ...(bounds ?? { from: "", to: "" }),
                        })
                        if (window) {
                          const day = wall(timestamp(window.end)).slice(0, 10)
                          setLastMonth(
                            startOfMonth(
                              new TZDate(rangeInstant(day, "date"), "UTC")
                            )
                          )
                        }
                      }}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
              ))}
              {!matches.length ? (
                <p
                  className="px-3 py-2 text-sm text-muted-foreground"
                  role="status"
                >
                  {t("No matching ranges")}
                </p>
              ) : null}
            </div>
          </ScrollArea>
        </div>
      ) : null}
      <form
        noValidate
        className="min-w-0"
        onSubmit={(event) => {
          event.preventDefault()
          if (!changed) return
          if (valid || named) onApply(range)
          else {
            setInvalid(true)
            const target =
              fields.from.value && !fields.to.value
                ? hasTime
                  ? `[aria-label="${t("End time")}"]`
                  : `[aria-label="${t("End date")}"]`
                : "input"
            event.currentTarget.querySelector<HTMLElement>(target)?.focus()
          }
        }}
      >
        <div
          className={cn(
            "grid grid-cols-[minmax(0,1fr)_1rem_minmax(0,1fr)] items-center gap-2 px-3 pt-2 sm:px-4",
            hasTime &&
              "max-sm:grid-cols-1 max-sm:gap-1 sm:grid-cols-[minmax(0,1fr)_1rem_minmax(0,1.22fr)]"
          )}
        >
          <RangeDraftField
            label={hasTime ? t("Start time") : t("Start date")}
            hasTime={hasTime}
            value={draft.from}
            invalid={inputError}
            calendarTarget={calendarTarget === "from"}
            calendarOpen={
              hasTime ? timePickerOpen && calendarTarget === "from" : undefined
            }
            calendarLabel={
              hasTime ? t("Choose start date and time") : t("Choose start date")
            }
            onCalendar={() => toggleCalendar("from")}
            onFocus={() => setCalendarTarget("from")}
            onChange={(value) => editTime("from", value)}
          />
          <ArrowRightIcon
            className={cn(
              "size-4 justify-self-center text-muted-foreground",
              hasTime && "max-sm:rotate-90"
            )}
            aria-hidden
          />
          <RangeDraftField
            label={hasTime ? t("End time") : t("End date")}
            hasTime={hasTime}
            value={draft.to}
            invalid={inputError}
            calendarTarget={calendarTarget === "to"}
            calendarOpen={
              hasTime ? timePickerOpen && calendarTarget === "to" : undefined
            }
            calendarLabel={
              hasTime ? t("Choose end date and time") : t("Choose end date")
            }
            onCalendar={() => toggleCalendar("to")}
            onFocus={() => setCalendarTarget("to")}
            onChange={(value) => editTime("to", value)}
            onNow={
              draft.to === (hasTime ? "now" : "now/d")
                ? undefined
                : () => editTime("to", hasTime ? "now" : "now/d")
            }
          />
        </div>
        {timePickerOpen ? (
          <div
            className={cn(
              "flex px-3 pt-2 sm:px-4",
              calendarTarget === "to" && "justify-end"
            )}
          >
            <PickerTimeField
              aria-label={
                calendarTarget === "from"
                  ? t("Choose start time")
                  : t("Choose end time")
              }
              value={selectedTime.slice(11)}
              onChange={(event) => {
                const day =
                  selectedTime.slice(0, 10) || formatDay(today, "yyyy-MM-dd")
                editTime(calendarTarget, `${day} ${event.target.value}`)
              }}
            />
          </div>
        ) : null}
        <PickerCalendar
          aria-label={
            calendarTarget === "from"
              ? t("Start date calendar")
              : t("End date calendar")
          }
          mode="range"
          today={today}
          month={subMonths(lastMonth, numberOfMonths - 1)}
          onMonthChange={(first) =>
            setLastMonth(addMonths(first, numberOfMonths - 1))
          }
          endMonth={limits.latest ? startOfMonth(today) : undefined}
          disabled={[
            ...(limits.latest ? [{ after: today }] : []),
            ...(earliest
              ? [
                  {
                    before: new TZDate(
                      rangeInstant(earliest.slice(0, 10), "date"),
                      "UTC"
                    ),
                  },
                ]
              : []),
          ]}
          numberOfMonths={numberOfMonths}
          resetOnSelect
          selected={from ? { from, to } : undefined}
          onSelect={(_, picked) => editTime(calendarTarget, picked)}
        />
        <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-end gap-2 border-t border-border bg-popover px-3 py-2">
          {inputError ? (
            <span role="alert" className="basis-full text-xs text-destructive">
              {!fields.from.value || !fields.to.value
                ? hasTime
                  ? t("Enter a date and time or a value like now-1h")
                  : t("Enter a date or a value like now-7d")
                : hasTime && fields.from.stamp >= fields.to.stamp
                  ? t("Enter an end after the start")
                  : limits.maxSpan !== undefined &&
                      resolveRange({ ...range, timezone: timeZone }, now, {
                        ...options,
                        maxSpan: undefined,
                      })
                    ? t("Enter a range of up to {days} days", {
                        days: limits.maxSpan / RANGE_DAY,
                      })
                    : t("Enter dates within the available range")}
            </span>
          ) : null}
          {hasTime ? (
            <PickerTimeZone
              range
              timezone={timeZone}
              from={fields.from.stamp}
              to={fields.to.stamp}
            />
          ) : null}
          <Button type="button" variant="secondary" onClick={onCancel}>
            {t("Cancel")}
          </Button>
          <Button type="submit" disabled={!changed}>
            {t("Apply")}
          </Button>
        </div>
      </form>
    </div>
  )
}
