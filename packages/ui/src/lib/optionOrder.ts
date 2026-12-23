const byName = new Intl.Collator("en", { numeric: true, sensitivity: "base" })

export function orderOptions<T extends { label: string }>(
  options: readonly T[],
  order?: "source"
): readonly T[] {
  return order === "source"
    ? options
    : options.toSorted((a, b) => byName.compare(a.label, b.label))
}
