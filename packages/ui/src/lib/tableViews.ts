import { readableQuery } from "./readableQuery.ts"
import { negatedValues } from "./narrow.ts"

/** A view of a list table: `query` holds the URL params of its filters and its sort, `columns` the shown columns in their order. */
export interface TableView {
  /** The value of `?view=`. */
  id: string
  name: string
  query: string
  columns?: readonly string[]
  /** The view of a list without `?view=` in the URL. */
  default?: true
}

/** The view without filters. */
export const ALL_VIEW: TableView = { id: "all", name: "All", query: "" }

/** The view that `?view=` names, else the default view of `views`, else All. */
export function openView(
  params: URLSearchParams,
  views: readonly TableView[]
): TableView {
  const id = params.get("view")
  return (
    [ALL_VIEW, ...views].find((view) => view.id === id) ??
    views.find((view) => view.default) ??
    ALL_VIEW
  )
}

/**
 * The values of `param` that apply. A param in the URL replaces the param of the view, each occurrence one filter; an
 * empty value removes the filters of the view.
 */
export function valuesOf(
  params: URLSearchParams,
  view: TableView,
  param: string
): string[] {
  return (
    params.has(param)
      ? params.getAll(param)
      : new URLSearchParams(view.query).getAll(param)
  ).filter(Boolean)
}

/**
 * How the filters of one param narrow each other: a text that rows contain. `range`: the list reads each range, such as
 * Created of the Changes. `each`: the param applies to each alternative, such as the Time of the Logs.
 */
export type ParamKinds = Readonly<Record<string, "text" | "range" | "each">>

/** The param of an alternative after the first: its value holds the params of the filters as a query. */
export const ALTERNATIVE = "or"

/** A filter of an alternative: its param and its value. */
export type ParamEntry = [string, string]

/** The params of a table that apply to each alternative and filter no row. */
const TABLE_PARAMS = ["sort", "direction", "columns"]

/** A param value without the order of its comma-separated values. */
function sameText(text: string): string {
  const not = text.startsWith("!")
  return `${not ? "!" : ""}${(not ? text.slice(1) : text).split(",").toSorted().join(",")}`
}

/** Whether two lists of param values hold the same filters, in any order. */
export function sameValues(a: readonly string[], b: readonly string[]) {
  const key = (list: readonly string[]) =>
    list.map(sameText).toSorted().join("\n")
  return key(a) === key(b)
}

/** Each of `values`, and whether it is a filter of the view: it matches one of `viewValues` that no earlier value matches. */
export function occurrences(
  values: readonly string[],
  viewValues: readonly string[]
): { value: string; view: boolean }[] {
  const left = viewValues.map(sameText)
  return values.map((value) => {
    const index = left.indexOf(sameText(value))
    if (index >= 0) left.splice(index, 1)
    return { value, view: index >= 0 }
  })
}

/** The params of `entries` with one value per param, each filter narrowing the others, and each value of a range. Null when no row matches. */
function narrowEntries(
  entries: readonly ParamEntry[],
  kinds: ParamKinds
): URLSearchParams | null {
  const result = new URLSearchParams()
  for (const name of new Set(entries.map(([name]) => name))) {
    const values = entries.flatMap(([each, value]) =>
      each === name && value ? [value] : []
    )
    if (kinds[name] === "range") {
      for (const value of new Set(values)) result.append(name, value)
      continue
    }
    const value = narrow(values, kinds[name])
    if (value === null) return null
    if (value) result.set(name, value)
  }
  return result
}

/**
 * One value of each param that the query of a list reads, with one `or` param per alternative when two or more
 * alternatives match rows. The params of kind `each` and the sort apply to each alternative. The filters of the open
 * view and the plain params of the URL are the first alternative, and each `or` param one more. An alternative without
 * a filter, or that no row matches, drops out. Null when no row matches.
 */
export function listParams(
  params: URLSearchParams,
  views: readonly TableView[],
  kinds: ParamKinds
): URLSearchParams | null {
  const view = openView(params, views)
  const shared: ParamEntry[] = []
  const first: ParamEntry[] = []
  for (const name of new Set([
    ...params.keys(),
    ...new URLSearchParams(view.query).keys(),
  ])) {
    if (name === "view" || name === ALTERNATIVE) continue
    const each = kinds[name] === "each" || TABLE_PARAMS.includes(name)
    for (const value of valuesOf(params, view, name))
      (each ? shared : first).push([name, value])
  }
  // "Is not" without a value, `!`, is no filter.
  const alternatives = [
    first,
    ...valuesOf(params, view, ALTERNATIVE).map((text): ParamEntry[] => [
      ...new URLSearchParams(text),
    ]),
  ]
    .map((entries) => entries.filter(([, value]) => value !== "!"))
    .filter((entries) => entries.length)
    .map((entries) => narrowEntries(entries, kinds))
  const matching = alternatives.filter((each) => each !== null)
  if (alternatives.length && !matching.length) return null
  if (matching.length < 2)
    return narrowEntries([...shared, ...(matching[0] ?? [])], kinds)
  const result = narrowEntries(shared, kinds)
  for (const each of matching) result?.append(ALTERNATIVE, each.toString())
  return result
}

/** A place of the field of the filter bar: its alternative, and the index of the filter that it stands before. */
export type FieldPlace = { alternative: number; index: number }

/**
 * The place one step before (`-1`) or after (`1`) `place` in alternatives of `sizes` filters: over a filter, or over an
 * OR. Null before the first filter and after the last.
 */
export function nextPlace(
  sizes: readonly number[],
  { alternative, index }: FieldPlace,
  step: -1 | 1
): FieldPlace | null {
  const next = index + step
  if (next >= 0 && next <= (sizes[alternative] ?? 0))
    return { alternative, index: next }
  const other = alternative + step
  if (other < 0 || other >= sizes.length) return null
  return { alternative: other, index: step < 0 ? (sizes[other] ?? 0) : 0 }
}

/**
 * The alternatives with `entry` at `place`, and the place after `entry`. With `or`, OR stands at `place`: the
 * alternative splits there, and `entry` starts the part after the OR. A part without filters goes.
 */
export function insertAt(
  alternatives: readonly (readonly ParamEntry[])[],
  { alternative, index }: FieldPlace,
  entry: ParamEntry,
  or: boolean
): { alternatives: ParamEntry[][]; place: FieldPlace } {
  const entries = alternatives[alternative] ?? []
  const next = alternatives.map((each) => [...each])
  if (!or)
    return {
      alternatives: next.toSpliced(
        alternative,
        1,
        entries.toSpliced(index, 0, entry)
      ),
      place: { alternative, index: index + 1 },
    }
  const left = entries.slice(0, index)
  return {
    alternatives: next.toSpliced(
      alternative,
      1,
      ...(left.length ? [left] : []),
      [entry, ...entries.slice(index)]
    ),
    place: {
      alternative: left.length ? alternative + 1 : alternative,
      index: 1,
    },
  }
}

/** The place of the field after the removal of the filter at `removed`, in alternatives of `sizes` filters. Null when the alternative of the field goes. */
export function placeAfterRemoval(
  sizes: readonly number[],
  place: FieldPlace,
  removed: FieldPlace
): FieldPlace | null {
  const gone = sizes[removed.alternative] === 1
  if (removed.alternative === place.alternative)
    return gone
      ? null
      : {
          alternative: place.alternative,
          index: place.index - (removed.index < place.index ? 1 : 0),
        }
  return removed.alternative < place.alternative && gone
    ? { alternative: place.alternative - 1, index: place.index }
    : place
}

/**
 * The values of the params of `alternatives`: the first alternative in the plain params of `names`, and each other in an
 * `or` param. An alternative without filters goes, and the next takes its place.
 */
export function alternativeParams(
  alternatives: readonly (readonly ParamEntry[])[],
  names: readonly string[]
): Record<string, string[]> {
  const [first = [], ...rest] = alternatives.filter((entries) => entries.length)
  return {
    ...Object.fromEntries(
      [...new Set([...first.map(([name]) => name), ...names])].map((name) => [
        name,
        first.flatMap(([each, value]) => (each === name ? [value] : [])),
      ])
    ),
    [ALTERNATIVE]: rest.map((entries) =>
      readableQuery(new URLSearchParams([...entries]))
    ),
  }
}

/**
 * The params after a write of `values`: the values of the params of `values` stand in their order in the place of the
 * first old value of one of these params, else at the end. No values removes a param.
 */
export function replaceParams(
  params: URLSearchParams,
  values: Readonly<Record<string, readonly string[]>>
): URLSearchParams {
  const next = new URLSearchParams()
  let placed = false
  const place = () => {
    placed = true
    for (const [name, list] of Object.entries(values))
      for (const value of list) next.append(name, value)
  }
  for (const [name, value] of params)
    if (!Object.hasOwn(values, name)) next.append(name, value)
    else if (!placed) place()
  if (!placed) place()
  return next
}

/**
 * The filter input of a list from the params of `listParams()`: `fields` of the plain params, and one filter of
 * `anyOf` per `or` param. An alternative without a field matches each row, so the alternatives then add no filter.
 */
export function listFilter<T extends object>(
  params: URLSearchParams,
  fields: (params: URLSearchParams) => T
): T & { anyOf?: T[] } {
  const shared = new URLSearchParams(params)
  shared.delete(ALTERNATIVE)
  const anyOf = params
    .getAll(ALTERNATIVE)
    .map((text) => fields(new URLSearchParams(text)))
  return {
    ...fields(shared),
    ...(anyOf.length &&
    anyOf.every((filter) =>
      Object.values(filter).some((value) => value != null)
    )
      ? { anyOf }
      : {}),
  }
}

/** The one value of several filters of one param, or null when no value matches each filter. */
export function narrow(
  values: readonly string[],
  kind?: ParamKinds[string]
): string | null {
  const [first = "", ...rest] = values
  if (!rest.length) return first
  if (kind === "text") {
    // A row that contains the longest text contains each text inside it.
    const longest = values.toSorted((a, b) => b.length - a.length)[0] ?? ""
    return values.every((text) =>
      longest.toLowerCase().includes(text.toLowerCase())
    )
      ? longest
      : null
  }
  let current = negatedValues(first)
  for (const value of rest) {
    const next = negatedValues(value)
    const [is, isNot] = current.not ? [next, current] : [current, next]
    current =
      !current.not && !next.not
        ? {
            not: false,
            values: current.values.filter((item) => next.values.includes(item)),
          }
        : current.not && next.not
          ? {
              not: true,
              values: [...new Set([...current.values, ...next.values])],
            }
          : {
              not: false,
              values: is.values.filter((item) => !isNot.values.includes(item)),
            }
    if (!current.not && !current.values.length) return null
  }
  return `${current.not ? "!" : ""}${current.values.join(",")}`
}

export interface TableViewInput {
  readonly columns: ReadonlyArray<string>
  readonly name: string
  readonly query: string
  readonly table: string
}
