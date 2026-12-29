"use client"

import { CircleXIcon } from "lucide-react"
import { useRef, type ComponentProps } from "react"

import { Button } from "./Button"
import { Input } from "./Input"
import { cn } from "../lib/utils"
import { useT } from "@deployyy/ui/I18n"

/** A search field with the clear button of the Polaris TextField, the same icon as the clear button of the filter bar of `DataTable`. */
export function SearchInput({
  value,
  onValueChange,
  className,
  ...props
}: Omit<ComponentProps<typeof Input>, "type" | "value" | "onChange"> & {
  value: string
  onValueChange: (value: string) => void
}) {
  const t = useT()
  const field = useRef<HTMLInputElement>(null)
  return (
    <div className={cn("relative w-full min-w-0", className)}>
      <Input
        ref={field}
        type="search"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className="pr-8 [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
      {value ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={t("Clear search")}
          onClick={() => {
            onValueChange("")
            field.current?.focus()
          }}
          className="absolute top-1/2 right-1 -translate-y-1/2 text-icon-secondary hover:text-icon-secondary-hover [&_svg]:size-4"
        >
          <CircleXIcon />
        </Button>
      ) : null}
    </div>
  )
}
