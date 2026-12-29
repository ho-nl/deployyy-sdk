"use client"

import { DayPicker, type DayPickerProps } from "@daypicker/react"
import styles from "@daypicker/react/style.module.css"
import { nl } from "@daypicker/react/locale/nl"
import { useT } from "@deployyy/ui/I18n"
import { cn } from "../lib/utils"
import { useLocale } from "./I18n"
import pickerStyles from "./RangePicker.module.css"

export function PickerCalendar(props: DayPickerProps) {
  const t = useT()
  const locale = useLocale()
  return (
    <DayPicker
      locale={locale === "nl-NL" ? nl : undefined}
      aria-label={t("Calendar")}
      timeZone="UTC"
      weekStartsOn={1}
      navLayout="around"
      className={cn(pickerStyles.calendar, "mx-2 my-1 grid justify-center")}
      classNames={{
        ...styles,
        month_caption: cn(styles.month_caption, "text-sm! font-medium!"),
        month: pickerStyles.month,
        selected: cn(
          styles.selected,
          "text-sm!",
          props.mode === "single" && pickerStyles.singleSelected
        ),
        range_middle: cn(styles.range_middle, "font-normal!"),
        today: cn(styles.today, pickerStyles.today),
        day_button: cn(
          styles.day_button,
          "hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
        ),
        chevron: cn(styles.chevron, "size-4"),
      }}
      {...props}
    />
  )
}
