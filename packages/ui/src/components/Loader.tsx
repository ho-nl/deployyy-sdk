"use client"

import { useSyncExternalStore } from "react"

import { DotmHex1 } from "./DotmHex1"
import { DotmHex2 } from "./DotmHex2"
import { DotmHex3 } from "./DotmHex3"
import { Dotm3x3_16 } from "./Dotm3x3_16"
import { cn } from "../lib/utils"
import { useT } from "@deployyy/ui/I18n"

/** Large hex variants; the browser picks one at random per page load. */
const HEX_VARIANTS = [DotmHex1, DotmHex2, DotmHex3] as const

let pickedVariant: number | undefined
const pickVariant = () =>
  (pickedVariant ??= Math.floor(Math.random() * HEX_VARIANTS.length))
const noChange = () => () => {}

export interface LoaderProps {
  /** `large`: hex matrix for pages and sections. `inline`: 3x3 matrix for text and buttons. */
  size?: "large" | "inline"
  /** Screen reader label. */
  label?: string
  className?: string
}

export function Loader({
  size = "large",
  label: ownLabel,
  className,
}: LoaderProps) {
  const t = useT()
  const label = ownLabel ?? t("Loading")
  // The server and the hydration render variant 0.
  const variant = useSyncExternalStore(noChange, pickVariant, () => 0)

  if (size === "inline") {
    return (
      <Dotm3x3_16
        size={14}
        dotSize={3}
        ariaLabel={label}
        className={cn("text-muted-foreground", className)}
      />
    )
  }

  const Hex = HEX_VARIANTS[variant] ?? DotmHex1

  return (
    <Hex
      size={56}
      dotSize={8}
      ariaLabel={label}
      className={cn("text-primary", className)}
    />
  )
}

/** Centred large loader for Suspense fallbacks. */
export function LoaderPanel({ label }: { label?: string }) {
  return (
    <div className="flex min-h-40 w-full flex-1 items-center justify-center">
      <Loader size="large" label={label} />
    </div>
  )
}
