"use client"

import * as React from "react"
import type { ReactNode } from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { useT } from "@deployyy/ui/I18n"

import { cn } from "../lib/utils"
import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSearch,
  ComboboxTrigger,
} from "./Combobox"
import { Spinner } from "./Spinner"
import { orderOptions } from "../lib/optionOrder"
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronsUpDownIcon,
  ChevronUpIcon,
} from "lucide-react"

const Select = SelectPrimitive.Root

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1 p-1", className)}
      {...props}
    />
  )
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("flex flex-1 text-left", className)}
      {...props}
    />
  )
}

/**
 * `filter` is the secondary pill of a page filter row: a 28px fill, an icon at the left, the value and a chevron.
 * `header` is the white page-action pill of a filter in the page header, with an up-down chevron.
 */
function SelectTrigger({
  className,
  size = "default",
  variant = "field",
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: "sm" | "default"
  variant?: "field" | "filter" | "header"
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        { field: FIELD, filter: FILTER_PILL, header: HEADER_PILL }[variant],
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon
        render={
          variant === "header" ? (
            <ChevronsUpDownIcon className="pointer-events-none size-4 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
          )
        }
      />
    </SelectPrimitive.Trigger>
  )
}

/** The pill of a control in a page filter row, for a select trigger and a popover trigger. */
const FILTER_PILL =
  "flex h-7 w-fit items-center gap-1 rounded-full bg-secondary py-1 pr-3 pl-1.5 text-xs font-medium whitespace-nowrap outline-none transition-[background-color] duration-400 ease-emphasized hover:bg-secondary-hover focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid active:bg-secondary-active disabled:cursor-not-allowed disabled:text-disabled-foreground *:data-[slot=select-value]:line-clamp-1 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"

/** The white page-action pill of a filter in the page header. */
const HEADER_PILL =
  "flex h-7 max-w-full min-w-0 items-center gap-1 rounded-full bg-card py-1 pr-1.5 pl-3 text-xs font-medium whitespace-nowrap shadow-button-page outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid active:bg-accent aria-expanded:bg-accent dark:bg-muted dark:hover:bg-secondary *:data-[slot=select-value]:min-w-0 *:data-[slot=select-value]:truncate [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"

const FIELD =
  "flex w-fit items-center justify-between gap-1.5 rounded-control bg-card py-1.25 pr-2 pl-3 text-sm whitespace-nowrap shadow-input outline-none enabled:not-focus:hover:bg-accent enabled:not-focus:hover:shadow-input-hover focus:bg-card focus:shadow-input-focus disabled:cursor-not-allowed disabled:text-disabled-foreground disabled:shadow-input-disabled aria-invalid:shadow-input-critical data-placeholder:text-muted-foreground data-[size=default]:h-7.5 data-[size=sm]:h-6.5 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:focus:bg-muted dark:aria-invalid:bg-critical-surface [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  >) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="isolate z-50"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-align-trigger={alignItemWithTrigger}
          className={cn(
            "relative isolate z-50 no-scrollbar max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto overscroll-contain rounded-popover bg-popover text-popover-foreground shadow-popover duration-250 ease-choice data-[align-trigger=true]:animate-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95",
            className
          )}
          {...props}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn("px-2 py-1.5 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex min-h-7 w-full cursor-default items-center gap-1.5 rounded-option py-1 pr-8 pl-2 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground active:bg-surface-active data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        <CheckIcon className="pointer-events-none" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn(
        "pointer-events-none mx-2 my-1 h-px bg-border-secondary",
        className
      )}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronUpIcon />
    </SelectPrimitive.ScrollUpArrow>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronDownIcon />
    </SelectPrimitive.ScrollDownArrow>
  )
}

type Choice = { value: string; label: string; disabled?: boolean }

function SearchSelect<T extends Choice>({
  groups,
  name,
  value,
  defaultValue,
  onValueChange,
  required,
  disabled,
  placeholder,
  variant = "field",
  icon,
  triggerRef,
  renderValue,
  renderOption = renderValue,
  onSearch,
  searching,
  listEnd,
  className,
  ...props
}: Omit<
  React.ComponentProps<typeof ComboboxTrigger>,
  "children" | "name" | "value" | "defaultValue" | "onChange"
> & {
  groups: readonly { label?: string; items: readonly T[] }[]
  name?: string
  value?: string | null
  defaultValue?: string
  onValueChange: (value: string | null) => void
  required?: boolean
  disabled?: boolean
  placeholder?: ReactNode
  variant?: "field" | "filter" | "header"
  icon?: ReactNode
  triggerRef?: React.Ref<HTMLButtonElement>
  renderValue: (option: T) => ReactNode
  renderOption?: (option: T) => ReactNode
  onSearch?: (search: string) => void
  searching?: boolean
  listEnd?: ReactNode
}) {
  const t = useT()
  const options = groups.flatMap(({ items }) => items)
  const [selected, setSelected] = React.useState<T | null>(null)
  const current =
    value === undefined ? (selected?.value ?? defaultValue) : value
  const chosen =
    options.find((option) => option.value === current) ??
    (selected?.value === current ? selected : null)
  const Chevron = variant === "header" ? ChevronsUpDownIcon : ChevronDownIcon
  return (
    <Combobox<T>
      items={groups}
      value={chosen}
      onValueChange={(option) => {
        setSelected(option)
        onValueChange(option?.value ?? null)
      }}
      filter={onSearch ? null : undefined}
      filteredItems={searching ? [] : undefined}
      onInputValueChange={(search, { reason }) => {
        if (reason === "input-change") onSearch?.(search)
      }}
      onOpenChange={(open) => {
        if (!open) onSearch?.("")
      }}
      itemToStringLabel={(option) => option.label}
      itemToStringValue={(option) => option.value}
      isItemEqualToValue={(option, other) => option.value === other.value}
      name={name}
      required={required}
      disabled={disabled}
    >
      <ComboboxTrigger
        ref={triggerRef}
        data-size="default"
        className={cn(
          { field: FIELD, filter: FILTER_PILL, header: HEADER_PILL }[variant],
          className
        )}
        {...props}
      >
        {icon}
        <span
          data-slot="select-value"
          className={cn(
            "flex min-w-0 flex-1 items-center gap-1.5 text-left",
            !chosen && "text-muted-foreground"
          )}
        >
          {chosen ? renderValue(chosen) : placeholder}
        </span>
        <Chevron className="pointer-events-none size-4 shrink-0 text-muted-foreground" />
      </ComboboxTrigger>
      <ComboboxContent
        className="w-max max-w-[min(--spacing(96),var(--available-width))] min-w-(--anchor-width) p-0"
        align="start"
      >
        <ComboboxSearch
          aria-label={t("Search options")}
          placeholder={t("Search")}
          items={Infinity}
          autoFocus
        />
        {searching ? (
          <div
            className="flex justify-center py-2"
            role="status"
            aria-label={t("Loading")}
          >
            <Spinner className="size-4" />
          </div>
        ) : (
          <ComboboxEmpty>{t("No match")}</ComboboxEmpty>
        )}
        <ComboboxList aria-busy={searching}>
          {(group: { label?: string; items: T[] }) => (
            <ComboboxGroup key={group.label ?? ""} items={group.items}>
              {group.label ? (
                <ComboboxLabel>{group.label}</ComboboxLabel>
              ) : null}
              <ComboboxCollection>
                {(option: T) => (
                  <ComboboxItem
                    key={option.value}
                    value={option}
                    disabled={option.disabled}
                  >
                    {renderOption(option)}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
              {listEnd}
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

type Option = Choice & { content: ReactNode; group?: string }

/** The `<option>` elements of `children`, also inside fragments and `<optgroup>`. */
const optionsOf = (children: ReactNode, group?: string): Option[] =>
  React.Children.toArray(children).flatMap((child): Option[] => {
    if (
      !React.isValidElement<{
        value?: unknown
        disabled?: boolean
        children?: ReactNode
        label?: string
      }>(child)
    )
      return []
    // An empty option without a label is the empty value of a native select: the trigger shows no value.
    if (child.type === "option")
      return child.props.value === "" && child.props.children == null
        ? []
        : [
            {
              value: String(
                child.props.value ??
                  (typeof child.props.children === "string"
                    ? child.props.children
                    : "")
              ),
              label:
                child.props.label ??
                (typeof child.props.children === "string"
                  ? child.props.children
                  : String(child.props.value ?? "")),
              content: child.props.children,
              group,
              disabled: !!child.props.disabled,
            },
          ]
    return optionsOf(
      child.props.children,
      child.type === "optgroup" ? child.props.label : group
    )
  })

/**
 * A select with `<option>` children: the Base UI select with its hidden input
 * `name`, for a form post or a value in state. `onValueChange` gets the value
 * and the form of the select.
 */
function OptionSelect({
  children,
  name,
  value,
  defaultValue,
  onValueChange,
  required,
  disabled,
  variant,
  icon,
  optionOrder,
  render,
  style,
  className,
  ...props
}: Omit<
  SelectPrimitive.Trigger.Props,
  "children" | "value" | "defaultValue" | "onChange"
> & {
  children: ReactNode
  name?: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, form: HTMLFormElement | null) => void
  required?: boolean
  disabled?: boolean
  variant?: "field" | "filter" | "header"
  /** The icon at the left of a `filter` pill. */
  icon?: ReactNode
  optionOrder?: "source"
}) {
  const choices = optionsOf(children)
  const groups = choices
    .reduce<{ label?: string; items: Option[] }[]>((groups, option) => {
      const group = groups.at(-1)
      if (group && group.label === option.group) group.items.push(option)
      else groups.push({ label: option.group, items: [option] })
      return groups
    }, [])
    .map(({ label, items }) => ({
      label,
      items: [
        ...items.filter((option) => option.value === ""),
        ...orderOptions(
          items.filter((option) => option.value !== ""),
          optionOrder
        ),
      ],
    }))
  const trigger = React.useRef<HTMLButtonElement>(null)
  const triggerClass = cn(
    variant === "filter" || variant === "header" ? undefined : "w-full min-w-0",
    className
  )
  const onChange = (next: string | null) => {
    if (next !== null)
      onValueChange?.(next, trigger.current?.closest("form") ?? null)
  }
  if (!render && typeof style !== "function" && choices.length >= 8)
    return (
      <SearchSelect
        groups={groups}
        name={name}
        value={value}
        defaultValue={defaultValue}
        onValueChange={onChange}
        required={required}
        disabled={disabled}
        variant={variant}
        icon={icon}
        triggerRef={trigger}
        className={triggerClass}
        style={style}
        renderValue={(option) => option.content}
        {...props}
      />
    )
  const options = groups.flatMap(({ items }) => items)
  return (
    <Select
      name={name}
      value={value}
      defaultValue={defaultValue}
      onValueChange={onChange}
      required={required}
      disabled={disabled}
      items={choices.map((option) => ({
        value: option.value,
        label: option.content,
      }))}
    >
      <SelectTrigger
        ref={trigger}
        render={render}
        style={style}
        variant={variant}
        className={triggerClass}
        {...props}
      >
        {icon}
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.content}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export {
  FILTER_PILL,
  HEADER_PILL,
  OptionSelect,
  SearchSelect,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
