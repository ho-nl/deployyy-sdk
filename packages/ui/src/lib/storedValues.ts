import type { FieldValues, UseFormReturn } from "react-hook-form"

/** True when a person cannot tell `a` and `b` apart in a form field: empty text, null, undefined, an empty list and an object of empty values are one value, and a number equals its text. */
export function sameValue(a: unknown, b: unknown): boolean {
  if (isEmpty(a) || isEmpty(b)) return isEmpty(a) && isEmpty(b)
  if (typeof a === "number" && typeof b === "string") return Number(b) === a
  if (typeof a === "string" && typeof b === "number") return Number(a) === b
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((item, index) => sameValue(item, b[index]))
  if (isRecord(a) && isRecord(b)) return keysOf(a, b).every((key) => sameValue(a[key], b[key]))
  return Object.is(a, b)
}

/**
 * The stored values of a page form, and the moves of its form values when they change. `usePageForm()` holds one per form.
 * The form holds `stored` as its default values; each change compares the form values with `stored` through `sameValue()`.
 */
export function storedValues<V extends FieldValues>(
  form: Pick<UseFormReturn<V>, "reset" | "getValues">,
  initial: V
) {
  let stored = initial
  return {
    /** True while a form value differs from its stored value. */
    changed: (values: unknown) => !sameValue(values, stored),
    /** The fields of `values` that differ from their stored values. */
    changes: (values: V) => {
      const changes: Partial<V> = {}
      for (const key in values) if (!sameValue(values[key], stored[key])) changes[key] = values[key]
      return changes
    },
    /** A new value from the server: each field that equals its old stored value takes the new one, and each edited field keeps the edit. */
    receive: (next: V) => {
      if (sameValue(next, stored)) return
      const current = form.getValues()
      const values = Object.assign({ ...current }, merged(current, stored, next))
      stored = next
      const state = { keepErrors: true, keepTouched: true, keepIsSubmitted: true }
      form.reset(values, { ...state, keepDefaultValues: true, keepFieldsRef: true })
      form.reset(next, { ...state, keepValues: true })
    },
    /** A successful save of `values`: the form holds them as the stored values until the server sends its values. */
    saved: (values: V) => {
      stored = values
      form.reset(values, { keepIsSubmitSuccessful: true })
    },
    /** Sets each field to its stored value. */
    discard: () => form.reset(stored),
  }
}

/** `value` with the stored value of each field that equals `before`, from `after`. Objects, and lists of one length, merge per field. */
function merged(value: unknown, before: unknown, after: unknown): unknown {
  if (sameValue(value, before)) return sameValue(after, before) ? value : after
  if (isRecord(value) && isRecord(before) && isRecord(after))
    return Object.fromEntries(
      keysOf(value, after).map((key) => [key, merged(value[key], before[key], after[key])])
    )
  if (
    Array.isArray(value) &&
    Array.isArray(before) &&
    Array.isArray(after) &&
    value.length === before.length &&
    value.length === after.length
  )
    return value.map((item, index) => merged(item, before[index], after[index]))
  return value
}

function isEmpty(value: unknown): boolean {
  if (value === null || value === undefined || value === "") return true
  if (Array.isArray(value)) return !value.length
  return isRecord(value) && Object.values(value).every(isEmpty)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function keysOf(a: Record<string, unknown>, b: Record<string, unknown>) {
  return [...new Set([...Object.keys(a), ...Object.keys(b)])]
}
