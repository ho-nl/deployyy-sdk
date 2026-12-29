"use client"

import { ChevronRightIcon } from "lucide-react"
import {
  useState,
  type ComponentProps,
  type ReactElement,
  type ReactNode,
} from "react"

import { cn } from "../lib/utils.ts"
import { Card, CardHeader, CardTitle, SECTION } from "./Card.tsx"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "./Dialog.tsx"
import { Spinner } from "./Spinner.tsx"
import { useT } from "@deployyy/ui/I18n"

/** The Actions card of a settings page: one row per action that opens its dialog or next step. */
export function ActionList({
  title: ownTitle,
  flat = false,
  className,
  children,
  ...props
}: Omit<ComponentProps<"section">, "title"> & {
  title?: ReactNode
  flat?: boolean
}) {
  const t = useT()
  const title = ownTitle ?? t("Actions")
  if (flat)
    return (
      <section
        className={cn(
          "flex min-w-0 flex-col gap-1 border-t border-border-secondary pt-4 first:border-t-0 first:pt-0",
          className
        )}
        {...props}
      >
        {title !== null && (
          <h3 className="text-sm font-medium text-foreground">{title}</h3>
        )}
        <ul data-slot="action-list" className="-mx-4">
          {children}
        </ul>
      </section>
    )
  return (
    <section className={cn(SECTION, className)} {...props}>
      {title !== null && (
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
      )}
      <Card className="gap-0 py-0">
        <ul data-slot="action-list">{children}</ul>
      </Card>
    </section>
  )
}

/** One action of an `ActionList`, as a full-row button. */
export function ActionListRow({
  icon,
  description,
  tone,
  loading = false,
  disabled,
  title,
  className,
  children,
  onClick,
  ...props
}: ComponentProps<"button"> & {
  icon: ReactElement
  description?: ReactNode
  tone?: "critical"
  loading?: boolean
}) {
  const [refused, setRefused] = useState(false)
  const reason = disabled && title ? title : null
  return (
    <li className="relative [li+&]:before:absolute [li+&]:before:inset-x-4 [li+&]:before:top-0 [li+&]:before:z-10 [li+&]:before:h-px [li+&]:before:bg-border-secondary">
      <button
        type="button"
        data-slot="action-list-row"
        data-tone={tone}
        aria-busy={loading || undefined}
        onClick={
          reason ? () => setRefused(true) : loading ? undefined : onClick
        }
        disabled={disabled && !reason}
        title={disabled ? undefined : title}
        className={cn(
          "group/action flex w-full items-center gap-3 px-4 py-3 text-left transition-colors outline-none select-none focus-visible:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring enabled:hover:bg-accent enabled:active:bg-surface-active disabled:cursor-default in-[li:first-child]:pt-4 in-[li:last-child]:pb-4 [&>svg]:size-5 [&>svg]:shrink-0 [&>svg]:text-icon-secondary disabled:[&>svg]:text-disabled-foreground data-[tone=critical]:[&>svg:first-child]:text-destructive",
          className
        )}
        {...props}
      >
        {icon}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-foreground group-disabled/action:text-disabled-foreground group-data-[tone=critical]/action:text-destructive">
            {children}
          </span>
          {description ? (
            <span className="text-muted-foreground">{description}</span>
          ) : null}
        </span>
        {loading ? <Spinner /> : <ChevronRightIcon aria-hidden />}
      </button>
      {reason ? (
        <Dialog open={refused} onOpenChange={setRefused}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{children}</DialogTitle>
              <DialogDescription>{reason}</DialogDescription>
            </DialogHeader>
            <DialogFooter showCloseButton />
          </DialogContent>
        </Dialog>
      ) : null}
    </li>
  )
}
