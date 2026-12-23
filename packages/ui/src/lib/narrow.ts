/** Narrows `key` to a key of `record` when `record` owns it. */
export function hasKey<T extends object>(
  record: T,
  key: PropertyKey
): key is keyof T {
  return Object.hasOwn(record, key)
}

/** Narrows `value` to a member of `list`. */
export const isOneOf = <T>(list: readonly T[], value: unknown): value is T =>
  list.some((item) => item === value)

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

/** The value of a `JsonSchemaField` without its emptied fields: an object leaves out a key with `null`. */
export const withoutNull = (value: unknown): unknown =>
  Array.isArray(value)
    ? value.map(withoutNull)
    : isRecord(value)
      ? Object.fromEntries(
          Object.entries(value).flatMap(([key, item]) =>
            item === null ? [] : [[key, withoutNull(item)]]
          )
        )
      : value

/** The values of a filter param, and whether `!` before them selects each other value. */
export function negatedValues(param: string) {
  const not = param.startsWith("!")
  return {
    not,
    values: (not ? param.slice(1) : param).split(",").filter(Boolean),
  }
}

/** The include list and the except list of a filter param of members of `list`: `!` before the values makes them the except list. */
export function filterParam<T extends string>(
  value: unknown,
  list: readonly T[]
) {
  const { not, values } = negatedValues(typeof value === "string" ? value : "")
  const picked = values.filter((item): item is T => isOneOf(list, item))
  const set = picked.length ? picked : null
  return { include: not ? null : set, except: not ? set : null }
}
