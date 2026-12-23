import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import * as React from "react"

import { cn } from "../lib/utils"

/**
 * Polaris admin-next `s-section` with its heading outside: 16px above a heading
 * row of at least 28px, and 8px from the row to the card; sections stack in a
 * grid with a 16px gap (`grid gap-4`).
 */
export const SECTION =
  "flex flex-col gap-2 *:data-[slot=card-header]:min-h-11 *:data-[slot=card-header]:pt-4"

/**
 * A `DataTable` at the top level of a frame, of its content, or of a block of its content runs edge to edge: the
 * rows span the frame, the frame clips the header band at its own corners, the outer cells take the card padding
 * (`--table-inset`, `Table.tsx`) and the filter bar sits 8px inside the frame (`--table-bar-inset`, `DataTable.tsx`).
 */
const TABLE_IN_CARD = [
  // A clip is no scroll container, so the spinner of a table stays in the visible part of the page.
  "has-[[data-slot=data-table]]:min-h-0 has-[[data-slot=data-table]]:min-w-0 has-[[data-slot=data-table]]:overflow-clip",
  "[&>[data-slot=data-table]]:[--table-inset:var(--card-spacing)] [&>[data-slot=data-table]]:[--table-bar-inset:--spacing(2)]",
  "[&>div>[data-slot=data-table]]:[--table-inset:var(--card-spacing)] [&>div>[data-slot=data-table]]:[--table-bar-inset:--spacing(2)]",
  "[&>[data-slot=card-content]>[data-slot=data-table]]:[--table-inset:var(--card-spacing)]",
  "[&>[data-slot=card-content]>div>[data-slot=data-table]]:[--table-inset:var(--card-spacing)] [&>[data-slot=card-content]>div>[data-slot=data-table]]:[--table-bar-inset:--spacing(2)]",
  "[&>[data-slot=card-content]>[data-slot=data-table]]:-mx-(--card-spacing) [&>[data-slot=card-content]>[data-slot=data-table]]:w-auto",
  "[&>[data-slot=card-content]>div>[data-slot=data-table]]:-mx-(--card-spacing) [&>[data-slot=card-content]>div>[data-slot=data-table]]:w-auto",
  "has-[>[data-slot=data-table]:first-child,>div:first-child>[data-slot=data-table]:first-child,>[data-slot=card-content]:first-child>[data-slot=data-table]:first-child,>[data-slot=card-content]:first-child>div:first-child>[data-slot=data-table]:first-child]:pt-0",
  "has-[>[data-slot=data-table]:last-child,>div:last-child>[data-slot=data-table]:last-child,>[data-slot=card-content]:last-child>[data-slot=data-table]:last-child,>[data-slot=card-content]:last-child>div:last-child>[data-slot=data-table]:last-child]:pb-0",
].join(" ")

const FRAME = `flex flex-col gap-(--card-spacing) overflow-hidden rounded-container bg-card py-(--card-spacing) shadow-container has-[>img:first-child]:pt-0 has-[[data-slot=card-row]]:gap-0 has-[[data-slot=card-row]]:py-1 has-[>[data-slot=card-section]]:gap-0 has-[>[data-slot=card-section]]:py-0 *:data-[slot=card-footer]:-mb-(--card-spacing) has-[[data-slot=card-row]]:*:data-[slot=card-footer]:-mb-1 *:data-[slot=separator]:mx-(--card-spacing) *:data-[slot=separator]:w-auto *:[img:first-child]:rounded-t-container *:[img:last-child]:rounded-b-container ${TABLE_IN_CARD}`

/**
 * A direct `CardHeader` renders above the frame and a direct `CardNote` below
 * it; without either, the card is the frame alone. `CardFooter` is the grey
 * bottom band of the frame. A `Separator` in the frame divides two parts of
 * the card, and `CardSection` is a titled part.
 */
function Card({
  className,
  size = "default",
  children,
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm" }) {
  const parts = React.Children.toArray(children)
  const header: typeof parts = parts.filter((part) => isSlot(part, CardHeader))
  const note: typeof parts = parts.filter((part) => isSlot(part, CardNote))
  const shared =
    "group/card text-sm text-card-foreground [--card-spacing:--spacing(4)] data-[size=sm]:[--card-spacing:--spacing(3)]"
  if (!header.length && !note.length) {
    return (
      <div
        data-slot="card"
        data-size={size}
        className={cn(shared, FRAME, className)}
        {...props}
      >
        {parts}
      </div>
    )
  }
  const body = parts.filter(
    (part) => !header.includes(part) && !note.includes(part)
  )
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(shared, SECTION, className)}
      {...props}
    >
      {header}
      {body.length ? (
        <div data-slot="card-frame" className={FRAME}>
          {body}
        </div>
      ) : null}
      {note}
    </div>
  )
}

function isSlot<P>(
  part: ReturnType<typeof React.Children.toArray>[number],
  slot: React.FC<P>
): part is React.ReactElement<P> {
  return React.isValidElement(part) && part.type === slot
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "group/card-header @container/card-header grid auto-rows-min items-center gap-x-2 gap-y-0.5 has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto] has-data-[slot=card-icon]:grid-cols-[auto_1fr] has-data-[slot=card-icon]:has-data-[slot=card-action]:grid-cols-[auto_1fr_auto]",
        className
      )}
      {...props}
    />
  )
}

/** A 28px tile with an icon, before the title. Set its tone with `className`. */
function CardIcon({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-icon"
      className={cn(
        "flex size-7 items-center justify-center rounded-element bg-secondary group-has-data-[slot=card-description]/card-header:row-span-2 [&_svg:not([class*='size-'])]:size-5",
        className
      )}
      {...props}
    />
  )
}

/** 15px above a card in the main column; 13px inside a card and in `data-slot="page-aside"`. */
function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn(
        "font-heading text-heading group-has-data-[slot=card-icon]/card-header:col-start-2 group-data-[size=sm]/card:text-sm group-data-[size=sm]/card:font-medium in-data-[slot=card-content]:text-sm in-data-[slot=card-content]:font-medium in-data-[slot=card-row]:text-sm in-data-[slot=card-row]:font-medium in-data-[slot=card-section]:text-sm in-data-[slot=card-section]:font-medium in-data-[slot=page-aside]:text-sm in-data-[slot=page-aside]:font-medium",
        className
      )}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn(
        "text-sm text-muted-foreground group-has-data-[slot=card-icon]/card-header:col-start-2 in-data-[slot=card-footer]:mr-auto",
        className
      )}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-start-1 flex items-center gap-2 justify-self-end group-has-data-[slot=card-description]/card-header:row-end-3 group-has-data-[slot=card-icon]/card-header:col-start-3",
        className
      )}
      {...props}
    />
  )
}

/**
 * A row of a card: an icon and text at the left, a value, an action or a chevron at the right. Rows that follow each
 * other get an inset divider; a `data-group` row is the band that heads a group. `render={<Link />}` or a button
 * makes the row an interstitial nav row with an inset, rounded hover fill, outside a `dl`: a choice that moves the
 * person on at once is such a row with a chevron.
 */
function CardRow({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "relative flex min-h-11 items-center gap-3 px-(--row-inset) py-3 [--row-inset:var(--card-spacing)] [&>svg:first-child]:size-5 [&>svg:first-child]:shrink-0 [:is(a,button)&]:transition-colors [:is(a,button)&]:hover:bg-accent [:is(a,button)&]:focus-visible:-outline-offset-2 [:not(dl)>:is(a,button)&]:mx-1 [:not(dl)>:is(a,button)&]:rounded-element [:not(dl)>:is(a,button)&]:[--row-inset:--spacing(3)] [[data-slot=card-row]:not([data-group])+&:not([data-group])]:before:absolute [[data-slot=card-row]:not([data-group])+&:not([data-group])]:before:inset-x-(--row-inset) [[data-slot=card-row]:not([data-group])+&:not([data-group])]:before:top-0 [[data-slot=card-row]:not([data-group])+&:not([data-group])]:before:h-px [[data-slot=card-row]:not([data-group])+&:not([data-group])]:before:bg-border-secondary [button&]:w-[calc(100%-0.5rem)] [button&]:text-left [button&]:disabled:pointer-events-none [button&]:disabled:opacity-50",
          className
        ),
      },
      props
    ),
    render,
    state: { slot: "card-row" },
  })
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn(
        "flex flex-col gap-3 px-(--card-spacing) has-[>[data-slot=field][data-orientation=form]]:gap-2 has-[>dl>[data-slot=card-row]]:gap-0 has-[>dl>[data-slot=card-row]]:px-0",
        className
      )}
      {...props}
    />
  )
}

/**
 * A part of a card with its title, 20px above and below; a line divides two parts. `action` stands at the right of the
 * title, such as a `SwitchField` with `bare` that turns the part on.
 */
function CardSection({
  title,
  action,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
  action?: React.ReactNode
}) {
  return (
    <section
      data-slot="card-section"
      className={cn(
        "flex flex-col gap-3 px-(--card-spacing) py-5 [[data-slot=card-section]+&]:border-t [[data-slot=card-section]+&]:border-border-secondary",
        className
      )}
      {...props}
    >
      {title || action ? (
        <div className="flex min-h-5 items-center gap-2">
          <CardTitle className="min-w-0 flex-1">{title}</CardTitle>
          {action}
        </div>
      ) : null}
      {children ? (
        <div className="flex flex-col gap-4 has-[>[data-slot=field][data-orientation=form]]:gap-2">
          {children}
        </div>
      ) : null}
    </section>
  )
}

/** The grey bottom band of the frame: a `CardDescription` at the left, the actions of the card at the right. */
function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn(
        "flex flex-wrap items-center justify-end gap-2 border-t bg-surface-active px-(--card-spacing) py-3 *:[p]:mr-auto",
        className
      )}
      {...props}
    />
  )
}

/** Help text below the frame, at the right. */
function CardNote({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="card-note"
      className={cn(
        "text-right text-xs leading-4.5 tracking-[-0.005em] text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardNote,
  CardTitle,
  CardAction,
  CardDescription,
  CardIcon,
  CardRow,
  CardContent,
  CardSection,
}
