"use client"

import { ArrowUpRightIcon } from "lucide-react"
import type { ComponentProps } from "react"

import { cn } from "../lib/utils"

/**
 * Client module: a server component's `render={<ExternalLink />}` crosses
 * into Base UI's client `Button`, which clones the element; a server-rendered
 * element arrives without its children (label or arrow missing).
 *
 * New-tab link props. The only `target="_blank"` in the app;
 * `lib/externalLinks.test.ts` fails on any other. A component that renders
 * its own anchor (`FlowLink`) spreads these and renders `<ExternalArrow />`.
 */
export const EXTERNAL_LINK_PROPS = {
  target: "_blank",
  rel: "noreferrer noopener",
} as const

export function ExternalArrow({ className }: { className?: string }) {
  return (
    <ArrowUpRightIcon
      aria-hidden
      data-external-arrow=""
      className={cn("size-3.5 shrink-0", className)}
    />
  )
}

/** Anchor that opens in a new tab with the outward arrow after its children; also `render={<ExternalLink />}` on a `Button` or `ButtonLink`. */
export function ExternalLink({
  children,
  className,
  ...props
}: ComponentProps<"a">) {
  return (
    <a
      {...EXTERNAL_LINK_PROPS}
      {...props}
      className={cn(
        "inline-flex items-center gap-0.5 underline underline-offset-3",
        className
      )}
    >
      {children}
      <ExternalArrow />
    </a>
  )
}
