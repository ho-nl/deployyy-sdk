"use client"

import { passwordManagerProps } from "../lib/passwordManagerProps"
import {
  BracesIcon,
  ChevronsUpDownIcon,
  GripVerticalIcon,
  HashIcon,
  KeyRoundIcon,
  PlusIcon,
  RulerIcon,
  TypeIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react"
import {
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxSearch,
  ComboboxAddRow,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "./Combobox"
import {
  TemplateInput,
  type TemplateInputProps,
} from "./TemplateInput"
import type { TemplateName } from "./TemplateInput"
import { Button } from "./Button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./Tooltip"
import { ToggleGroup, ToggleGroupItem } from "./ToggleGroup"
import { useReorder } from "../hooks/useReorder"
import { cn } from "../lib/utils"
import { orderOptions } from "../lib/optionOrder"
import { useT } from "@deployyy/ui/I18n"

/** The icon of each kind of value of a pill. */
export const PILL_ICONS = {
  text: TypeIcon,
  number: HashIcon,
  size: RulerIcon,
  template: BracesIcon,
  password: KeyRoundIcon,
}
export type PillKind = keyof typeof PILL_ICONS

type InputProps = Omit<TemplateInputProps, "rows">

/** The value box of a pill inside the pill of `InlinePills`: white, 20px high, with the shadow of a segment. */
export const INLINE_VALUE =
  "in-data-[slot=inline-pill]:h-5 in-data-[slot=inline-pill]:gap-1 in-data-[slot=inline-pill]:bg-card in-data-[slot=inline-pill]:px-2 in-data-[slot=inline-pill]:shadow-segment"

/**
 * One value as a pill: the text, edited in place. A filled pill has a grey fill, the pill in edit a white fill and a
 * border, an empty pill an outline. `move` adds the icon of the kind, which turns into a drag handle on hover, and
 * `onRemove` a remove button at the end on hover. With `names`, `$` offers the variables.
 */
export function Pill({
  kind,
  value,
  onValue,
  onRemove,
  names,
  move,
  inputRef,
  removeLabel: ownRemoveLabel,
  className,
  onBlur,
  icon,
  end,
  prefix,
  suffix,
  type = "text",
  ...input
}: InputProps & {
  kind: PillKind
  /** `password` hides the value of a password pill. */
  type?: "text" | "password"
  /** The icon before the value, such as a memory chip for a memory size. */
  icon?: LucideIcon
  /** The end of the pill, such as a `PillUnit`. */
  end?: ReactNode
  /** Fixed text before the value in muted text, such as a currency or a host. */
  prefix?: string
  /** Fixed text after the value in muted text, such as a unit. */
  suffix?: string
  value: string
  onValue: (value: string) => void
  onBlur?: () => void
  onRemove?: () => void
  /** The variables that `$` offers. */
  names?: readonly TemplateName[]
  /** The drag handle of a pill in a list: the label of the handle, the keys and the drag. */
  move?: {
    label: string
    onKey: (event: KeyboardEvent<HTMLButtonElement>) => void
    onDragStart: () => void
  }
  inputRef?: Ref<HTMLInputElement | HTMLTextAreaElement>
  removeLabel?: string
}) {
  const t = useT()
  const removeLabel = ownRemoveLabel ?? t("Remove")
  const Icon = icon ?? (move ? PILL_ICONS[kind] : undefined)
  const pill = useRef<HTMLSpanElement>(null)
  const control = {
    ...passwordManagerProps(input?.autoComplete),
    ...input,
    title: value || undefined,
    onBlur,
    className:
      "min-w-[1ch] max-w-72 truncate bg-transparent group-data-empty/pill:min-w-6 outline-none [field-sizing:content] placeholder:text-muted-foreground disabled:cursor-not-allowed",
  }
  return (
    <span
      ref={pill}
      data-slot="pill"
      data-empty={value === "" || undefined}
      data-invalid={input["aria-invalid"] || undefined}
      data-read-only={input.readOnly || undefined}
      onClick={(event) => {
        if (input.disabled || input.readOnly) return
        if (
          event.target instanceof Element &&
          event.target.closest("button, select, input, textarea")
        )
          return
        pill.current?.querySelector<HTMLElement>("input, textarea")?.focus()
      }}
      className={cn(
        "group/pill relative inline-flex h-7 max-w-full min-w-0 items-center gap-1.5 rounded-full bg-secondary text-sm transition-[background-color,box-shadow]",
        !input.disabled && !input.readOnly && "cursor-text",
        Icon ? "pl-2.5" : "pl-3",
        end ? "pr-0.5" : "pr-3",
        "not-data-read-only:focus-within:bg-card not-data-read-only:focus-within:shadow-input-focus",
        "data-empty:bg-transparent data-empty:shadow-input",
        "has-disabled:text-disabled-foreground has-disabled:opacity-70 data-invalid:shadow-input-critical",
        INLINE_VALUE,
        "in-data-[slot=inline-pill]:focus-within:bg-transparent! in-data-[slot=inline-pill]:focus-within:shadow-none!",
        className
      )}
    >
      {Icon ? (
        <span className="relative flex size-4 shrink-0 items-center justify-center in-data-[slot=inline-pill]:hidden">
          <Icon
            aria-hidden
            className={cn(
              "size-4 text-icon-secondary",
              move &&
                "group-hover/pill:invisible group-has-[[data-slot=pill-handle]:focus-visible]/pill:invisible"
            )}
          />
          {move ? (
            <button
              type="button"
              data-slot="pill-handle"
              draggable
              aria-label={move.label}
              title={move.label}
              className="invisible absolute inset-0 flex cursor-grab items-center justify-center rounded-element text-icon-secondary outline-none group-hover/pill:visible focus-visible:visible focus-visible:ring-2 focus-visible:ring-ring"
              onKeyDown={move.onKey}
              onDragStart={(event) => {
                event.dataTransfer.effectAllowed = "move"
                if (pill.current)
                  event.dataTransfer.setDragImage(pill.current, 12, 14)
                move.onDragStart()
              }}
            >
              <GripVerticalIcon className="size-4" />
            </button>
          ) : null}
        </span>
      ) : null}
      {prefix ? (
        <span className="shrink-0 text-muted-foreground">{prefix}</span>
      ) : null}
      {names ? (
        <TemplateInput
          {...control}
          variant="plain"
          ref={inputRef}
          names={names}
          value={value}
          onValue={onValue}
        />
      ) : (
        <input
          {...control}
          type={type}
          ref={(element) => {
            if (typeof inputRef === "function") inputRef(element)
            else if (inputRef) inputRef.current = element
          }}
          value={value}
          onChange={(event) => onValue(event.target.value)}
        />
      )}
      {suffix ? (
        <span className="shrink-0 text-muted-foreground">{suffix}</span>
      ) : null}
      {end}
      {onRemove && !end && !input.readOnly && !input.disabled ? (
        <button
          type="button"
          aria-label={removeLabel}
          title={removeLabel}
          className="-ml-1.5 flex h-4 w-0 shrink-0 items-center justify-center overflow-hidden rounded-full text-icon-secondary opacity-0 transition-[width,margin,opacity] duration-250 ease-emphasized outline-none group-[:hover:not(:focus-within)]/pill:-mr-1 group-[:hover:not(:focus-within)]/pill:ml-0 group-[:hover:not(:focus-within)]/pill:w-4 group-[:hover:not(:focus-within)]/pill:opacity-100 hover:text-foreground focus-visible:-mr-1 focus-visible:ml-0 focus-visible:w-4 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          onClick={onRemove}
        >
          <XIcon className="size-3.5" />
        </button>
      ) : null}
    </span>
  )
}

/** The box of a `PillTextarea`: grey, as high as its text, white with a focus ring in focus. */
const PILL_TEXTAREA =
  "block min-h-7 w-full resize-none rounded-[14px] corner-round border-0 bg-secondary px-3 py-1 text-sm leading-5 shadow-none outline-none [field-sizing:content] focus-visible:bg-card focus-visible:shadow-input-focus focus-visible:ring-0 disabled:text-disabled-foreground aria-invalid:shadow-input-critical in-data-[slot=inline-pill]:min-h-5 in-data-[slot=inline-pill]:w-auto in-data-[slot=inline-pill]:min-w-[8ch] in-data-[slot=inline-pill]:bg-card in-data-[slot=inline-pill]:px-2 in-data-[slot=inline-pill]:py-0 in-data-[slot=inline-pill]:shadow-segment"

/**
 * Text over several lines in the pill family: a grey box that grows with its text. An empty, unfocused value shows the
 * `EMPTY_PILL` until a click opens the box. With `names`, `$` offers the variables; `mono` sets code, such as JSON.
 */
export function PillTextarea({
  value,
  onValue,
  onBlur,
  names,
  mono,
  textareaRef,
  className,
  ...textarea
}: Omit<TemplateInputProps, "variant" | "value" | "onValue" | "names"> & {
  value: string
  onValue: (value: string) => void
  onBlur?: () => void
  /** The variables that `$` offers. */
  names?: readonly TemplateName[]
  mono?: boolean
  textareaRef?: Ref<HTMLInputElement | HTMLTextAreaElement>
}) {
  const t = useT()
  const [editing, setEditing] = useState(false)
  if (value === "" && !editing && !textarea.readOnly)
    return (
      <button
        type="button"
        id={textarea.id}
        disabled={textarea.disabled}
        aria-label={textarea["aria-label"]}
        aria-invalid={textarea["aria-invalid"]}
        className={EMPTY_PILL}
        onClick={() => setEditing(true)}
      >
        <PlusIcon />
        {textarea.placeholder || t("Add")}
      </button>
    )
  return (
    <TemplateInput
      autoComplete="off"
      {...textarea}
      variant="textarea"
      ref={textareaRef}
      names={names ?? []}
      value={value}
      onValue={onValue}
      autoFocus={editing}
      onBlur={() => {
        setEditing(false)
        onBlur?.()
      }}
      className={cn(
        PILL_TEXTAREA,
        mono && "font-mono text-xs leading-5",
        className
      )}
    />
  )
}

/** The unit select at the end of a pill, such as GB of a memory size: a native select on a darker segment. */
export function PillUnit({
  value,
  units,
  onValue,
  label,
  disabled,
}: {
  value: string
  units: readonly string[]
  onValue: (unit: string) => void
  /** The accessible name, such as "Unit of memory". */
  label: string
  disabled?: boolean
}) {
  return (
    <span className="relative flex h-6 shrink-0 items-center">
      <select
        value={value}
        aria-label={label}
        disabled={disabled}
        onChange={(event) => onValue(event.target.value)}
        className="h-6 cursor-default appearance-none rounded-full bg-surface-active pr-6 pl-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:text-disabled-foreground"
      >
        {units.map((unit) => (
          <option key={unit} value={unit}>
            {unit}
          </option>
        ))}
      </select>
      <ChevronsUpDownIcon
        aria-hidden
        className="pointer-events-none absolute right-1.5 size-3.5 text-icon-secondary"
      />
    </span>
  )
}

/** The round button after a list of pills that adds the next value. */
export function PillAdd({
  label,
  onClick,
  disabled,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
}) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="secondary"
            size="icon"
            aria-label={label}
            disabled={disabled}
            className="rounded-full in-data-[slot=inline-pill]:size-5"
            onClick={onClick}
          />
        }
      >
        <PlusIcon />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

/**
 * The values of a list as pills, then a round add button. Enter adds the next pill, Backspace in an empty pill removes
 * it, an emptied pill goes when it loses focus, and the handle of a pill drags it or moves it with the arrow keys. An
 * empty list shows the Add button, which opens the first pill, or the `placeholder` list as dashed pills, which a click
 * opens for edit.
 */
export function PillList({
  id,
  kind,
  prefix,
  values,
  onValues,
  onBlur,
  names,
  item,
  disabled,
  readOnly,
  invalid,
  maxItems,
  firstRef,
  placeholder = [],
}: {
  id?: string
  kind: PillKind
  /** Fixed text before each value in muted text, such as `/app/`. */
  prefix?: string
  values: readonly string[]
  onValues: (values: string[]) => void
  onBlur?: () => void
  names?: readonly TemplateName[]
  /** The noun of one value, such as "argument". */
  item: string
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
  maxItems?: number
  firstRef?: Ref<HTMLInputElement | HTMLTextAreaElement>
  /** The values of an empty list, such as a default. */
  placeholder?: readonly string[]
}) {
  const t = useT()
  const inputs = useRef<(HTMLInputElement | HTMLTextAreaElement | null)[]>([])
  const [adding, setAdding] = useState(false)
  const list = values.length || !adding ? values : placeholder
  const focus = (index: number) =>
    requestAnimationFrame(() => inputs.current[index]?.focus())
  const insert = (at: number) => {
    onValues([...list.slice(0, at), "", ...list.slice(at)])
    focus(at)
  }
  const reorder = useReorder(list, onValues, "x")
  const full = maxItems !== undefined && list.length >= maxItems
  const editable = !disabled && !readOnly
  if (!values.length && !adding && placeholder.length)
    return (
      <button
        type="button"
        id={id}
        disabled={!editable}
        aria-label={t("Change {item}s", { item })}
        className="flex w-fit max-w-full min-w-0 flex-wrap gap-1.5 rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={() => {
          setAdding(true)
          focus(0)
        }}
      >
        {placeholder.map((value, index) => (
          <span
            key={index}
            className={cn(
              EMPTY_PILL,
              "block max-w-72 truncate px-3 py-0 leading-7"
            )}
          >
            {value}
          </span>
        ))}
      </button>
    )
  if (!values.length && !adding)
    return editable ? (
      <button
        type="button"
        id={id}
        aria-label={t("Add {item}", { item })}
        aria-invalid={invalid || undefined}
        className={EMPTY_PILL}
        onClick={() => setAdding(true)}
      >
        <PlusIcon />
        {t("Add")}
      </button>
    ) : null
  if (!list.length)
    return (
      <Pill
        id={id}
        kind={kind}
        prefix={prefix}
        value=""
        onValue={(value) => onValues(value ? [value] : [])}
        names={names}
        inputRef={firstRef}
        autoFocus
        aria-invalid={invalid || undefined}
        aria-label={t("Add {item}", { item })}
        onBlur={() => {
          setAdding(false)
          onBlur?.()
        }}
        className="w-fit"
      />
    )
  return (
    <span
      className="flex min-w-0 flex-wrap items-center gap-1.5"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setAdding(false)
      }}
    >
      {list.map((value, index) => (
        <span
          key={index}
          className={cn(
            "max-w-full min-w-0",
            reorder.dragged === index && "opacity-50"
          )}
          {...reorder.row(index)}
          onDragEnd={reorder.end}
        >
          <Pill
            id={index === 0 ? id : undefined}
            kind={kind}
            prefix={prefix}
            value={value}
            names={names}
            disabled={disabled}
            readOnly={readOnly}
            aria-invalid={invalid || undefined}
            aria-label={`${item} ${index + 1}`}
            inputRef={(element) => {
              inputs.current[index] = element
              if (index === 0 && typeof firstRef === "function")
                firstRef(element)
            }}
            onValue={(next) =>
              onValues(list.map((one, at) => (at === index ? next : one)))
            }
            onBlur={() => {
              onBlur?.()
              if (value === "") onValues(list.filter((_, at) => at !== index))
            }}
            onKeyDown={(event) => {
              if (!editable) return
              if (event.key === "Enter") {
                event.preventDefault()
                if (!full) insert(index + 1)
              } else if (event.key === "Backspace" && value === "") {
                event.preventDefault()
                onValues(list.filter((_, at) => at !== index))
                focus(Math.max(index - 1, 0))
              }
            }}
            removeLabel={t("Remove {item} {number}", { item, number: index + 1 })}
            onRemove={() => onValues(list.filter((_, at) => at !== index))}
            move={
              editable && list.length > 1
                ? {
                    label: t("Move {item} {number}", { item, number: index + 1 }),
                    onDragStart: () => reorder.start(index),
                    onKey: (event) => {
                      const step =
                        event.key === "ArrowLeft" || event.key === "ArrowUp"
                          ? -1
                          : event.key === "ArrowRight" ||
                              event.key === "ArrowDown"
                            ? 1
                            : 0
                      if (!step) return
                      event.preventDefault()
                      reorder.move(index, index + step)
                    },
                  }
                : undefined
            }
          />
        </span>
      ))}
      {editable ? (
        <PillAdd
          label={t("Add {item}", { item })}
          disabled={full}
          onClick={() => insert(list.length)}
        />
      ) : null}
    </span>
  )
}

/** One choice of a `PillSelect`. */
export type PillOption = {
  value: string
  label: string
  description?: ReactNode
}

/** The chosen value of a select: a grey pill as wide as the value, with an up and down chevron. */
export const CHOSEN_PILL = cn(
  "inline-flex h-7 w-fit max-w-full min-w-0 items-center gap-1.5 rounded-full bg-secondary pr-2 pl-3 text-sm outline-none not-disabled:hover:bg-surface-active focus-visible:ring-2 focus-visible:ring-ring disabled:text-disabled-foreground aria-invalid:shadow-input-critical data-popup-open:bg-card data-popup-open:shadow-input-focus",
  INLINE_VALUE,
  "in-data-[slot=inline-pill]:pr-1 in-data-[slot=inline-pill]:not-disabled:hover:bg-card in-data-[slot=inline-pill]:[&_svg]:size-3.5"
)

/**
 * The Add button of an empty value inside the pill of `InlinePills`: the button covers that pill without a look of its
 * own, and the pill draws the dashed "+ <label>" while it holds this button (`pill-add`).
 */
export const INLINE_ADD =
  "pill-add in-data-[slot=inline-pill]:absolute in-data-[slot=inline-pill]:inset-0 in-data-[slot=inline-pill]:w-auto in-data-[slot=inline-pill]:max-w-none in-data-[slot=inline-pill]:rounded-full in-data-[slot=inline-pill]:text-transparent in-data-[slot=inline-pill]:bg-transparent! in-data-[slot=inline-pill]:shadow-none! in-data-[slot=inline-pill]:outline-none! in-data-[slot=inline-pill]:ring-0! in-data-[slot=inline-pill]:border-0! in-data-[slot=inline-pill]:*:invisible"

/**
 * The Add button of an empty value: "+ Add" in muted text in a light dashed outline, darker on a hover of the button. A
 * long placeholder wraps.
 */
export const EMPTY_PILL = cn(
  "inline-flex min-h-7 w-fit max-w-full items-center gap-1 rounded-[14px] px-2 py-1 text-left text-sm leading-5 text-muted-foreground outline-1 -outline-offset-1 outline-border-secondary outline-dashed corner-round not-disabled:hover:bg-accent not-disabled:hover:outline-border-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-border-hover disabled:text-disabled-foreground data-popup-open:outline-border-hover [&_svg]:size-4",
  INLINE_ADD
)

/**
 * One value as a pill that is as wide as its value. An empty, unfocused value or a value at its default shows the
 * dashed `EMPTY_PILL` with the placeholder, such as the default, in place of Add, until a click opens the pill. With
 * `names`, `$` offers the variables.
 */
export function PillValue({
  kind,
  value,
  onValue,
  onBlur,
  names,
  inputRef,
  atDefault,
  ...input
}: InputProps & {
  kind: PillKind
  value: string
  onValue: (value: string) => void
  onBlur?: () => void
  /** The variables that `$` offers. */
  names?: readonly TemplateName[]
  inputRef?: Ref<HTMLInputElement | HTMLTextAreaElement>
  /** The value is the default: it shows as an empty value until a click opens the pill. */
  atDefault?: boolean
} & Pick<ComponentProps<typeof Pill>, "prefix" | "suffix">) {
  const t = useT()
  const [editing, setEditing] = useState(false)
  if ((value === "" || atDefault) && !editing && !input.readOnly)
    return (
      <button
        type="button"
        id={input.id}
        disabled={input.disabled}
        aria-label={input["aria-label"]}
        aria-invalid={input["aria-invalid"]}
        className={
          input.placeholder
            ? cn(
                "inline-flex min-h-7 w-fit max-w-full items-center gap-1 rounded-[14px] px-2 py-1 text-left text-sm leading-5 text-muted-foreground outline-1 -outline-offset-1 outline-border-secondary outline-dashed corner-round not-disabled:hover:bg-accent not-disabled:hover:outline-border-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-border-hover disabled:text-disabled-foreground [&_svg]:size-4",
                INLINE_VALUE,
                "in-data-[slot=inline-pill]:min-h-0 in-data-[slot=inline-pill]:rounded-full in-data-[slot=inline-pill]:py-0 in-data-[slot=inline-pill]:outline-none in-data-[slot=inline-pill]:hover:bg-card in-data-[slot=inline-pill]:[&_svg]:hidden"
              )
            : EMPTY_PILL
        }
        onClick={() => setEditing(true)}
      >
        <span className="flex min-w-0 items-start gap-1">
          <PlusIcon className="mt-0.5 shrink-0" />
          <span className="min-w-0 wrap-anywhere">
            {input.placeholder || t("Add")}
          </span>
        </span>
      </button>
    )
  return (
    <Pill
      {...input}
      placeholder={undefined}
      kind={kind}
      value={value}
      onValue={onValue}
      names={names}
      inputRef={inputRef}
      autoFocus={editing}
      onBlur={() => {
        setEditing(false)
        onBlur?.()
      }}
      className="w-fit"
    />
  )
}

/** A true or false value as the two segments Off and On, the boolean of the pill family. */
export function PillBoolean({
  id,
  checked,
  onChecked,
  onBlur,
  disabled,
  label,
  title,
}: {
  id?: string
  /** Null selects neither segment: a value that is not set. */
  checked: boolean | null
  onChecked: (checked: boolean) => void
  onBlur?: () => void
  disabled?: boolean
  /** The accessible name of the field, such as the field label. */
  label?: string
  /** The tooltip of each segment, such as the reason the field is disabled. */
  title?: string
}) {
  const t = useT()
  return (
    <ToggleGroup
      id={id}
      aria-label={label}
      value={checked === null ? [] : [checked ? "on" : "off"]}
      onValueChange={(next: string[]) => {
        if (next[0]) onChecked(next[0] === "on")
      }}
      disabled={disabled}
    >
      <ToggleGroupItem value="off" title={title} onBlur={onBlur}>
        {t("Off")}
      </ToggleGroupItem>
      <ToggleGroupItem value="on" title={title} onBlur={onBlur}>
        {t("On")}
      </ToggleGroupItem>
    </ToggleGroup>
  )
}

/**
 * A single choice: the chosen option in a pill with an up and down chevron, the placeholder in muted text in that pill,
 * or a dashed Add pill.
 * A click opens a list with a search row, one row per option and, with `create`, an add row for a value of no option.
 * The description of an option shows below its label.
 */
export function PillSelect({
  id,
  options,
  optionOrder,
  value,
  onValue,
  onBlur,
  disabled,
  readOnly,
  invalid,
  item,
  label,
  create,
  triggerRef,
  placeholder,
  onSearch,
}: {
  id?: string
  options: readonly PillOption[]
  optionOrder?: "source"
  value: string | null
  onValue: (value: string | null) => void
  onBlur?: () => void
  disabled?: boolean
  readOnly?: boolean
  invalid?: boolean
  /** The noun of a value, such as "engine", for the add row. */
  item: string
  /** The accessible name of the field, such as the field label. */
  label?: string
  /** Adds the search text as a value that no option has. */
  create?: boolean
  triggerRef?: Ref<HTMLButtonElement>
  /** The default of the empty value, in muted text in the pill of a chosen value, in place of Add. */
  placeholder?: string
  /** Reads the options of the search text from the server. */
  onSearch?: (search: string) => void
}) {
  const t = useT()
  const [query, setQuery] = useState("")
  const [open, setOpen] = useState(false)
  const search = useRef<HTMLInputElement>(null)
  const chosen =
    value === null || value === ""
      ? null
      : (options.find((option) => option.value === value) ?? {
          value,
          label: value,
        })
  return (
    <Combobox
      items={orderOptions(options, optionOrder)}
      value={chosen}
      onValueChange={(option) => onValue(option?.value ?? null)}
      inputValue={query}
      onInputValueChange={(next) => {
        setQuery(next)
        onSearch?.(next)
      }}
      open={open}
      onOpenChange={setOpen}
      itemToStringLabel={(option) => option.label}
      isItemEqualToValue={(option, other) => option.value === other.value}
      disabled={disabled || readOnly}
    >
      <ComboboxTrigger
        id={id}
        ref={triggerRef}
        onBlur={onBlur}
        aria-label={label}
        aria-invalid={invalid || undefined}
        data-slot="pill-select"
        className={
          chosen
            ? CHOSEN_PILL
            : placeholder
              ? cn(CHOSEN_PILL, "text-muted-foreground")
              : EMPTY_PILL
        }
      >
        {chosen || placeholder ? (
          <>
            <span
              className="min-w-0 flex-1 truncate"
              title={chosen?.label ?? placeholder}
            >
              {chosen?.label ?? placeholder}
            </span>
            <ChevronsUpDownIcon className="size-4 shrink-0 text-icon-secondary" />
          </>
        ) : (
          <span className="inline-flex items-center gap-1">
            <PlusIcon />
            {t("Add")}
          </span>
        )}
      </ComboboxTrigger>
      <ComboboxContent
        className={cn(
          "w-max max-w-[min(--spacing(96),var(--available-width))] overflow-hidden p-0",
          options.some((option) => option.description) ? "min-w-72" : "min-w-64"
        )}
        disableAnchorTracking
      >
        <ComboboxSearch
          ref={search}
          placeholder={t("Search")}
          autoFocus
          items={create || onSearch ? Infinity : options.length}
        />
        <ComboboxEmpty className="py-3">{t("No match")}</ComboboxEmpty>
        <ComboboxList className="p-1">
          {(option: PillOption) => (
            <ComboboxItem key={option.value} value={option} className="pl-8">
              {option.description ? (
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="whitespace-nowrap">{option.label}</span>
                  <span className="text-xs leading-4 whitespace-normal text-muted-foreground">
                    {option.description}
                  </span>
                </span>
              ) : (
                <span className="min-w-0 flex-1 whitespace-nowrap">
                  {option.label}
                </span>
              )}
            </ComboboxItem>
          )}
        </ComboboxList>
        {create ? (
          <ComboboxAddRow
            onClick={() => {
              if (!query.trim()) return search.current?.focus()
              onValue(query.trim())
              setQuery("")
              setOpen(false)
            }}
          >
            {query.trim() ? t("Add “{text}”", { text: query.trim() }) : t("Add {item}", { item })}
          </ComboboxAddRow>
        ) : null}
      </ComboboxContent>
    </Combobox>
  )
}
