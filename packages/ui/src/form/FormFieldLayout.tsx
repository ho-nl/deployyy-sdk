"use client"

import { ChevronDownIcon, CircleXIcon, PlusIcon } from "lucide-react"
import { useContext, useId, useRef, useState, type ReactNode } from "react"
import {
  useController,
  type FieldPath,
  type FieldValues,
  type UseControllerProps,
} from "react-hook-form"

import { FieldInline } from "./fieldVariant"
import { Button } from "../components/Button"
import { MarkdownInline } from "../components/MarkdownInline"
import { Field, FieldError, FieldLabel } from "../components/Field"
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "../components/Popover"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../components/Tooltip"
import { cn } from "../lib/utils"
import { useT } from "@deployyy/ui/I18n"

/** The react-hook-form binding and the label that every form field takes. */
export type FormFieldProps<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
> = Pick<
  UseControllerProps<T, N>,
  | "control"
  | "name"
  | "rules"
  | "defaultValue"
  | "shouldUnregister"
  | "disabled"
> & {
  label: ReactNode
  /** The help text in the popover of the label. */
  description?: ReactNode
  /** A control after the label, such as the segments of a choice that switches the field below. */
  labelEnd?: ReactNode
  /** Adds a `required` rule when `rules` has none. */
  required?: boolean
  className?: string
}

/** The popover of a field label: what the field is and the action on its value. */
export type FieldAbout = {
  label: ReactNode
  description?: ReactNode
  /** The marks after the label, such as a change mark or an override badge. */
  marks?: ReactNode
}

/** The layout of one form field. */
export type FieldLayout = FieldAbout & {
  id: string
  error?: { message?: string }
  className?: string
  /** Greys the label of a disabled control. */
  disabled?: boolean
  /** Clears the value of an optional field; `null` while the value is empty, which shows a dashed control. */
  clear?: (() => void) | null
  labelEnd?: ReactNode
}

/** One choice of a select, combobox, radio, checkbox or toggle group. */
export type FieldOption = {
  value: string
  label: string
  description?: ReactNode
  icon?: ReactNode
  /** A wordmark that shows in place of `icon` and `label`. */
  logo?: ReactNode
  disabled?: boolean
  /** The tooltip of a toggle, such as the reason it is disabled. */
  title?: string
  /** The heading of the option in a select, such as a product. */
  group?: string
}

/** Binds the field to the form; `rest` holds the props for the control. */
export function useFormField<
  T extends FieldValues,
  N extends FieldPath<T>,
  P extends FormFieldProps<T, N>,
>(props: P) {
  const t = useT()
  const {
    control,
    name,
    rules,
    defaultValue,
    shouldUnregister,
    disabled,
    required,
    label,
    description,
    labelEnd,
    className,
    ...rest
  } = props
  const id = useId()
  // react-hook-form leaves a disabled field out of the submit, so `disabled` goes to the control only.
  const controller = useController({
    control,
    name,
    defaultValue,
    shouldUnregister,
    rules:
      required && !rules?.required ? { ...rules, required: t("Required") } : rules,
  })
  const value: unknown = controller.field.value
  const fixed = required || disabled || ("readOnly" in rest && !!rest.readOnly)
  return {
    id,
    ...controller,
    field: { ...controller.field, disabled },
    rest,
    layout: {
      id,
      label,
      description,
      labelEnd,
      className,
      disabled,
      error: controller.fieldState.error,
    } satisfies FieldLayout,
    /** The `clear` of the layout of a pill field. */
    clear: fixed
      ? undefined
      : (Array.isArray(value) ? value.length : value != null && value !== "")
        ? () => controller.field.onChange(Array.isArray(value) ? [] : null)
        : null,
  }
}

/** The label of a form field: always beside the control, 30% of the row, and above it only inside `data-form-layout="vertical"`; `data-form-label="wide"` widens it and wraps its text. */
export const FORM_LABEL =
  "min-w-0 shrink-0 basis-[30%] pt-1 max-w-56 in-data-[form-label=wide]:max-w-64 in-data-[form-layout=vertical]:max-w-none in-data-[form-layout=vertical]:basis-full in-data-[form-layout=vertical]:pt-0"

/** The text of a label: one line with an ellipsis, or the full text on several lines in `data-form-label="wide"`. */
const LABEL_TEXT =
  "truncate in-data-[form-label=wide]:overflow-visible in-data-[form-label=wide]:whitespace-normal in-data-[form-label=wide]:wrap-anywhere"

/** The control, the description and the error of a form field, beside or below `FORM_LABEL`. */
export const FORM_CONTROL =
  "flex min-w-0 flex-1 flex-col gap-1.5 in-data-[form-layout=vertical]:basis-full"

/**
 * The label of a field on one line: a click opens a popover with the full label, the help text and the
 * marks. A hover of the field row shows a chevron after the label.
 */
export function FieldLabelButton({
  id,
  label,
  description,
  marks,
  className,
}: FieldAbout & { id: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const column = useRef<HTMLLabelElement>(null)
  // A label without help text has nothing to open.
  if (!description)
    return (
      <FieldLabel
        htmlFor={id}
        className={cn("min-w-0 items-center gap-1.5", className)}
      >
        <span className={LABEL_TEXT}>{label}</span>
        {marks}
      </FieldLabel>
    )
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <FieldLabel
        ref={column}
        htmlFor={id}
        className={cn("min-w-0 items-center gap-1.5", className)}
      >
        <PopoverTrigger
          render={<button type="button" />}
          className="group/label -mx-1 flex min-w-0 items-center gap-0.5 rounded-element px-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className={LABEL_TEXT}>{label}</span>
          <ChevronDownIcon
            aria-hidden
            className="size-4 shrink-0 text-icon-secondary opacity-0 transition-opacity group-hover/form-field:opacity-100 group-focus-visible/label:opacity-100 group-data-popup-open/label:opacity-100"
          />
        </PopoverTrigger>
        {marks}
      </FieldLabel>
      {/* The popover covers the label column: its title lies on the label text and stays in place, and its right edge is on the control. */}
      <PopoverContent
        anchor={column}
        align="start"
        alignOffset={-12}
        sideOffset={({ anchor }) =>
          -anchor.height -
          12 +
          (column.current
            ? parseFloat(getComputedStyle(column.current).paddingTop)
            : 0)
        }
        className="w-[calc(var(--anchor-width)+1.25rem)] gap-2 p-3 shadow-container data-open:zoom-in-100"
      >
        <PopoverHeader>
          <PopoverTitle className="flex flex-wrap items-center gap-2 text-sm leading-5">
            {label}
            {marks}
          </PopoverTitle>
        </PopoverHeader>
        <div>{description}</div>
      </PopoverContent>
    </Popover>
  )
}

/**
 * The label beside the control, a clear button after the control, and the error below the control. Inside
 * `InlinePills`, one grey pill holds the label and the control, and the error stands below the pill. While the control
 * shows its Add button (`EMPTY_PILL`), the pill is the dashed "+ <label>", and the Add button covers the pill.
 */
export function FormFieldLayout({
  layout: { id, error, className, clear, disabled, labelEnd, ...about },
  children,
}: {
  layout: FieldLayout
  children: ReactNode
}) {
  const t = useT()
  const inline = useContext(FieldInline)
  if (inline)
    return (
      <div
        data-slot="field"
        data-invalid={error ? true : undefined}
        data-disabled={disabled}
        className={cn(
          "group/form-field inline-flex max-w-full min-w-0 flex-col gap-1",
          className
        )}
      >
        <div
          data-slot="inline-pill"
          className={cn(
            "group/inline-pill relative inline-flex min-h-7 w-fit max-w-full min-w-0 flex-wrap items-center gap-1 rounded-[14px] bg-secondary p-px text-sm transition-[background-color,box-shadow]",
            "has-[input:focus,textarea:focus]:bg-card has-[input:focus,textarea:focus]:shadow-input-focus",
            "has-[.pill-add]:bg-transparent has-[.pill-add]:outline-1 has-[.pill-add]:-outline-offset-1 has-[.pill-add]:outline-border-secondary has-[.pill-add]:outline-dashed has-[.pill-add:focus-visible]:ring-2 has-[.pill-add:focus-visible]:ring-ring has-[.pill-add:hover:not(:disabled)]:bg-accent has-[.pill-add:hover:not(:disabled)]:outline-border-hover",
            "group-data-invalid/form-field:shadow-input-critical group-data-disabled/form-field:text-disabled-foreground"
          )}
        >
          <label
            htmlFor={id}
            title={typeof about.label === "string" ? about.label : undefined}
            className="flex max-w-56 min-w-0 shrink-0 items-center gap-1 pl-2 text-muted-foreground group-has-[.pill-add]/inline-pill:pr-2 group-has-[.pill-add]/inline-pill:pl-1.5 group-data-disabled/form-field:text-disabled-foreground"
          >
            <PlusIcon
              aria-hidden
              className="hidden size-4 shrink-0 group-has-[.pill-add]/inline-pill:block"
            />
            <span className="truncate">{about.label}</span>
            {about.marks}
          </label>
          <div className="flex min-w-0 items-center gap-1 pr-1 group-has-[.pill-add]/inline-pill:contents">
            {children}
          </div>
        </div>
        <FieldError>
          {error?.message ? (
            <MarkdownInline source={t.message(error.message)} paths />
          ) : null}
        </FieldError>
      </div>
    )
  return (
    <Field
      orientation="form"
      data-invalid={error ? true : undefined}
      data-disabled={disabled}
      className={cn("group/form-field", className)}
    >
      {labelEnd ? (
        <div className={cn(FORM_LABEL, "flex items-center gap-3")}>
          <FieldLabelButton id={id} {...about} />
          {labelEnd}
        </div>
      ) : (
        <FieldLabelButton id={id} className={FORM_LABEL} {...about} />
      )}
      <div className={FORM_CONTROL}>
        <div className="flex min-w-0 items-start gap-1">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">{children}</div>
          {clear === undefined ? null : clear ? (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={t("Clear")}
                    className="rounded-full opacity-0 group-focus-within/form-field:opacity-100 group-hover/form-field:opacity-100"
                    onClick={clear}
                  />
                }
              >
                <CircleXIcon />
              </TooltipTrigger>
              <TooltipContent>{t("Clear")}</TooltipContent>
            </Tooltip>
          ) : (
            <span aria-hidden className="size-7 shrink-0" />
          )}
        </div>
        <FieldError>
          {error?.message ? (
            <MarkdownInline source={t.message(error.message)} paths />
          ) : null}
        </FieldError>
      </div>
    </Field>
  )
}
