import type { ReactNode } from "react"

/** The Polaris segmented control: the classes of `TabsList` and `ToggleGroup`. */
export const SEGMENTED = {
  track:
    "relative isolate inline-flex h-6 w-fit max-w-fit flex-none items-center gap-0.5 rounded-full bg-segmented p-0.5 shadow-segmented in-data-[slot=inline-pill]:h-5 in-data-[slot=inline-pill]:bg-transparent in-data-[slot=inline-pill]:p-0 in-data-[slot=inline-pill]:shadow-none",
  /** The white indicator at `--active-tab-left` with the width `--active-tab-width`. */
  indicator:
    "pointer-events-none absolute top-0.5 left-0 -z-10 h-5 w-(--active-tab-width) in-data-[slot=inline-pill]:top-0 in-data-[slot=inline-pill]:h-5 [transform:translateX(var(--active-tab-left))] rounded-full bg-segment shadow-segment transition-[transform,width] duration-150 ease-choice motion-reduce:transition-none",
  segment:
    "inline-flex h-5 cursor-pointer items-center gap-1.5 rounded-full px-2 py-0 text-sm whitespace-nowrap text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid disabled:cursor-default disabled:opacity-50",
}

/** The label of a segment with a hidden bold copy, which keeps the width when the selected weight applies. */
export function SegmentLabel({ children }: { children: ReactNode }) {
  return (
    <span className="grid">
      <span className="col-start-1 row-start-1 inline-flex items-center gap-1.5">
        {children}
      </span>
      <span
        aria-hidden
        className="invisible col-start-1 row-start-1 inline-flex items-center gap-1.5 font-medium"
      >
        {children}
      </span>
    </span>
  )
}
