"use client"

/**
 * Computes bar segment percentages on one shared scale: the largest of `used`,
 * `reserved`, and `target`. Returns `target: null` while target matches
 * reservation within 1%.
 */
export function meterShares(
  used: number,
  reserved: number,
  target: number | null
) {
  const scale = Math.max(used, reserved, target ?? 0)
  const share = (value: number) => (scale > 0 ? (value / scale) * 100 : 0)
  return {
    reserved: share(reserved),
    used: share(Math.min(used, reserved)),
    over: share(Math.max(used, reserved)),
    target:
      target === null || Math.abs(target - reserved) <= reserved * 0.01
        ? null
        : share(target),
  }
}

/**
 * Horizontal resource meter comparing current use against its reservation and
 * optional target mark, extracted verbatim from Deployyy Console's `UsageMeter`.
 */
export function UsageMeter({
  used,
  reserved,
  target = null,
  color,
  label,
}: {
  used: number
  reserved: number
  target?: number | null
  /** A series CSS color, such as `var(--series-2)`. */
  color: string
  label: string
}) {
  const shares = meterShares(used, reserved, target)
  return (
    <span
      className="relative block h-1.5 w-full rounded-full"
      role="img"
      aria-label={label}
    >
      <span
        className="absolute inset-y-0 left-0 rounded-full bg-muted"
        style={{ width: `${shares.reserved}%` }}
      />
      {used > reserved ? (
        <span
          className="absolute inset-y-0 left-0 rounded-full opacity-35"
          style={{ width: `${shares.over}%`, backgroundColor: color }}
        />
      ) : null}
      <span
        className="absolute inset-y-0 left-0 rounded-full"
        style={{ width: `${shares.used}%`, backgroundColor: color }}
      />
      {shares.target === null ? null : (
        <span
          className="absolute -top-1 h-3.5 w-0.5 -translate-x-1/2 bg-foreground"
          style={{ left: `${shares.target}%` }}
        />
      )}
    </span>
  )
}

function formatCores(value: number): string {
  if (value >= 10) return String(Math.round(value * 10) / 10)
  const rounded = Math.round(value * 100) / 100
  if (rounded > 0 || value <= 0) return String(rounded)
  return String(Number(value.toPrecision(1)))
}

function formatBytesInUnit(bytes: number, largest: number): string {
  return largest >= 2 ** 30
    ? String(Math.round((bytes / 2 ** 30) * 10) / 10)
    : String(Math.round(bytes / 2 ** 20))
}

function formatResourcePair(
  resource: "CPU" | "MEMORY" | "STORAGE",
  used: number,
  reserved: number
): string {
  if (resource === "CPU") return `${formatCores(used)} / ${formatCores(reserved)} CPU`
  const largest = Math.max(used, reserved)
  return `${formatBytesInUnit(used, largest)} / ${formatBytesInUnit(reserved, largest)} ${largest >= 2 ** 30 ? "GB" : "MB"}`
}

/**
 * Compact table cell pairing a `UsageMeter` bar with its tabular `used / reserved` label.
 */
export function UsageMeterCell({
  resource,
  used,
  reserved,
  target = null,
}: {
  resource: "CPU" | "MEMORY" | "STORAGE"
  used: number | null
  reserved: number
  target?: number | null
}) {
  const pair = formatResourcePair(resource, used ?? 0, reserved)
  const color =
    resource === "CPU"
      ? "var(--series-2)"
      : resource === "MEMORY"
        ? "var(--series-7)"
        : "var(--series-1)"
  const kindLabel =
    resource === "CPU"
      ? "CPU use / reservation"
      : resource === "MEMORY"
        ? "Memory use / reservation"
        : "Storage use / size"

  return (
    <span className="grid w-full max-w-56 min-w-40 grid-cols-[1fr_7.5rem] items-center gap-3 tabular-nums">
      <UsageMeter
        used={used ?? 0}
        reserved={reserved}
        target={target}
        color={color}
        label={`${kindLabel} ${pair}`}
      />
      <span className="text-right whitespace-nowrap">{pair}</span>
    </span>
  )
}
