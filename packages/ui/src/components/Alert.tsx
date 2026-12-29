"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { XIcon } from "lucide-react"
import * as React from "react"

import { cn } from "../lib/utils"
import { useT } from "@deployyy/ui/I18n"

/**
 * A Polaris `admin-next` banner (`s-banner`): inline on a single row when short, or stacked with
 * `<AlertContent>` (icon beside heading, body and actions flush left) and tone-tinted `<AlertAction>` buttons.
 * A direct `svg` renders as the filled-circle tone icon.
 */
const alertVariants = cva(
  "group/alert relative flex w-full flex-wrap items-start gap-x-2 gap-y-2 rounded-container p-4 text-left text-sm leading-5 [--alert-glyph:var(--background)] has-[>[data-slot=alert-action]]:items-center has-[>[data-slot=alert-content]]:grid has-[>[data-slot=alert-content]]:grid-cols-1 has-[>[data-slot=alert-content]]:items-center has-[>[data-slot=alert-content]]:gap-x-2 has-[>[data-slot=alert-content]]:gap-y-1.5 has-[>[data-slot=alert-content]]:has-[>svg]:grid-cols-[auto_minmax(0,1fr)] [&_[data-slot=alert-content]>[data-slot=alert-description]]:col-span-full *:[svg]:pointer-events-none *:[svg]:shrink-0 *:[svg]:fill-current *:[svg]:stroke-(--alert-glyph) *:[svg:not([class*='size-'])]:size-5 [&>svg_circle]:stroke-current",
  {
    variants: {
      variant: {
        default:
          "bg-info-surface text-info-foreground [--alert-action-bg:var(--info-fill)] [--alert-action-text:var(--info-foreground)] [--alert-secondary:var(--info-secondary)] *:[svg]:text-info",
        destructive:
          "bg-critical-surface text-critical-foreground [--alert-action-bg:var(--critical-fill)] [--alert-action-text:var(--critical-foreground)] [--alert-secondary:var(--critical-secondary)] *:[svg]:text-critical",
        warning:
          "bg-warning-surface text-warning-foreground [--alert-action-bg:#ffeb78] [--alert-action-text:var(--warning-foreground)] [--alert-glyph:var(--warning-foreground)] [--alert-secondary:var(--warning-secondary)] dark:[--alert-action-bg:#534a00] dark:[--alert-glyph:var(--warning-surface)] *:[svg]:text-warning",
        success:
          "bg-success-surface text-success-foreground [--alert-action-bg:var(--success-fill)] [--alert-action-text:var(--success-foreground)] [--alert-secondary:var(--success-secondary)] *:[svg]:text-success",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  )
}

/** Stacks `AlertTitle` beside the icon with `AlertDescription` flush left underneath, matching Polaris `admin-next`. */
function AlertContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-content"
      className={cn("contents", className)}
      {...props}
    />
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "font-semibold [&_a]:underline [&_a]:underline-offset-3",
        className
      )}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "min-w-0 flex-1 text-sm text-(--alert-secondary) [&_a]:underline [&_a]:underline-offset-3 [&_p:not(:last-child)]:mb-2",
        className
      )}
      {...props}
    />
  )
}

/** Tone-tinted action buttons, inline on the right by default or flush left below with `placement="below"`. */
function AlertAction({
  className,
  placement = "inline",
  ...props
}: React.ComponentProps<"div"> & { placement?: "inline" | "below" }) {
  return (
    <div
      data-slot="alert-action"
      data-placement={placement}
      className={cn(
        "flex shrink-0 flex-wrap items-center gap-2 [&_[data-slot=button]]:bg-(--alert-action-bg) [&_[data-slot=button]]:text-(--alert-action-text) [&_[data-slot=button]]:shadow-none [&_[data-slot=button]]:hover:brightness-95 dark:[&_[data-slot=button]]:hover:brightness-115",
        placement === "below"
          ? "col-span-full basis-full pt-1.5"
          : "-my-0.5 ml-auto",
        className
      )}
      {...props}
    />
  )
}

/** Floating corner dismiss button matching Polaris `admin-next`, revealed on hover or keyboard focus. */
function AlertDismiss({ className, ...props }: React.ComponentProps<"button">) {
  const t = useT()
  return (
    <button
      type="button"
      data-slot="alert-dismiss"
      aria-label={t("Dismiss")}
      className={cn(
        "absolute -top-1.5 -right-1 z-10 inline-flex size-6 items-center justify-center rounded-full bg-(--alert-action-bg) text-(--alert-action-text) opacity-0 ring-2 ring-background transition-opacity duration-150 outline-none group-focus-within/alert:opacity-100 group-hover/alert:opacity-100 hover:brightness-95 focus-visible:opacity-100 focus-visible:ring-ring motion-reduce:transition-none dark:hover:brightness-115 [@media(pointer:coarse)]:opacity-100",
        className
      )}
      {...props}
    >
      <XIcon aria-hidden className="size-3.5" />
    </button>
  )
}

export {
  Alert,
  AlertContent,
  AlertTitle,
  AlertDescription,
  AlertAction,
  AlertDismiss,
}
