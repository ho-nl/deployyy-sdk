"use client"

import { type ReactNode } from "react"
import { type FieldPath, type FieldValues } from "react-hook-form"

import {
  FormFieldLayout,
  useFormField,
  type FormFieldProps,
} from "./FormFieldLayout"
import {
  TemplateInput,
  type TemplateInputProps,
} from "../components/TemplateInput"
import type { TemplateName } from "../components/TemplateInput"
import { PillTextarea } from "../components/Pill"

/** A textarea field whose `$` opens a list of `names` at the cursor; a pick inserts `${NAME}`. */
export function TemplateTextareaField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> &
    Omit<TemplateInputProps, "name" | "disabled" | "id"> & {
      names: readonly TemplateName[]
      /** A button in the top right corner of the textarea. */
      action?: ReactNode
      /** The pill variant, `PillTextarea`. */
      pill?: boolean
    }
) {
  const {
    id,
    field,
    fieldState,
    rest: { names, action, pill, ...textarea },
    layout,
    clear,
  } = useFormField<T, N, typeof props>(props)
  const { ref } = field
  const input = pill ? (
    <PillTextarea
      {...textarea}
      names={names}
      textareaRef={ref}
      name={field.name}
      disabled={field.disabled}
      id={id}
      value={field.value ?? ""}
      onValue={field.onChange}
      onBlur={field.onBlur}
      required={props.required}
      aria-invalid={fieldState.invalid || undefined}
    />
  ) : (
    <TemplateInput
      {...textarea}
      variant="textarea"
      names={names}
      ref={ref}
      name={field.name}
      disabled={field.disabled}
      id={id}
      value={field.value ?? ""}
      onValue={field.onChange}
      onBlur={field.onBlur}
      required={props.required}
      aria-invalid={fieldState.invalid || undefined}
    />
  )
  return (
    <FormFieldLayout layout={{ ...layout, clear: pill ? clear : undefined }}>
      {action ? (
        <div className="relative [&>textarea]:pr-9">
          {input}
          {/* The same place as the action of a TextField: 3px from the top, 4px from the end. */}
          <div className="absolute top-0.75 right-1">{action}</div>
        </div>
      ) : (
        input
      )}
    </FormFieldLayout>
  )
}
