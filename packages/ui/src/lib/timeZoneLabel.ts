import { RANGE_DAY } from "./range.ts"

export function shortTimeZone(timeZone: string, from?: number, to?: number) {
  const options = { timeZone, timeZoneName: "short" } as const
  const format = new Intl.DateTimeFormat("en-US", options)
  const alternative = new Intl.DateTimeFormat("en-GB", options)
  const name = (formatter: Intl.DateTimeFormat, at?: number) =>
    formatter.formatToParts(at).find((part) => part.type === "timeZoneName")
      ?.value
  const shortName = (at?: number) => {
    const label = name(format, at)
    return label?.startsWith("GMT")
      ? (name(alternative, at) ?? label)
      : (label ?? timeZone)
  }
  const [first, last = first] = [from, to]
    .filter((at): at is number => at !== undefined && Number.isFinite(at))
    .sort((left, right) => left - right)
  const labels = new Set([shortName(first)])
  if (first !== undefined && last > first) {
    const step = Math.max(7 * RANGE_DAY, (last - first) / 64)
    for (let at = first + step; at < last; at += step) labels.add(shortName(at))
    labels.add(shortName(last))
  }
  return [...labels].join(" / ")
}
