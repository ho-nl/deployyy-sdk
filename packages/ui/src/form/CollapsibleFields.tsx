"use client"

import { ChevronDownIcon } from "lucide-react"
import { useState, type ReactNode } from "react"

import { FieldVariant } from "./fieldVariant"
import { InlinePills } from "./InlinePills"
import { Button } from "../components/Button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  SECTION,
} from "../components/Card"
import { animateHeight } from "../lib/animateHeight"
import { cn } from "../lib/utils"
import { useT } from "@deployyy/ui/I18n"

/**
 * A titled section of pill fields: open, a card with a row per field; closed, the fields as `InlinePills` below the
 * title. Clicking the title or the chevron at its right switches between the two, and `action` stands before the
 * chevron.
 */
export function CollapsibleFields({
  title,
  description,
  action,
  footer,
  defaultOpen = false,
  open: controlledOpen,
  onOpenChange,
  collapsible = true,
  className,
  children,
}: {
  title: ReactNode
  /** Help text shown in the header while the card is open. */
  description?: ReactNode
  /** A link or a button before the chevron, such as a link to the page of the fields. */
  action?: ReactNode
  /** Inline add buttons shown with the pills when closed and directly below the card when open. */
  footer?: ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** False hides the chevron and keeps the section inline when there is nothing to expand. */
  collapsible?: boolean
  className?: string
  children: ReactNode
}) {
  const t = useT()
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen)
  const open = collapsible && (controlledOpen ?? uncontrolledOpen)
  const setOpen = (next: boolean) => {
    setUncontrolledOpen(next)
    onOpenChange?.(next)
  }
  const label = open ? t("Collapse") : t("Expand")
  return (
    <section
      ref={(element) => (element ? animateHeight(element) : undefined)}
      data-slot="card"
      className={cn(
        "group/card -mx-2 -mb-2 px-2 pb-2 text-sm",
        SECTION,
        className
      )}
    >
      <CardHeader className="group/collapsible-header">
        <CardTitle>
          {collapsible ? (
            <button
              type="button"
              data-slot="collapsible-title"
              aria-expanded={open}
              className="inline-flex w-full cursor-pointer items-center text-left outline-none focus-visible:rounded-element focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setOpen(!open)}
            >
              {title}
            </button>
          ) : (
            title
          )}
        </CardTitle>
        {open && description ? (
          <CardDescription>{description}</CardDescription>
        ) : null}
        {action || collapsible ? (
          <CardAction>
            {action}
            {collapsible ? (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={label}
                aria-expanded={open}
                className="group-has-[[data-slot=collapsible-title]:hover]/collapsible-header:bg-black/8 aria-expanded:bg-transparent aria-expanded:hover:bg-black/8 dark:group-has-[[data-slot=collapsible-title]:hover]/collapsible-header:bg-white/9 dark:aria-expanded:bg-transparent dark:aria-expanded:hover:bg-white/9"
                onClick={() => setOpen(!open)}
              >
                <ChevronDownIcon
                  className={cn(
                    "transition-transform duration-200 ease-emphasized motion-reduce:transition-none",
                    open && "rotate-180"
                  )}
                />
              </Button>
            ) : null}
          </CardAction>
        ) : null}
      </CardHeader>
      {open ? (
        <FieldVariant value="pill">
          <div
            key="open"
            className="flex flex-col gap-2 motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0"
          >
            <Card>
              <CardContent>{children}</CardContent>
            </Card>
            {footer ? <InlinePills>{footer}</InlinePills> : null}
          </div>
        </FieldVariant>
      ) : (
        <div
          key="closed"
          className="motion-safe:animate-in motion-safe:duration-200 motion-safe:fade-in-0"
        >
          <InlinePills>
            {children}
            {footer}
          </InlinePills>
        </div>
      )}
    </section>
  )
}
