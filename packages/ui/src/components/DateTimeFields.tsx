"use client"

import { dateTimeFormat } from "../lib/intl"
import { useHydrated } from "../lib/hydrated"
import type { ComponentProps } from "react"
import { useLocale } from "./I18n"
import { Input } from "./Input"
import { rangeInstant, type RangeOptions } from "../lib/range"
import { shortTimeZone } from "../lib/timeZoneLabel"
import { useTimeZone } from "../lib/useTimeZone"
import { cn } from "../lib/utils"
import { useT } from "@deployyy/ui/I18n"



export function PickerTimeZone({
  range = false,
  from,
  to,
  timezone,
  className,
}: {
  range?: boolean
  from?: number
  to?: number
  timezone?: string
  className?: string
}) {
  const t = useT()
  const hydrated = useHydrated()
  const browserZone = useTimeZone()
  const timeZone = timezone ?? browserZone
  if (!hydrated || !timeZone) return null
  return (
    <span
      className={cn("mr-auto text-xs text-muted-foreground", className)}
      title={timeZone}
    >
      {timeZone === "UTC"
        ? range
          ? t("Times in UTC")
          : t("Time in UTC")
        : shortTimeZone(timeZone, from, to)}
    </span>
  )
}

export function PickerTimeField(
  props: Omit<ComponentProps<typeof Input>, "type" | "className">
) {
  return (
    <Input
      type="time"
      className="field-sizing-content w-auto tabular-nums"
      {...props}
    />
  )
}

export function DateTimeFields({
  label,
  value,
  mode,
  earliest,
  latest,
  invalid,
  onChange,
}: {
  label: string
  value: string
  mode: RangeOptions["mode"]
  earliest?: string
  latest?: string
  invalid?: boolean
  onChange: (value: string) => void
}) {
  const t = useT()
  const [day = "", time = ""] = value.split("T")
  const [firstDay, firstTime] = earliest?.split("T") ?? []
  const [lastDay, lastTime] = latest?.split("T") ?? []
  const stamp = rangeInstant(day, "date")
  const locale = useLocale()
  const format = (options: Intl.DateTimeFormatOptions) =>
    dateTimeFormat({ ...options, timeZone: "UTC" }, locale).format(stamp)
  const fullDate = Number.isFinite(stamp)
    ? format({ dateStyle: "long" })
    : undefined
  const dateLabel = label || t("Date")
  const hasTime = mode === "time"
  return (
    <div
      className={cn(
        "grid min-w-0 items-center gap-1.5",
        hasTime && "grid-cols-[minmax(0,1fr)_auto]"
      )}
    >
      <div className="@container/date-field relative min-w-0">
        <Input
          aria-label={hasTime && label ? t("{label} date", { label }) : dateLabel}
          type="date"
          className="peer px-1 text-xs text-transparent focus:text-foreground @min-[7rem]/date-field:px-2.5 @min-[7rem]/date-field:text-sm [&::-webkit-calendar-picker-indicator]:hidden"
          min={firstDay}
          max={lastDay}
          value={day}
          title={fullDate}
          aria-invalid={invalid || undefined}
          onChange={(event) => {
            const next = event.target.value
            onChange(hasTime && time ? `${next}T${time}` : next)
          }}
        />
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-1 inset-y-0 flex items-center text-sm whitespace-nowrap peer-focus:hidden @min-[7rem]/date-field:inset-x-2.5",
            !fullDate && "text-muted-foreground"
          )}
        >
          {fullDate ? (
            <>
              <span className="@min-[7rem]/date-field:hidden">
                {format({ day: "2-digit", month: "2-digit", year: "2-digit" })}
              </span>
              <span className="hidden @min-[7rem]/date-field:inline @min-[10rem]/date-field:hidden">
                {format({ dateStyle: "medium" })}
              </span>
              <span className="hidden @min-[10rem]/date-field:inline">
                {fullDate}
              </span>
            </>
          ) : (
            dateLabel
          )}
        </span>
      </div>
      {hasTime ? (
        <PickerTimeField
          aria-label={label ? t("{label} time", { label }) : t("Time")}
          min={day === firstDay ? firstTime : undefined}
          max={day === lastDay ? lastTime : undefined}
          value={time}
          aria-invalid={invalid || undefined}
          onChange={(event) => onChange(`${day}T${event.target.value}`)}
        />
      ) : null}
    </div>
  )
}
