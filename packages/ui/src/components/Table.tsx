"use client"

import * as React from "react"

import { cn } from "../lib/utils"

/**
 * A table that scrolls sideways inside its box when wider than it. A shadow
 * marks the side with hidden columns. The Polaris `variant`: `auto` shows each row as a card under 490px wide or with
 * `data-cards` of `DataTable` (`globals.css`), `table` keeps the columns.
 */
function Table({
  className,
  variant = "auto",
  ...props
}: React.ComponentProps<"table"> & { variant?: "auto" | "table" }) {
  const box = React.useRef<HTMLDivElement>(null)
  const [hidden, setHidden] = React.useState({ start: false, end: false })
  const measure = React.useCallback(() => {
    const element = box.current
    if (!element) return
    const start = element.scrollLeft > 1
    const end =
      element.scrollWidth - element.clientWidth - element.scrollLeft > 1
    setHidden((current) =>
      current.start === start && current.end === end ? current : { start, end }
    )
  }, [])
  React.useEffect(() => {
    const element = box.current
    if (!element) return
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    if (element.firstElementChild) observer.observe(element.firstElementChild)
    return () => observer.disconnect()
  }, [measure])
  return (
    <div className="relative w-full">
      <div
        ref={box}
        data-slot="table-container"
        data-overflow-start={hidden.start ? "" : undefined}
        data-overflow-end={hidden.end ? "" : undefined}
        onScroll={measure}
        className={cn(
          "relative w-full overflow-x-auto overflow-y-hidden",
          variant === "auto" && "@container/table"
        )}
      >
        <table
          data-slot="table"
          className={cn(
            "w-full border-separate border-spacing-0 text-sm",
            className
          )}
          {...props}
        />
      </div>
      {hidden.start ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-4 bg-linear-to-r from-foreground/8 to-transparent"
        />
      ) : null}
      {hidden.end ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-4 bg-linear-to-l from-foreground/8 to-transparent"
          data-testid="table-overflow-end"
        />
      ) : null}
    </div>
  )
}

function TableHeader({ ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" {...props} />
}

/** Rows draw their dividers and hover fill in `globals.css`. */
function TableBody({ ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" {...props} />
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("[&>tr>td]:border-t [&>tr>td]:bg-muted/50", className)}
      {...props}
    />
  )
}

function TableRow({ ...props }: React.ComponentProps<"tr">) {
  return <tr data-slot="table-row" {...props} />
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "box-content h-4.5 border-b border-transparent bg-muted bg-clip-padding px-1.5 py-1.5 text-left align-middle text-xs leading-4.5 font-medium whitespace-nowrap text-muted-foreground first:rounded-l-control first:pl-(--table-inset,0.75rem) last:rounded-r-control last:pr-(--table-inset,0.75rem) [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "box-content h-5 px-1.5 py-1.5 align-middle whitespace-nowrap first:pl-(--table-inset,0.75rem) last:pr-(--table-inset,0.75rem) [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  )
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
}
