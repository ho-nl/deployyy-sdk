"use client"

import Link from "next/link"
import type { ReactNode } from "react"

import { Button, ButtonLink } from "./Button"
import { Tooltip, TooltipContent, TooltipTrigger } from "./Tooltip"
import { cn } from "../lib/utils"

/** The card surface of the Shopify home page: a 7px inset around the media area. */
const SURFACE =
  "relative rounded-container bg-card p-[7px] text-sm text-card-foreground shadow-container"

/** The inner radius of the media area: the radius of the card minus its inset. */
const MEDIA =
  "relative flex shrink-0 items-center justify-center gap-3 overflow-hidden rounded-[calc(var(--radius-container)-0.5rem)] bg-muted"

/** The heading row of a source section: heading on the left, link or filter on the right on its baseline. */
export const SECTION_HEAD =
  "flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2"

/** The display heading of a section on a source picker or creation page. */
export const SECTION_HEADING = "font-heading text-display"

/**
 * Fixed 3.5-row height for a scrollable repository/source import list card.
 * The half-visible fourth row communicates scrollability without a permanent scrollbar.
 */
export const REPOSITORY_LIST =
  "h-[calc(--spacing(11)*3.5+--spacing(2))] gap-0 py-1 has-[>[data-slot=scroll-area]]:py-0!"

export type SourceCardProps = {
  /** `large` for catalog grids with stretched action & hover lift; `compact` for the flat header block inside a creation form's first SettingsCard. */
  size: "large" | "compact"
  /** The headline of the source, else its title. */
  heading: ReactNode
  summary?: string | null
  /** Visual mark / logo / icon inside the media area, or null without one. */
  mark: ReactNode
  /** Label of the button on a `large` card (e.g. "Install Next.js" or "Use template"). */
  action?: string
  /** Destination href for a `large` card (uses stretched `ButtonLink`). */
  href?: string
  /** Click handler alternative to `href` for a `large` card (uses stretched `Button`). */
  onClick?: () => void
  /** When false, renders a disabled button with a tooltip explaining why. Defaults to true. */
  ready?: boolean
  /** Tooltip label when `ready` is false. Defaults to `"Template not ready"`. */
  notReadyMessage?: string
  /** Extra content rendered below the summary on a `compact` card. */
  children?: ReactNode
  className?: string
}

/**
 * A catalog or creation source card extracted verbatim from Deployyy Console's New Project flow.
 *
 * - `size="large"`: elevated `h-86` card with 7px inset around an `h-35` media area, auto-clamped summary,
 *   stretched action button covering the entire card, and `-translate-y-1` hover lift.
 * - `size="compact"`: flat `bg-muted` block with a white `h-[118px] w-[240px]` media area for the top of
 *   a creation page's first `<SettingsCard>`.
 */
export function SourceCard({
  size,
  heading,
  summary,
  mark,
  href,
  onClick,
  ready = true,
  action,
  notReadyMessage = "Template not ready",
  children,
  className,
}: SourceCardProps) {
  const media = <span className={cn(MEDIA, "h-35 w-full")}>{mark}</span>
  const title = (
    <span
      className={cn(
        "font-heading text-heading",
        size === "large" && "line-clamp-2"
      )}
    >
      {heading}
    </span>
  )

  if (size === "compact") {
    return (
      <div
        className={cn(
          "flex gap-3 rounded-[calc(var(--radius-container)-0.5rem)] bg-muted p-[7px] max-sm:flex-col",
          className
        )}
        data-testid="creation-source"
      >
        <span
          className={cn(MEDIA, "h-[118px] w-[240px] bg-card max-sm:w-full")}
        >
          {mark}
        </span>
        <div className="grid min-w-0 flex-1 content-center gap-1.5 py-1.5 pr-2">
          {title}
          {summary ? <p className="text-muted-foreground">{summary}</p> : null}
          {children}
        </div>
      </div>
    )
  }

  const interactive = ready && Boolean(href || onClick)
  const stretchedClassName =
    "static max-w-full min-w-0 after:absolute after:inset-0 after:rounded-[inherit] after:content-['']"

  return (
    <li data-testid="source-card" className={className}>
      <div
        className={cn(
          SURFACE,
          "flex h-86 flex-col",
          interactive &&
            "transition-transform duration-[420ms] ease-emphasized has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-1 has-[a:focus-visible]:outline-ring has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-1 has-[button:focus-visible]:outline-ring has-[a:hover]:-translate-y-1 has-[button:hover]:-translate-y-1 motion-reduce:transition-none motion-reduce:has-[a:hover]:translate-y-0 motion-reduce:has-[button:hover]:translate-y-0"
        )}
      >
        {media}
        <span className="grid min-h-0 flex-1 content-start gap-1.5 overflow-hidden px-3 pt-3">
          {title}
          {summary ? (
            <span
              className="line-clamp-4 text-muted-foreground"
              // Clamp summary dynamically to the exact number of lines that fit between heading and button.
              ref={(text) => {
                const body = text?.parentElement
                if (!text || !body) return
                const observer = new ResizeObserver(() => {
                  const room =
                    body.getBoundingClientRect().bottom -
                    text.getBoundingClientRect().top
                  const line = parseFloat(getComputedStyle(text).lineHeight)
                  if (line > 0) {
                    text.style.webkitLineClamp = String(
                      Math.max(1, Math.floor(room / line))
                    )
                  }
                })
                observer.observe(body)
                return () => observer.disconnect()
              }}
            >
              {summary}
            </span>
          ) : null}
        </span>
        <span className="mt-auto flex px-3 pt-3 pb-3">
          {href && ready ? (
            <ButtonLink
              size="sm"
              variant="outline"
              data-row-target
              render={<Link prefetch={false} href={href} />}
              className={stretchedClassName}
            >
              <span className="truncate">{action}</span>
            </ButtonLink>
          ) : onClick && ready ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              data-row-target
              onClick={onClick}
              className={stretchedClassName}
            >
              <span className="truncate">{action}</span>
            </Button>
          ) : (
            <Tooltip>
              <TooltipTrigger render={<span tabIndex={0} />}>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled
                  className="max-w-full min-w-0"
                >
                  <span className="truncate">{action}</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>{notReadyMessage}</TooltipContent>
            </Tooltip>
          )}
        </span>
      </div>
    </li>
  )
}

/**
 * Responsive grid for `SourceCard size="large"`: 3 columns at `--container-sources` (58.5rem),
 * collapsing cleanly to 2 or 1 column on narrower viewports.
 */
export function SourceGrid({
  title,
  className,
  children,
}: {
  title: string
  className?: string
  children: ReactNode
}) {
  return (
    <ul
      aria-label={title}
      className={cn(
        "grid grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] gap-4",
        className
      )}
    >
      {children}
    </ul>
  )
}
