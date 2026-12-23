"use client"

import type { ReactNode } from "react"
import type { FieldPath, FieldValues } from "react-hook-form"

import {
  FormFieldLayout,
  useFormField,
  type FormFieldProps,
} from "./FormFieldLayout"
import type { TemplateName } from "../components/TemplateInput"
import {
  PillValue,
  PillList,
  PillSelect,
  type PillKind,
  type PillOption,
} from "../components/Pill"

type PillProps = {
  kind?: PillKind
  /** The variables that `$` offers. */
  names?: readonly TemplateName[]
  readOnly?: boolean
  placeholder?: string
}

/** One value as a pill that is as wide as its value; an empty field shows a dashed Add pill. The form value is the text, a number for `number`, or null. */
export function PillField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> &
    PillProps & {
      /** A button after the pill, such as a copy button. */
      action?: ReactNode
    }
) {
  const {
    id,
    field,
    fieldState,
    rest: { kind = "text", names, readOnly, placeholder, action },
    layout,
    clear,
  } = useFormField<T, N, typeof props>(props)
  return (
    <FormFieldLayout layout={{ ...layout, clear }}>
      <div className="flex min-w-0 items-center gap-1">
        <PillValue
          id={id}
          kind={kind}
          name={field.name}
          value={field.value == null ? "" : String(field.value)}
          onValue={(next) =>
            field.onChange(
              next === "" ? null : kind === "number" ? Number(next) : next
            )
          }
          onBlur={field.onBlur}
          inputRef={field.ref}
          names={names}
          inputMode={kind === "number" ? "decimal" : undefined}
          placeholder={placeholder}
          disabled={field.disabled}
          readOnly={readOnly}
          required={props.required}
          aria-invalid={fieldState.invalid || undefined}
        />
        {action}
      </div>
    </FormFieldLayout>
  )
}

/** A list of text as pills; the form value is an array of text. */
export function PillListField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> &
    Omit<PillProps, "placeholder"> & {
      /** The noun of one value, such as "argument". */
      item: string
      maxItems?: number
    }
) {
  const {
    id,
    field,
    fieldState,
    rest: { kind = "text", names, readOnly, item, maxItems },
    layout,
  } = useFormField<T, N, typeof props>(props)
  return (
    <FormFieldLayout layout={layout}>
      <PillList
        id={id}
        kind={kind}
        values={Array.isArray(field.value) ? field.value : []}
        onValues={field.onChange}
        onBlur={field.onBlur}
        firstRef={field.ref}
        names={names}
        item={item}
        maxItems={maxItems}
        disabled={field.disabled}
        readOnly={readOnly}
        invalid={fieldState.invalid}
      />
    </FormFieldLayout>
  )
}

/** One choice as a pill with a searchable list; the form value is the option value or null. `create` accepts a value of no option. */
export function PillSelectField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> & {
    options: readonly PillOption[]
    /** The noun of a value, such as "engine". */
    item: string
    create?: boolean
    readOnly?: boolean
  }
) {
  const {
    id,
    field,
    fieldState,
    rest: { options, item, create, readOnly },
    layout,
    clear,
  } = useFormField<T, N, typeof props>(props)
  return (
    <FormFieldLayout layout={{ ...layout, clear }}>
      <PillSelect
        id={id}
        options={options}
        value={field.value ?? null}
        onValue={field.onChange}
        onBlur={field.onBlur}
        triggerRef={field.ref}
        disabled={field.disabled}
        readOnly={readOnly}
        invalid={fieldState.invalid}
        item={item}
        create={create}
      />
    </FormFieldLayout>
  )
}
