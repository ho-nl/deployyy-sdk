"use client"

import { CalendarIcon } from "lucide-react"
import { useRef } from "react"
import { Button } from "./Button"
import { Input } from "./Input"
import { cn } from "../lib/utils"

export function RangeDraftField({
  label,
  value,
  invalid,
  hasTime,
  calendarTarget,
  calendarOpen,
  calendarLabel,
  onCalendar,
  onChange,
  onFocus,
  onNow,
}: {
  label: string
  value: string
  invalid: boolean
  hasTime: boolean
  calendarTarget: boolean
  calendarOpen?: boolean
  calendarLabel: string
  onCalendar: () => void
  onChange: (value: string) => void
  onFocus: () => void
  onNow?: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className="flex min-w-0 items-center gap-1">
      <div className="relative min-w-0 flex-1">
        <Input
          ref={input}
          type="text"
          size={1}
          className="px-2 pr-8 text-xs tabular-nums sm:px-2.5 sm:pr-8 sm:text-sm"
          aria-label={label}
          aria-invalid={invalid || undefined}
          spellCheck={false}
          placeholder={hasTime ? "YYYY-MM-DD HH:mm" : "YYYY-MM-DD"}
          value={value}
          onFocus={onFocus}
          onChange={(event) => onChange(event.target.value)}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={calendarLabel}
          aria-expanded={calendarOpen}
          className={cn(
            "absolute top-1/2 right-0.5 -translate-y-1/2 rounded-control aria-expanded:bg-secondary",
            calendarTarget ? "text-foreground" : "text-muted-foreground"
          )}
          onClick={onCalendar}
        >
          <CalendarIcon className="size-3.5" aria-hidden />
        </Button>
      </div>
      {onNow ? (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="px-1.5 sm:px-2.5"
          onClick={() => {
            input.current?.focus()
            onNow()
          }}
        >
          {hasTime ? "Now" : "Today"}
        </Button>
      ) : null}
    </div>
  )
}
