"use client"

import { CheckboxGroup } from "@base-ui/react/checkbox-group"
import { useT } from "@deployyy/ui/I18n"
import { CheckIcon, PlusIcon, XIcon } from "lucide-react"
import {
  useContext,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"
import type { FieldPath, FieldValues } from "react-hook-form"

import {
  FieldLabelButton,
  FORM_CONTROL,
  FORM_LABEL,
  FormFieldLayout,
  useFormField,
  type FieldAbout,
  type FieldOption,
  type FormFieldProps,
} from "./FormFieldLayout"
import { cn } from "../lib/utils"
import { orderOptions } from "../lib/optionOrder"
import { FieldInline, FieldVariant } from "./fieldVariant"
import { PillSelect } from "../components/Pill"
import { Button } from "../components/Button"
import { Checkbox } from "../components/Checkbox"
import {
  Combobox,
  ComboboxAddRow,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxSearch,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "../components/Combobox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "../components/Field"
import { RadioGroup, RadioGroupItem } from "../components/RadioGroup"
import {
  SearchSelect,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../components/Select"
import { Slider } from "../components/Slider"
import { Switch } from "../components/Switch"
import { ToggleGroup, ToggleGroupItem } from "../components/ToggleGroup"
import { INLINE_ADD, INLINE_VALUE, PillBoolean } from "../components/Pill"

type Options = { options: readonly FieldOption[]; optionOrder?: "source" }

/** A label beside the control: the checkbox and switch layout. A switch has its label on one line with the popover of `FieldLabelButton`; a checkbox shows its description under the label. */
export function ToggleFieldLayout({
  id,
  label,
  description,
  error,
  className,
  control,
  controlFirst,
  disabled,
  marks,
}: {
  id: string
  label: ReactNode
  description?: ReactNode
  error?: { message?: string }
  className?: string
  control: ReactNode
  controlFirst: boolean
  disabled?: boolean
} & Pick<FieldAbout, "marks">) {
  // A switch after its label sits at the start of the control column, as the other fields of the form.
  if (!controlFirst)
    return (
      <Field
        orientation="form"
        data-invalid={error ? true : undefined}
        data-disabled={disabled}
        className={cn("group/form-field", className)}
      >
        <FieldLabelButton
          id={id}
          label={label}
          description={description}
          marks={marks}
          className={FORM_LABEL}
        />
        <div className={cn(FORM_CONTROL, "items-start")}>
          <div className="flex h-8 items-center">{control}</div>
          <FieldError errors={[error]} />
        </div>
      </Field>
    )
  return (
    <Field
      orientation="horizontal"
      data-invalid={error ? true : undefined}
      data-disabled={disabled}
      className={cn("group/form-field", className)}
    >
      {control}
      <FieldContent className="min-w-0">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {description ? (
          <FieldDescription>{description}</FieldDescription>
        ) : null}
        <FieldError errors={[error]} />
      </FieldContent>
    </Field>
  )
}

/** A group of choices under a legend: radio, checkbox and toggle groups. */
function GroupField({
  label,
  description,
  error,
  className,
  children,
}: {
  label: ReactNode
  description?: ReactNode
  error?: { message?: string }
  className?: string
  children: ReactNode
}) {
  return (
    <FieldSet
      data-invalid={error ? true : undefined}
      className={cn(
        "flex-row flex-wrap content-start items-start gap-x-4 gap-y-1.5",
        className
      )}
    >
      {/* A floated legend is a flex item of its fieldset. */}
      <FieldLegend
        variant="label"
        className={cn("float-left mb-0", FORM_LABEL)}
      >
        {label}
      </FieldLegend>
      <div className={cn(FORM_CONTROL, "gap-3")}>
        {children}
        {description ? (
          <FieldDescription>{description}</FieldDescription>
        ) : null}
        <FieldError errors={[error]} />
      </div>
    </FieldSet>
  )
}

/** A Base UI select; the form value is the option value or null. */
/** The options in runs of one `group`, in their order; an option without a group is a run without a heading. */
const groupsOf = (options: readonly FieldOption[]) =>
  options.reduce<[string | undefined, FieldOption[]][]>((runs, option) => {
    const last = runs.at(-1)
    if (last && last[0] === option.group) last[1].push(option)
    else runs.push([option.group, [option]])
    return runs
  }, [])

export function SelectField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> &
    Options & {
      placeholder?: string
      /** The end of the list, such as the `LoadOnScroll` of a connection. */
      listEnd?: ReactNode
      onSearch?: (search: string) => void
      searching?: boolean
      /** A line under the control, such as a link to the page that adds an option. */
      below?: ReactNode
    }
) {
  const t = useT()
  const {
    id,
    field,
    fieldState,
    rest: {
      options,
      optionOrder,
      placeholder,
      listEnd,
      onSearch,
      searching,
      below,
    },
    layout,
    clear,
  } = useFormField<T, N, typeof props>(props)
  const variant = useContext(FieldVariant)
  if (variant === "pill")
    return (
      <FormFieldLayout layout={{ ...layout, clear }}>
        <PillSelect
          id={id}
          options={options.map((option) => ({
            value: option.value,
            label: option.label,
            description: option.description,
          }))}
          optionOrder={optionOrder ?? (listEnd ? "source" : undefined)}
          value={field.value ?? null}
          onValue={field.onChange}
          onSearch={onSearch}
          placeholder={placeholder}
          onBlur={field.onBlur}
          triggerRef={field.ref}
          disabled={field.disabled}
          invalid={fieldState.invalid}
          item={
            typeof props.label === "string"
              ? props.label.toLowerCase()
              : t("value")
          }
        />
        {below}
      </FormFieldLayout>
    )
  if (onSearch || options.length >= 8)
    return (
      <FormFieldLayout layout={layout}>
        <SearchSelect
          id={id}
          className="w-full min-w-0"
          name={field.name}
          value={field.value ?? null}
          onValueChange={field.onChange}
          onBlur={field.onBlur}
          triggerRef={field.ref}
          disabled={field.disabled}
          required={props.required}
          aria-invalid={fieldState.invalid || undefined}
          placeholder={placeholder}
          onSearch={onSearch}
          searching={searching}
          listEnd={listEnd}
          groups={groupsOf(options).map(([label, items]) => ({
            label,
            items: orderOptions(items, optionOrder),
          }))}
          renderValue={(option) => (
            <>
              {option.logo ? null : option.icon}
              <span className="truncate">{option.logo ?? option.label}</span>
            </>
          )}
          renderOption={(option) => (
            <>
              {option.logo ? null : option.icon}
              <span className="grid min-w-0">
                <span>{option.logo ?? option.label}</span>
                {option.description ? (
                  <span className="text-xs text-muted-foreground">
                    {option.description}
                  </span>
                ) : null}
              </span>
            </>
          )}
        />
        {below}
      </FormFieldLayout>
    )
  return (
    <FormFieldLayout layout={layout}>
      <Select
        name={field.name}
        value={field.value ?? null}
        onValueChange={(value) => field.onChange(value)}
        inputRef={field.ref}
        disabled={field.disabled}
        required={props.required}
        items={options}
      >
        <SelectTrigger
          id={id}
          onBlur={field.onBlur}
          aria-invalid={fieldState.invalid || undefined}
          className="w-full min-w-0"
        >
          <SelectValue placeholder={placeholder}>
            {(value: unknown) => {
              const chosen = options.find((option) => option.value === value)
              return chosen ? (
                <>
                  {chosen.logo ? null : chosen.icon}
                  <span className="truncate">
                    {chosen.logo ?? chosen.label}
                  </span>
                </>
              ) : (
                <span className="text-muted-foreground">{placeholder}</span>
              )
            }}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {groupsOf(options).map(([group, items]) => {
            const rows = orderOptions(
              items,
              optionOrder ?? (listEnd ? "source" : undefined)
            ).map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.logo ? null : option.icon}
                {option.description ? (
                  <span className="flex min-w-0 flex-col">
                    <span>{option.logo ?? option.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {option.description}
                    </span>
                  </span>
                ) : (
                  (option.logo ?? option.label)
                )}
              </SelectItem>
            ))
            return group ? (
              <SelectGroup key={group}>
                <SelectLabel>{group}</SelectLabel>
                {rows}
              </SelectGroup>
            ) : (
              rows
            )
          })}
          {listEnd}
        </SelectContent>
      </Select>
      {below}
    </FormFieldLayout>
  )
}

/** A searchable select; the form value is the option value or null. */
export function ComboboxField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> &
    Options & { placeholder?: string; empty?: ReactNode }
) {
  const t = useT()
  const {
    id,
    field: { ref, ...field },
    fieldState,
    rest: { options, optionOrder, placeholder, empty = t("No match") },
    layout,
  } = useFormField<T, N, typeof props>(props)
  return (
    <FormFieldLayout layout={layout}>
      <Combobox
        name={field.name}
        items={orderOptions(options, optionOrder)}
        value={options.find((option) => option.value === field.value) ?? null}
        onValueChange={(option) => field.onChange(option?.value ?? null)}
        itemToStringLabel={(option) => option.label}
        isItemEqualToValue={(option, value) => option.value === value.value}
        disabled={field.disabled}
        required={props.required}
      >
        <ComboboxInput
          id={id}
          ref={ref}
          placeholder={placeholder}
          onBlur={field.onBlur}
          aria-invalid={fieldState.invalid || undefined}
          className="w-full"
        />
        <ComboboxContent>
          <ComboboxEmpty>{empty}</ComboboxEmpty>
          <ComboboxList>
            {(option: FieldOption) => (
              <ComboboxItem
                key={option.value}
                value={option}
                disabled={option.disabled}
              >
                {option.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </FormFieldLayout>
  )
}

/** A field without a value: muted text in a grey chip, such as "All". */
export function PlaceholderChip({ children }: { children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 w-fit items-center rounded-full bg-secondary px-3 text-sm text-muted-foreground",
        INLINE_VALUE
      )}
    >
      {children}
    </span>
  )
}

/** The chosen options as chips and an add button with a searchable checkbox list; the form value is an array of option values, and `placeholder` is the chip of the empty value. */
export function MultiComboboxField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> &
    Options & {
      placeholder?: ReactNode
      empty?: ReactNode
      footer?: ReactNode
      /** The empty, enabled field waits for an earlier choice: a disabled Add button with this reason as its tooltip. */
      unavailable?: string
      /** Lets a person add values outside `options` from the search box. */
      create?: boolean
      /** Singular noun for the add row and search placeholder when `create` is set, such as "group". */
      item?: string
    }
) {
  const t = useT()
  const {
    id,
    field: { ref, ...field },
    fieldState,
    rest: {
      options,
      optionOrder,
      placeholder,
      empty = t("No match"),
      footer,
      unavailable,
      create,
      item = "item",
    },
    layout,
  } = useFormField<T, N, typeof props>(props)
  const [query, setQuery] = useState("")
  const search = useRef<HTMLInputElement>(null)
  const values: readonly string[] = field.value ?? []
  // A chosen value stays visible: the reason applies to an empty field.
  if (unavailable && !values.length && !field.disabled)
    return (
      <FormFieldLayout layout={layout}>
        <div className="flex min-h-7 flex-wrap items-center gap-2">
          {placeholder ? (
            <PlaceholderChip>{placeholder}</PlaceholderChip>
          ) : null}
          <Button
            type="button"
            variant={placeholder ? "secondary" : "dashed"}
            size={placeholder ? "icon" : "default"}
            id={id}
            disabled
            title={unavailable}
          >
            <PlusIcon />
            {placeholder ? null : t("Add")}
          </Button>
        </div>
      </FormFieldLayout>
    )
  const extraOptions: FieldOption[] = create
    ? values
        .filter((value) => !options.some((option) => option.value === value))
        .map((value) => ({ value, label: value }))
    : []
  const allOptions = extraOptions.length
    ? [...options, ...extraOptions]
    : options
  const chosen = values.flatMap(
    (value) => allOptions.find((option) => option.value === value) ?? []
  )
  const trimmed = query.trim()
  const canCreate =
    !!create &&
    trimmed !== "" &&
    !allOptions.some(
      (option) =>
        option.value.toLowerCase() === trimmed.toLowerCase() ||
        option.label.toLowerCase() === trimmed.toLowerCase()
    )
  const addCreated = () => {
    if (!trimmed) return search.current?.focus()
    if (!values.includes(trimmed)) field.onChange([...values, trimmed])
    setQuery("")
    search.current?.focus()
  }
  return (
    <FormFieldLayout layout={layout}>
      <Combobox
        multiple
        name={field.name}
        items={orderOptions(allOptions, optionOrder)}
        value={chosen}
        onValueChange={(selected) =>
          field.onChange(selected.map((option) => option.value))
        }
        inputValue={create ? query : undefined}
        onInputValueChange={create ? setQuery : undefined}
        itemToStringLabel={(option) => option.label}
        isItemEqualToValue={(option, value) => option.value === value.value}
        disabled={field.disabled}
        required={props.required}
      >
        <div className="flex min-h-7 flex-wrap items-center gap-2 in-data-[slot=inline-pill]:min-h-0 in-data-[slot=inline-pill]:flex-nowrap in-data-[slot=inline-pill]:gap-1">
          {chosen.map((option) => (
            <span
              key={option.value}
              className={cn(
                "group/chip inline-flex h-7 items-center gap-1.5 rounded-full bg-secondary px-3 text-sm",
                !field.disabled &&
                  "hover:bg-surface-active has-focus-visible:bg-surface-active",
                INLINE_VALUE,
                "in-data-[slot=inline-pill]:hover:bg-card"
              )}
            >
              {option.icon}
              {option.label}
              {field.disabled ? null : (
                <button
                  type="button"
                  aria-label={t("Remove {label}", { label: option.label })}
                  onClick={() =>
                    field.onChange(values.filter((one) => one !== option.value))
                  }
                  className="-ml-1.5 flex h-4 w-0 items-center justify-center overflow-hidden rounded-full text-muted-foreground opacity-0 transition-[width,margin,opacity] duration-250 ease-emphasized outline-none group-hover/chip:-mr-1 group-hover/chip:ml-0 group-hover/chip:w-4 group-hover/chip:opacity-100 hover:text-foreground focus-visible:-mr-1 focus-visible:ml-0 focus-visible:w-4 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                >
                  <XIcon className="size-3.5" />
                </button>
              )}
            </span>
          ))}
          {chosen.length || !placeholder ? null : (
            <PlaceholderChip>{placeholder}</PlaceholderChip>
          )}
          {field.disabled ? null : (
            <ComboboxTrigger
              id={id}
              ref={ref}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid || undefined}
              render={
                chosen.length || placeholder ? (
                  <Button
                    variant="secondary"
                    size="icon"
                    className="in-data-[slot=inline-pill]:size-5"
                  />
                ) : (
                  <Button variant="dashed" className={INLINE_ADD} />
                )
              }
            >
              <PlusIcon />
              {chosen.length || placeholder ? null : t("Add")}
            </ComboboxTrigger>
          )}
        </div>
        <ComboboxContent
          className="w-max max-w-[min(--spacing(96),var(--available-width))] min-w-64 p-0"
          disableAnchorTracking
        >
          <ComboboxSearch
            ref={search}
            placeholder={create ? t("Search or add {item}s", { item }) : t("Search")}
            autoFocus={create}
            items={create ? Infinity : allOptions.length}
            onKeyDown={
              create
                ? (event) => {
                    if (event.key === "Enter" && canCreate) {
                      event.preventDefault()
                      addCreated()
                    }
                  }
                : undefined
            }
          />
          {canCreate ? null : (
            <ComboboxEmpty className="py-3">{empty}</ComboboxEmpty>
          )}
          <ComboboxList className="p-1">
            {(option: FieldOption) => (
              <ComboboxItem
                key={option.value}
                value={option}
                disabled={option.disabled}
                indicator="checkbox"
                className="data-selected:font-medium"
              >
                {option.icon}
                <span className="whitespace-nowrap">{option.label}</span>
              </ComboboxItem>
            )}
          </ComboboxList>
          {canCreate ? (
            <ComboboxAddRow onClick={addCreated}>
              {t("Add “{text}”", { text: trimmed })}
            </ComboboxAddRow>
          ) : null}
          {footer}
        </ComboboxContent>
      </Combobox>
    </FormFieldLayout>
  )
}

/** One checkbox; the form value is a boolean. */
export function CheckboxField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(props: FormFieldProps<T, N>) {
  const { id, field, fieldState, layout } = useFormField<T, N, typeof props>(
    props
  )
  return (
    <ToggleFieldLayout
      {...layout}
      controlFirst
      disabled={field.disabled}
      control={
        <Checkbox
          id={id}
          name={field.name}
          checked={field.value ?? false}
          onCheckedChange={(checked) => field.onChange(checked)}
          onBlur={field.onBlur}
          inputRef={field.ref}
          disabled={field.disabled}
          required={props.required}
          aria-invalid={fieldState.invalid || undefined}
        />
      }
    />
  )
}

/** One switch; the form value is a boolean. */
export function SwitchField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> & {
    /** The pill variant: the segments Off and On. Without a value, the `FieldVariant` of the form. */
    pill?: boolean
    /** The tooltip of the control, such as the reason it is disabled. */
    title?: string
    /** The switch alone, with the label as its accessible name, such as the switch of a `CardSection` title. */
    bare?: boolean
  }
) {
  const {
    id,
    field,
    fieldState,
    layout,
    rest: { pill: own, title, bare },
  } = useFormField<T, N, typeof props>(props)
  const variant = useContext(FieldVariant)
  const inline = useContext(FieldInline)
  const pill = own ?? (variant === "pill" && !inline)
  const control = (
    <Switch
      id={id}
      title={title}
      name={field.name}
      checked={field.value ?? false}
      onCheckedChange={(checked) => field.onChange(checked)}
      onBlur={field.onBlur}
      inputRef={field.ref}
      disabled={field.disabled}
      required={props.required}
      aria-label={
        bare && typeof props.label === "string" ? props.label : undefined
      }
      aria-invalid={fieldState.invalid || undefined}
      className={cn(inline && "mr-1")}
    />
  )
  if (bare) return control
  if (inline && !own)
    return <FormFieldLayout layout={layout}>{control}</FormFieldLayout>
  return (
    <ToggleFieldLayout
      {...layout}
      controlFirst={false}
      disabled={field.disabled}
      control={
        pill ? (
          <PillBoolean
            id={id}
            checked={field.value ?? false}
            onChecked={field.onChange}
            onBlur={field.onBlur}
            disabled={field.disabled}
            title={title}
          />
        ) : (
          control
        )
      }
    />
  )
}

/** The value of the `all` option of a checkbox group: no form value holds it. */
const ALL = "*"

/**
 * Several checkboxes under one legend; the form value is an array of option values. `all` is a first
 * checkbox for every option: checked while the value is empty, and a check of it empties the value.
 */
export function CheckboxGroupField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> & Options & { all?: Omit<FieldOption, "value"> }
) {
  const {
    id,
    field,
    fieldState,
    rest: { options: listed, all },
    layout,
  } = useFormField<T, N, typeof props>(props)
  const value: string[] = field.value ?? []
  const shown = all && value.length === 0 ? [ALL] : value
  const options = all ? [{ ...all, value: ALL }, ...listed] : listed
  return (
    <GroupField {...layout}>
      <CheckboxGroup
        value={shown}
        onValueChange={(next) =>
          field.onChange(
            next.includes(ALL) && !shown.includes(ALL)
              ? []
              : next.filter((one) => one !== ALL)
          )
        }
        disabled={field.disabled}
        className="flex flex-col gap-3"
      >
        {options.map((option, index) => (
          <Field
            key={option.value}
            orientation="horizontal"
            data-disabled={option.disabled || field.disabled}
          >
            <Checkbox
              id={`${id}-${option.value}`}
              value={option.value}
              disabled={option.disabled}
              onBlur={field.onBlur}
              inputRef={index === 0 ? field.ref : undefined}
              aria-invalid={fieldState.invalid || undefined}
            />
            {option.logo ? null : option.icon}
            <FieldContent>
              <FieldLabel htmlFor={`${id}-${option.value}`}>
                {option.logo ?? option.label}
              </FieldLabel>
              {option.description ? (
                <FieldDescription>{option.description}</FieldDescription>
              ) : null}
            </FieldContent>
          </Field>
        ))}
      </CheckboxGroup>
    </GroupField>
  )
}

/** Radio buttons under one legend; the form value is the option value or null. */
export function RadioGroupField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(props: FormFieldProps<T, N> & Options) {
  const {
    id,
    field,
    fieldState,
    rest: { options },
    layout,
  } = useFormField<T, N, typeof props>(props)
  return (
    <GroupField {...layout}>
      <RadioGroup
        name={field.name}
        value={field.value ?? null}
        onValueChange={(value) => field.onChange(value)}
        inputRef={field.ref}
        disabled={field.disabled}
        required={props.required}
      >
        {options.map((option) => (
          <Field
            key={option.value}
            orientation="horizontal"
            data-disabled={option.disabled || field.disabled}
          >
            <RadioGroupItem
              id={`${id}-${option.value}`}
              value={option.value}
              disabled={option.disabled}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid || undefined}
            />
            {option.logo ? null : option.icon}
            <FieldContent>
              <FieldLabel htmlFor={`${id}-${option.value}`}>
                {option.logo ?? option.label}
              </FieldLabel>
              {option.description ? (
                <FieldDescription>{option.description}</FieldDescription>
              ) : null}
            </FieldContent>
          </Field>
        ))}
      </RadioGroup>
    </GroupField>
  )
}

/** Radio choices as a wrapping row of 36px tiles. The label is the tooltip and the accessible name. The chosen tile has the primary ring. */
export function TileChoiceField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(props: FormFieldProps<T, N> & Options) {
  const {
    id,
    field,
    fieldState,
    rest: { options },
    layout,
  } = useFormField<T, N, typeof props>(props)
  return (
    <GroupField {...layout}>
      <RadioGroup
        name={field.name}
        value={field.value ?? null}
        onValueChange={(value) => field.onChange(value)}
        inputRef={field.ref}
        disabled={field.disabled}
        required={props.required}
        className="flex flex-wrap gap-2"
      >
        {options.map((option) => (
          <label
            key={option.value}
            htmlFor={`${id}-${option.value}`}
            title={typeof option.label === "string" ? option.label : undefined}
            data-disabled={option.disabled || field.disabled || undefined}
            className="group/tile flex cursor-default select-none data-disabled:pointer-events-none data-disabled:opacity-50"
          >
            <span className="flex rounded-element ring-offset-2 ring-offset-card group-has-focus-visible/tile:ring-2 group-has-focus-visible/tile:ring-ring group-has-data-checked/tile:ring-2 group-has-data-checked/tile:ring-primary">
              {option.icon}
            </span>
            {/* `RadioGroupItem` keeps its size against `sr-only`, so the radio sits in the hidden span. */}
            <span className="sr-only">
              {option.label}
              <RadioGroupItem
                id={`${id}-${option.value}`}
                value={option.value}
                disabled={option.disabled}
                onBlur={field.onBlur}
                aria-invalid={fieldState.invalid || undefined}
              />
            </span>
          </label>
        ))}
      </RadioGroup>
    </GroupField>
  )
}

/** One option per compact row, in the style of a menu item: for a long list. The chosen row has a check. */
export function ChoiceListField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(props: FormFieldProps<T, N> & Options) {
  const {
    id,
    field,
    fieldState,
    rest: { options },
    layout,
  } = useFormField<T, N, typeof props>(props)
  return (
    <GroupField {...layout}>
      <RadioGroup
        name={field.name}
        value={field.value ?? null}
        onValueChange={(value) => field.onChange(value)}
        inputRef={field.ref}
        disabled={field.disabled}
        required={props.required}
        className="gap-0.5"
      >
        {options.map((option) => (
          <label
            key={option.value}
            htmlFor={`${id}-${option.value}`}
            data-disabled={option.disabled || field.disabled || undefined}
            className="flex cursor-default items-center gap-2 rounded-option px-2 py-1.5 text-sm select-none hover:bg-accent hover:text-accent-foreground has-focus-visible:bg-accent data-disabled:pointer-events-none data-disabled:opacity-50"
          >
            {option.logo ? null : option.icon}
            <span className="min-w-0 flex-1 truncate">
              {option.logo ?? option.label}
            </span>
            {option.description ? (
              <span className="truncate text-xs text-muted-foreground">
                {option.description}
              </span>
            ) : null}
            <RadioGroupItem
              id={`${id}-${option.value}`}
              value={option.value}
              disabled={option.disabled}
              onBlur={field.onBlur}
              aria-invalid={fieldState.invalid || undefined}
              className="sr-only"
            />
            {field.value === option.value ? (
              <CheckIcon className="size-4 shrink-0" />
            ) : null}
          </label>
        ))}
      </RadioGroup>
    </GroupField>
  )
}

/** Toggle buttons in a row; the form value is one option value or null, or with `multiple` an array. */
export function ToggleGroupField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> &
    Options & {
      multiple?: boolean
    }
) {
  const {
    field: { ref, ...field },
    rest: { options, multiple = false },
    layout,
  } = useFormField<T, N, typeof props>(props)
  const value: readonly string[] = multiple
    ? (field.value ?? [])
    : field.value == null
      ? []
      : [field.value]
  return (
    <FormFieldLayout layout={layout}>
      <ToggleGroup
        ref={ref}
        multiple={multiple}
        value={[...value]}
        onValueChange={(next: string[]) =>
          field.onChange(multiple ? next : (next[0] ?? null))
        }
        disabled={field.disabled}
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            title={option.title}
            aria-label={option.icon ? option.label : undefined}
            onBlur={field.onBlur}
          >
            {option.icon ?? option.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </FormFieldLayout>
  )
}

/** A slider; the form value is a number, or an array of numbers for a range. */
export function SliderField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> &
    Pick<
      ComponentProps<typeof Slider>,
      "min" | "max" | "step" | "minStepsBetweenValues" | "format"
    >
) {
  const {
    id,
    field: { ref, ...field },
    rest: slider,
    layout,
  } = useFormField<T, N, typeof props>(props)
  return (
    <FormFieldLayout layout={layout}>
      <Slider
        {...slider}
        id={id}
        name={field.name}
        value={field.value}
        onValueChange={(value) => field.onChange(value)}
        onValueCommitted={() => field.onBlur()}
        disabled={field.disabled}
        ref={ref}
      />
    </FormFieldLayout>
  )
}
