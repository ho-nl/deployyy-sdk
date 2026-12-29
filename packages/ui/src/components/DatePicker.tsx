"use client"

import { TZDate } from "@daypicker/react"
import { useT } from "@deployyy/ui/I18n"
import { dateTimeFormat } from "../lib/intl"
import { format as formatDay } from "date-fns"
import { CalendarIcon, ChevronDownIcon } from "lucide-react"
import { useState } from "react"
import { Button } from "./Button"
import { DateTimeFields, PickerTimeZone } from "./DateTimeFields"
import { useLocale } from "./I18n"
import { PickerCalendar } from "./PickerCalendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "./Popover"
import { rangeInputTime, rangeInstant, rangeUtcTime } from "../lib/range"
import { useTimeZone } from "../lib/useTimeZone"
import { cn } from "../lib/utils"



export function DatePicker({
  value,
  withTime = false,
  onChange,
}: {
  value: string
  withTime?: boolean
  onChange: (value: string) => void
}) {
  const t = useT()
  const locale = useLocale()
  const [draft, setDraft] = useState<string | null>(null)
  const [invalid, setInvalid] = useState(false)
  const [month, setMonth] = useState<Date>()
  const mode = withTime ? "time" : "date"
  const timeZone = useTimeZone()
  const title = withTime ? t("Date and time") : t("Date")
  const stamp = rangeInstant(value, mode)
  const text = Number.isFinite(stamp)
    ? dateTimeFormat(
        withTime
          ? { dateStyle: "medium", timeStyle: "short", timeZone }
          : { dateStyle: "medium", timeZone: "UTC" },
        locale
      ).format(stamp)
    : title
  const day = draft === null ? NaN : rangeInstant(draft.slice(0, 10), "date")
  const original = withTime ? rangeInputTime(value) : value
  const changed = draft !== null && draft !== original

  return (
    <Popover
      open={draft !== null}
      onOpenChange={(open) => {
        const displayed = withTime ? rangeInputTime(value) : value
        setDraft(open ? displayed : null)
        setInvalid(false)
        if (open) {
          const date = rangeInstant(displayed.slice(0, 10), "date")
          setMonth(new TZDate(Number.isFinite(date) ? date : Date.now(), "UTC"))
        }
      }}
    >
      <PopoverTrigger
        render={
          <Button
            variant="secondary"
            className="gap-1.5"
            aria-label={`${title}, ${text}`}
          />
        }
      >
        <CalendarIcon aria-hidden />
        {text}
        <ChevronDownIcon
          className="size-3! group-aria-expanded/button:rotate-180"
          aria-hidden
        />
      </PopoverTrigger>
      <PopoverContent
        aria-label={title}
        align="start"
        initialFocus={(interaction) => interaction === "keyboard"}
        className={cn(
          "max-w-[calc(100vw-1rem)] gap-0 p-0",
          withTime ? "w-64" : "w-60"
        )}
      >
        {draft !== null ? (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault()
              if (!changed) return
              const next = withTime ? rangeUtcTime(draft, value) : draft
              if (Number.isFinite(rangeInstant(next, mode))) {
                onChange(next)
                setDraft(null)
              } else {
                setInvalid(true)
                event.currentTarget.querySelector<HTMLElement>("input")?.focus()
              }
            }}
          >
            <div className="px-2 pt-2">
              <DateTimeFields
                label=""
                value={draft}
                mode={mode}
                invalid={invalid}
                onChange={(next) => {
                  setDraft(next)
                  const date = rangeInstant(next.slice(0, 10), "date")
                  if (Number.isFinite(date)) setMonth(new TZDate(date, "UTC"))
                }}
              />
            </div>
            <PickerCalendar
              mode="single"
              required
              month={month}
              onMonthChange={setMonth}
              selected={
                Number.isFinite(day) ? new TZDate(day, "UTC") : undefined
              }
              onSelect={(selected) => {
                const day = selected ? formatDay(selected, "yyyy-MM-dd") : ""
                setDraft(
                  withTime && day ? day + (draft.slice(10) || "T00:00") : day
                )
              }}
            />
            <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1 border-t border-border px-2 py-2">
              {invalid ? (
                <span
                  role="alert"
                  className="col-span-full text-xs text-destructive"
                >
                  {withTime ? t("Enter a date and time") : t("Enter a date")}
                </span>
              ) : null}
              {withTime ? (
                <PickerTimeZone
                  from={rangeInstant(rangeUtcTime(draft, value), "time")}
                  className="min-w-0 truncate"
                />
              ) : null}
              <Button
                type="button"
                variant="secondary"
                className="col-start-2"
                onClick={() => setDraft(null)}
              >
                {t("Cancel")}
              </Button>
              <Button type="submit" disabled={!changed}>
                {t("Apply")}
              </Button>
            </div>
          </form>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}
