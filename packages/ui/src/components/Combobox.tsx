"use client"

import { Combobox as ComboboxPrimitive } from "@base-ui/react"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"

import { ScrollArea } from "./ScrollArea"
import { cn } from "../lib/utils"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "./InputGroup"
import * as React from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  CirclePlusIcon,
  SearchIcon,
  XIcon,
} from "lucide-react"

const Combobox = ComboboxPrimitive.Root

function ComboboxValue({ ...props }: ComboboxPrimitive.Value.Props) {
  return <ComboboxPrimitive.Value data-slot="combobox-value" {...props} />
}

function ComboboxTrigger({
  className,
  children,
  ...props
}: ComboboxPrimitive.Trigger.Props) {
  return (
    <ComboboxPrimitive.Trigger
      data-slot="combobox-trigger"
      className={cn("[&_svg:not([class*='size-'])]:size-4", className)}
      {...props}
    >
      {children}
    </ComboboxPrimitive.Trigger>
  )
}

function ComboboxClear({ className, ...props }: ComboboxPrimitive.Clear.Props) {
  return (
    <ComboboxPrimitive.Clear
      data-slot="combobox-clear"
      render={<InputGroupButton variant="ghost" size="icon-xs" />}
      className={cn(className)}
      {...props}
    >
      <XIcon className="pointer-events-none" />
    </ComboboxPrimitive.Clear>
  )
}

function ComboboxInput({
  className,
  children,
  disabled = false,
  showTrigger = true,
  showClear = false,
  ...props
}: ComboboxPrimitive.Input.Props & {
  showTrigger?: boolean
  showClear?: boolean
}) {
  return (
    <InputGroup className={cn("w-auto", className)}>
      <ComboboxPrimitive.Input
        render={<InputGroupInput disabled={disabled} />}
        {...props}
      />
      <InputGroupAddon align="inline-end">
        {showTrigger && (
          <InputGroupButton
            size="icon-xs"
            variant="ghost"
            render={<ComboboxTrigger />}
            data-slot="input-group-button"
            className="group-has-data-[slot=combobox-clear]/input-group:hidden data-pressed:bg-transparent"
            disabled={disabled}
          >
            <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
          </InputGroupButton>
        )}
        {showClear && <ComboboxClear disabled={disabled} />}
      </InputGroupAddon>
      {children}
    </InputGroup>
  )
}

/** The search row at the top of a list popup: a magnifier and the text, above a divider. */
function ComboboxSearch({
  className,
  items,
  ...props
}: ComboboxPrimitive.Input.Props & {
  /** The number of options. A list of fewer than 8 options shows no search row; the field keeps the focus and the typed search. */
  items: number
}) {
  return (
    <div
      data-slot="combobox-search"
      className={
        items < 8
          ? "sr-only"
          : "relative mx-1 mt-1 mb-2 flex h-7 items-center gap-1.5 px-2 after:absolute after:inset-x-1 after:-bottom-1.5 after:h-px after:bg-border-secondary"
      }
    >
      <SearchIcon aria-hidden className="size-4 shrink-0 text-icon-secondary" />
      <ComboboxPrimitive.Input
        className={cn(
          "min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground",
          className
        )}
        {...props}
      />
    </div>
  )
}

/** The row at the bottom of a list popup that adds a value, such as "Add entry". `render={<Link />}` makes the row a link to a create page. */
function ComboboxAddRow({
  className,
  children,
  render,
  ...props
}: useRender.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        type: render ? undefined : "button",
        className: cn(
          "relative mx-1 mt-2 mb-1 flex min-h-7 w-[calc(100%---spacing(2))] items-center gap-1.5 rounded-option px-2 py-1 text-left text-sm outline-none before:absolute before:inset-x-1 before:-top-1.5 before:h-px before:bg-border-secondary hover:bg-accent focus-visible:bg-accent active:bg-surface-active disabled:text-disabled-foreground [&_svg]:size-4 [&_svg]:text-icon-secondary",
          className
        ),
        children: (
          <>
            <CirclePlusIcon aria-hidden />
            {children}
          </>
        ),
      },
      props
    ),
    state: { slot: "combobox-add-row" },
  })
}

function ComboboxContent({
  className,
  side = "bottom",
  sideOffset = 6,
  align = "start",
  alignOffset = 0,
  disableAnchorTracking,
  ...props
}: ComboboxPrimitive.Popup.Props &
  Pick<
    ComboboxPrimitive.Positioner.Props,
    "side" | "align" | "sideOffset" | "alignOffset" | "disableAnchorTracking"
  >) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        disableAnchorTracking={disableAnchorTracking}
        className="isolate z-50"
      >
        <ComboboxPrimitive.Popup
          data-slot="combobox-content"
          className={cn(
            "group/combobox-content relative max-h-(--available-height) w-(--anchor-width) max-w-(--available-width) min-w-[calc(var(--anchor-width)+--spacing(7))] origin-(--transform-origin) overflow-hidden rounded-popover bg-popover text-popover-foreground shadow-popover duration-250 ease-choice *:data-[slot=input-group]:m-1 *:data-[slot=input-group]:mb-0 *:data-[slot=input-group]:h-8 *:data-[slot=input-group]:border-input/30 *:data-[slot=input-group]:bg-input/30 *:data-[slot=input-group]:shadow-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95",
            className
          )}
          {...props}
        />
      </ComboboxPrimitive.Positioner>
    </ComboboxPrimitive.Portal>
  )
}

function ComboboxList({ className, ...props }: ComboboxPrimitive.List.Props) {
  return (
    <ScrollArea className="max-h-[min(calc(--spacing(72)---spacing(10)),calc(var(--available-height)---spacing(10)))]">
      <ComboboxPrimitive.List
        data-slot="combobox-list"
        className={cn("scroll-py-1 p-1 data-empty:p-0", className)}
        {...props}
      />
    </ScrollArea>
  )
}

/** An option; `indicator="checkbox"` shows a checkbox before the label, for a multiple select. */
function ComboboxItem({
  className,
  children,
  indicator = "check",
  ...props
}: ComboboxPrimitive.Item.Props & { indicator?: "check" | "checkbox" }) {
  return (
    <ComboboxPrimitive.Item
      data-slot="combobox-item"
      className={cn(
        "group/combobox-item relative flex min-h-7 w-full cursor-default items-center gap-1.5 rounded-option py-1 pl-2 text-sm outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground not-data-[variant=destructive]:data-highlighted:**:text-accent-foreground data-highlighted:active:bg-surface-active data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        indicator === "check" ? "pr-8" : "pr-2",
        className
      )}
      {...props}
    >
      {indicator === "checkbox" ? (
        <span
          aria-hidden
          className="flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-card shadow-input-strong group-data-[selected]/combobox-item:rounded-[5px] group-data-[selected]/combobox-item:bg-primary group-data-[selected]/combobox-item:text-primary-foreground group-data-[selected]/combobox-item:shadow-choice-checked"
        >
          <ComboboxPrimitive.ItemIndicator>
            {/* The highlight colours each element of the item, also the path of the icon. */}
            <CheckIcon className="size-3.5 text-primary-foreground! *:text-primary-foreground!" />
          </ComboboxPrimitive.ItemIndicator>
        </span>
      ) : null}
      {children}
      {indicator === "check" ? (
        <ComboboxPrimitive.ItemIndicator
          render={
            <span
              data-slot="combobox-item-indicator"
              className="pointer-events-none absolute right-2 flex size-4 items-center justify-center"
            />
          }
        >
          <CheckIcon className="pointer-events-none" />
        </ComboboxPrimitive.ItemIndicator>
      ) : null}
    </ComboboxPrimitive.Item>
  )
}

function ComboboxGroup({ className, ...props }: ComboboxPrimitive.Group.Props) {
  return (
    <ComboboxPrimitive.Group
      data-slot="combobox-group"
      className={cn(className)}
      {...props}
    />
  )
}

function ComboboxLabel({
  className,
  ...props
}: ComboboxPrimitive.GroupLabel.Props) {
  return (
    <ComboboxPrimitive.GroupLabel
      data-slot="combobox-label"
      className={cn("px-2 py-1.5 text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

function ComboboxCollection({ ...props }: ComboboxPrimitive.Collection.Props) {
  return (
    <ComboboxPrimitive.Collection data-slot="combobox-collection" {...props} />
  )
}

function ComboboxEmpty({ className, ...props }: ComboboxPrimitive.Empty.Props) {
  return (
    <ComboboxPrimitive.Empty
      data-slot="combobox-empty"
      className={cn(
        "hidden w-full justify-center py-2 text-center text-sm text-muted-foreground group-data-empty/combobox-content:flex",
        className
      )}
      {...props}
    />
  )
}

function ComboboxSeparator({
  className,
  ...props
}: ComboboxPrimitive.Separator.Props) {
  return (
    <ComboboxPrimitive.Separator
      data-slot="combobox-separator"
      className={cn("mx-2 my-1 h-px bg-border-secondary", className)}
      {...props}
    />
  )
}

export {
  Combobox,
  ComboboxAddRow,
  ComboboxInput,
  ComboboxSearch,
  ComboboxContent,
  ComboboxList,
  ComboboxItem,
  ComboboxGroup,
  ComboboxLabel,
  ComboboxCollection,
  ComboboxEmpty,
  ComboboxSeparator,
  ComboboxTrigger,
  ComboboxValue,
}
