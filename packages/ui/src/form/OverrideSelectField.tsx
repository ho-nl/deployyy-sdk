"use client"

import { CircleXIcon } from "lucide-react"
import { useContext, useState, type Ref } from "react"
import type { FieldPath, FieldValues } from "react-hook-form"

import {
  FormFieldLayout,
  useFormField,
  type FieldLayout,
  type FormFieldProps,
} from "./FormFieldLayout"
import { FieldVariant } from "./fieldVariant"
import { Button } from "../components/Button"
import { PillSelect, type PillOption } from "../components/Pill"
import { orderOptions } from "../lib/optionOrder"
import {
  SearchSelect,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/Select"
import { useT } from "../components/I18n"
import { ToggleGroup, ToggleGroupItem } from "../components/ToggleGroup"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../components/Tooltip"

/** The override of a switch that follows a default. */
export const ON_OFF = [
  { value: "on", label: "On" },
  { value: "off", label: "Off" },
] as const satisfies readonly PillOption[]

/** The segments of a choice that is on or off. */
const OFF_ON = [
  { value: "off", label: "Off" },
  { value: "on", label: "On" },
] as const satisfies readonly PillOption[]

/**
 * A value that follows a default until a person picks an override: an empty select with the default as its
 * placeholder, and a clear button that returns to the default. With `name` and without `value`, the select keeps its
 * own value and posts it, an empty string for the default.
 */
export function OverrideSelect({
  id,
  name,
  value,
  defaultValue = null,
  onValue,
  onBlur,
  options,
  placeholder,
  label,
  disabled,
  invalid,
  triggerRef,
}: {
  id?: string
  name?: string
  value?: string | null
  defaultValue?: string | null
  onValue?: (value: string | null) => void
  onBlur?: () => void
  options: readonly PillOption[]
  /** The default, such as "Default". */
  placeholder: string
  /** The accessible name, such as the field label. */
  label?: string
  disabled?: boolean
  invalid?: boolean
  triggerRef?: Ref<HTMLButtonElement>
}) {
  const t = useT()
  const [own, setOwn] = useState(defaultValue)
  const current = value === undefined ? own : value
  const chosen = current === "" ? null : current
  const sorted = orderOptions(options)
  const change = (next: string | null) => {
    setOwn(next)
    onValue?.(next)
  }
  return (
    <span className="flex min-w-0 items-center gap-1">
      {sorted.length >= 8 ? (
        <SearchSelect
          groups={[{ items: sorted }]}
          name={name}
          value={chosen ?? null}
          onValueChange={change}
          disabled={disabled}
          triggerRef={triggerRef}
          onBlur={onBlur}
          id={id}
          placeholder={placeholder}
          aria-label={label}
          aria-invalid={invalid || undefined}
          className="w-full min-w-0"
          renderValue={(option) => option.label}
        />
      ) : (
        <Select
          name={name}
          value={chosen}
          onValueChange={(next) =>
            change(typeof next === "string" && next ? next : null)
          }
          disabled={disabled}
          items={options}
        >
          <SelectTrigger
            id={id}
            ref={triggerRef}
            onBlur={onBlur}
            aria-label={label}
            aria-invalid={invalid || undefined}
            className="w-full min-w-0"
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {sorted.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {chosen && !disabled ? (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("Use {value}", { value: placeholder.toLowerCase() })}
                className="rounded-full"
                onClick={() => change(null)}
              />
            }
          >
            <CircleXIcon />
          </TooltipTrigger>
          <TooltipContent>{t("Use {value}", { value: placeholder.toLowerCase() })}</TooltipContent>
        </Tooltip>
      ) : (
        <span aria-hidden className="size-7 shrink-0" />
      )}
    </span>
  )
}

/** `OverrideSelect` bound to the form: the form value is the override, or null for the default. A pill form shows a `PillSelect`. */
export function OverrideSelectField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> & {
    options: readonly PillOption[]
    placeholder: string
  }
) {
  const {
    id,
    field,
    fieldState,
    rest: { options, placeholder },
    layout,
    clear,
  } = useFormField<T, N, typeof props>(props)
  return (
    <OverrideLayout
      id={id}
      layout={layout}
      clear={clear}
      options={options}
      placeholder={placeholder}
      field={{ ...field, value: field.value ?? null }}
      invalid={fieldState.invalid}
    />
  )
}

/**
 * A choice of a few fixed values that follows a default: one segment per option. The form value is the value of an
 * option, or null for the default. The default shows as its segment in muted text, and a click on that segment stores
 * the value.
 */
export function OverrideToggleField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> & {
    options: readonly PillOption[]
    /** The value that applies while the form value is null. Null while no layer states a value. */
    inherited: string | null | undefined
  }
) {
  const {
    id,
    field,
    rest: { options, inherited },
    layout,
    clear,
  } = useFormField<T, N, typeof props>(props)
  return (
    <ChoiceSegments
      id={id}
      layout={{ ...layout, clear }}
      options={options}
      chosen={typeof field.value === "string" ? field.value : null}
      inherited={inherited ?? null}
      onChange={field.onChange}
      onBlur={field.onBlur}
      disabled={field.disabled}
    />
  )
}

/** `OverrideToggleField` of a choice that is on or off: the form value is true, false, or null for the default. */
export function OverrideBooleanField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> & {
    /** The value that applies while the form value is null. Null while no layer states a value. */
    inherited: boolean | null | undefined
    /** The two segments, Off and On by default. A description shows as the tooltip of its segment. */
    segments?: Record<"off" | "on", Omit<PillOption, "value">>
  }
) {
  const {
    id,
    field,
    rest: { inherited, segments },
    layout,
    clear,
  } = useFormField<T, N, typeof props>(props)
  const t = useT()
  const segment = (value: unknown) =>
    typeof value === "boolean" ? (value ? "on" : "off") : null
  return (
    <ChoiceSegments
      id={id}
      layout={{ ...layout, clear }}
      options={
        segments
          ? [
              { value: "off", ...segments.off },
              { value: "on", ...segments.on },
            ]
          : OFF_ON.map((option) => ({ ...option, label: t(option.label) }))
      }
      chosen={segment(field.value)}
      inherited={segment(inherited)}
      onChange={(next) => field.onChange(next === "on")}
      onBlur={field.onBlur}
      disabled={field.disabled}
    />
  )
}

/** One segment per option: the chosen option, else the `inherited` option in muted text. A click on the muted segment stores its value. */
export function ChoiceSegments({
  id,
  layout,
  options,
  chosen,
  inherited,
  onChange,
  onBlur,
  disabled,
  label,
}: {
  id: string
  layout: FieldLayout
  options: readonly PillOption[]
  chosen: string | null
  inherited: string | null
  onChange: (value: string) => void
  onBlur: () => void
  disabled?: boolean
  /** The accessible name of the group, such as the column and the item of a list row. */
  label?: string
}) {
  const shown = chosen ?? inherited
  return (
    <FormFieldLayout layout={layout}>
      <ToggleGroup
        id={id}
        aria-label={
          label ?? (typeof layout.label === "string" ? layout.label : undefined)
        }
        value={shown === null ? [] : [shown]}
        onValueChange={([next]: string[]) => {
          if (next) onChange(next)
          else if (chosen === null && shown !== null) onChange(shown)
        }}
        disabled={disabled}
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            onBlur={onBlur}
            title={
              typeof option.description === "string"
                ? option.description
                : undefined
            }
            className={
              chosen === null
                ? "data-pressed:font-normal data-pressed:text-muted-foreground"
                : undefined
            }
          >
            {option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </FormFieldLayout>
  )
}

function OverrideLayout({
  id,
  layout,
  clear,
  options,
  placeholder,
  field,
  invalid,
}: {
  id: string
  layout: FieldLayout
  clear: (() => void) | null | undefined
  options: readonly PillOption[]
  placeholder: string
  field: {
    value: string | null
    onChange: (value: string | null) => void
    onBlur: () => void
    ref: Ref<HTMLButtonElement>
    disabled?: boolean
  }
  invalid: boolean
}) {
  const t = useT()
  const pills = useContext(FieldVariant) === "pill"
  return (
    <FormFieldLayout layout={pills ? { ...layout, clear } : layout}>
      {pills ? (
        <PillSelect
          id={id}
          options={options}
          value={field.value}
          onValue={field.onChange}
          onBlur={field.onBlur}
          triggerRef={field.ref}
          disabled={field.disabled}
          invalid={invalid}
          item={t("option")}
          placeholder={placeholder}
        />
      ) : (
        <OverrideSelect
          id={id}
          value={field.value}
          onValue={field.onChange}
          onBlur={field.onBlur}
          triggerRef={field.ref}
          options={options}
          placeholder={placeholder}
          disabled={field.disabled}
          invalid={invalid}
        />
      )}
    </FormFieldLayout>
  )
}
