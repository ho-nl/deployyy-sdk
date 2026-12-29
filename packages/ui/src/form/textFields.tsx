"use client"

import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field"
import { useT } from "@deployyy/ui/I18n"
import { EyeIcon, EyeOffIcon, MinusIcon, PlusIcon } from "lucide-react"
import {
  useContext,
  useState,
  type ChangeEvent,
  type ComponentProps,
  type ReactNode,
} from "react"
import { get, type FieldPath, type FieldValues } from "react-hook-form"

import {
  FormFieldLayout,
  useFormField,
  type FormFieldProps,
} from "./FormFieldLayout"
import { Input } from "../components/Input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "../components/InputGroup"
import { FieldVariant } from "./fieldVariant"
import { EMPTY_PILL, Pill, PillTextarea, PillValue } from "../components/Pill"
import { SecretPill } from "../components/SecretPill"
import { TemplateInput } from "../components/TemplateInput"
import type { TemplateName } from "../components/TemplateInput"
import { Textarea } from "../components/Textarea"
import { cn } from "../lib/utils"

type InputProps = Omit<
  ComponentProps<"input">,
  "name" | "value" | "defaultValue" | "onChange" | "onBlur" | "disabled" | "id"
>

export const EMAIL_PATTERN = {
  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  message: "Enter an email address, such as name@example.com",
}

/** A text input, or a `PillValue` in a form of `FieldVariant` "pill", with the prefix and the suffix in the pill and the count beside the pill. */
export function TextField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> &
    InputProps & {
      /** Changes the text while a person types, such as to lowercase. */
      normalize?: (value: string) => string
      /** Fixed text before the value, such as a host. */
      prefix?: string
      /** Fixed text after the value, such as a domain. */
      suffix?: string
      /** Shows the length and `maxLength` at the end of the field. */
      showCharacterCount?: boolean
      /** A button at the end of the field, such as a copy button. */
      action?: ReactNode
      /** `$` opens a list of these names at the cursor; a pick inserts `${NAME}`. */
      names?: readonly TemplateName[]
    }
) {
  const {
    id,
    field,
    fieldState,
    rest: {
      normalize,
      prefix,
      suffix,
      showCharacterCount,
      action,
      names,
      ...input
    },
    layout,
    clear,
  } = useFormField<T, N, typeof props>(props)
  const pill = useContext(FieldVariant) === "pill"
  const value = String(field.value ?? "")
  const count =
    showCharacterCount && input.maxLength
      ? `${value.length}/${input.maxLength}`
      : undefined
  const overLimit =
    showCharacterCount &&
    input.maxLength !== undefined &&
    value.length > input.maxLength
  if (pill)
    return (
      <FormFieldLayout layout={{ ...layout, clear }}>
        <div className="flex min-w-0 items-center gap-1">
          <PillValue
            id={id}
            kind="text"
            prefix={prefix}
            suffix={suffix}
            name={field.name}
            value={value}
            onValue={(next) =>
              field.onChange(normalize ? normalize(next) : next)
            }
            onBlur={field.onBlur}
            inputRef={field.ref}
            names={names}
            placeholder={input.placeholder}
            disabled={field.disabled}
            readOnly={input.readOnly}
            aria-required={props.required || undefined}
            aria-invalid={fieldState.invalid || undefined}
          />
          {count ? (
            <span
              className={cn(
                "shrink-0 tabular-nums",
                overLimit ? "text-destructive" : "text-muted-foreground"
              )}
            >
              {count}
            </span>
          ) : null}
          {action}
        </div>
      </FormFieldLayout>
    )
  const control = {
    ...input,
    ...field,
    id,
    value,
    onChange: (event: ChangeEvent<HTMLInputElement>) =>
      field.onChange(
        normalize ? normalize(event.target.value) : event.target.value
      ),
    "aria-required": props.required || undefined,
    "aria-invalid": fieldState.invalid || undefined,
  }
  const grouped = !!(prefix || suffix || count || action)
  const boxClass = suffix
    ? cn(
        "[field-sizing:content] w-auto min-w-[2px] flex-none pr-0",
        prefix ? "pl-0.5" : "pl-0"
      )
    : cn("min-w-0 flex-1 pr-0", prefix ? "pl-0.5" : "pl-0")
  const box = names ? (
    <TemplateInput
      {...control}
      variant={grouped ? "group" : "input"}
      names={names}
      onValue={(next) => field.onChange(normalize ? normalize(next) : next)}
      className={grouped ? boxClass : undefined}
    />
  ) : grouped ? (
    <InputGroupInput {...control} className={boxClass} />
  ) : (
    <Input {...control} />
  )
  const affix = cn(
    "shrink-0 text-base text-muted-foreground select-none md:text-sm",
    field.disabled && "text-disabled-foreground"
  )
  return (
    <FormFieldLayout layout={layout}>
      {grouped ? (
        <InputGroup>
          <div
            className={cn(
              "flex min-w-0 flex-1 [scrollbar-width:none] items-center overflow-x-auto pl-3 [&::-webkit-scrollbar]:hidden",
              !field.disabled && !input.readOnly && "cursor-text",
              count || action ? "pr-1.5" : "pr-3"
            )}
            onClick={(event) => {
              if (field.disabled || input.readOnly) return
              if (
                event.target instanceof Element &&
                event.target.closest("input, button")
              )
                return
              event.currentTarget.querySelector("input")?.focus()
            }}
          >
            {prefix ? <span className={affix}>{prefix}</span> : null}
            {box}
            {suffix ? <span className={affix}>{suffix}</span> : null}
          </div>
          {count || action ? (
            <InputGroupAddon align="inline-end">
              {count ? (
                <InputGroupText
                  className={cn(
                    "tabular-nums",
                    overLimit && "text-destructive"
                  )}
                >
                  {count}
                </InputGroupText>
              ) : null}
              {action}
            </InputGroupAddon>
          ) : null}
        </InputGroup>
      ) : (
        box
      )}
    </FormFieldLayout>
  )
}

export function EmailField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>({ rules, ...props }: FormFieldProps<T, N> & InputProps) {
  return (
    <TextField
      type="email"
      autoComplete="email"
      spellCheck={false}
      {...props}
      rules={{
        pattern: EMAIL_PATTERN,
        ...rules,
      }}
    />
  )
}

export function TelephoneField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(props: FormFieldProps<T, N> & InputProps) {
  return <TextField type="tel" autoComplete="tel" inputMode="tel" {...props} />
}

export function PasswordField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> &
    InputProps & {
      /** A button on the right of the input or after the pill. */
      action?: ReactNode
      /** The pill variant: "+ Add" while empty, and the value with the eye in one pill while a person types. */
      pill?: boolean
      /** A password is stored: the empty pill field shows dots in place of "+ Add". */
      stored?: boolean
    }
) {
  const t = useT()
  const {
    id,
    field,
    fieldState,
    rest: { action, pill, stored, ...input },
    layout,
  } = useFormField<T, N, typeof props>(props)
  const [visible, setVisible] = useState(false)
  const [editing, setEditing] = useState(false)
  if (pill)
    return (
      <FormFieldLayout layout={layout}>
        <div className="flex min-w-0 items-center gap-1">
          {(field.value ?? "") !== "" || editing ? (
            <Pill
              id={id}
              kind="password"
              type={visible ? "text" : "password"}
              name={field.name}
              value={field.value ?? ""}
              onValue={field.onChange}
              onBlur={() => {
                setEditing(false)
                field.onBlur()
              }}
              inputRef={field.ref}
              autoFocus={editing}
              autoComplete={input.autoComplete ?? "current-password"}
              placeholder={input.placeholder}
              disabled={field.disabled}
              aria-required={props.required || undefined}
              aria-invalid={fieldState.invalid || undefined}
              className="w-fit"
              end={
                <button
                  type="button"
                  aria-label={visible ? t("Hide password") : t("Show password")}
                  aria-pressed={visible}
                  disabled={field.disabled}
                  className="flex size-6 shrink-0 items-center justify-center rounded-full text-icon-secondary outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => setVisible(!visible)}
                >
                  {visible ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              }
            />
          ) : stored ? (
            <SecretPill
              id={id}
              label={typeof props.label === "string" ? props.label : t("Password")}
              disabled={field.disabled}
              onEdit={() => setEditing(true)}
            />
          ) : (
            <button
              type="button"
              id={id}
              disabled={field.disabled}
              aria-invalid={fieldState.invalid || undefined}
              className={EMPTY_PILL}
              onClick={() => setEditing(true)}
            >
              <PlusIcon />
              {t("Add")}
            </button>
          )}
          {action}
        </div>
      </FormFieldLayout>
    )
  const group = (
    <InputGroup>
      <InputGroupInput
        autoComplete="current-password"
        spellCheck={false}
        {...input}
        {...field}
        id={id}
        type={visible ? "text" : "password"}
        value={field.value ?? ""}
        aria-required={props.required || undefined}
        aria-invalid={fieldState.invalid || undefined}
      />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-xs"
          aria-label={visible ? t("Hide password") : t("Show password")}
          aria-pressed={visible}
          disabled={field.disabled}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
  return (
    <FormFieldLayout layout={layout}>
      {action ? (
        <div className="flex items-center gap-2">
          {group}
          {action}
        </div>
      ) : (
        group
      )}
    </FormFieldLayout>
  )
}

/** A second password field that must equal the field at `passwordName`; give that field `rules.deps` on this name. */
export function PasswordRepeatField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>({
  passwordName,
  rules,
  ...props
}: FormFieldProps<T, N> & InputProps & { passwordName: FieldPath<T> }) {
  const t = useT()
  const validate = rules?.validate
  return (
    <PasswordField
      autoComplete="new-password"
      {...props}
      rules={{
        ...rules,
        validate: {
          ...(typeof validate === "function" ? { rule: validate } : validate),
          repeat: (value, values) =>
            value === get(values, passwordName) || t("The passwords differ"),
        },
      }}
    />
  )
}

export function TextareaField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> &
    Omit<
      ComponentProps<"textarea">,
      | "name"
      | "value"
      | "defaultValue"
      | "onChange"
      | "onBlur"
      | "disabled"
      | "id"
    > & {
      /** The pill variant, `PillTextarea`. */
      pill?: boolean
      /** Renders monospace text in `PillTextarea`. */
      mono?: boolean
      /** Stores an empty value as null so the field falls back to its default. */
      nullable?: boolean
    }
) {
  const {
    id,
    field,
    fieldState,
    rest: { pill: pillProp, mono, nullable, ...textarea },
    layout,
    clear,
  } = useFormField<T, N, typeof props>(props)
  const pill = pillProp ?? useContext(FieldVariant) === "pill"
  return (
    <FormFieldLayout layout={{ ...layout, clear: pill ? clear : undefined }}>
      {pill ? (
        <PillTextarea
          id={id}
          textareaRef={field.ref}
          name={field.name}
          value={field.value ?? ""}
          onValue={(next) =>
            field.onChange(nullable && next === "" ? null : next)
          }
          onBlur={field.onBlur}
          disabled={field.disabled}
          readOnly={textarea.readOnly}
          placeholder={textarea.placeholder}
          maxLength={textarea.maxLength}
          spellCheck={textarea.spellCheck}
          mono={mono}
          aria-required={props.required || undefined}
          aria-invalid={fieldState.invalid || undefined}
        />
      ) : (
        <Textarea
          {...textarea}
          {...field}
          id={id}
          value={field.value ?? ""}
          aria-required={props.required || undefined}
          aria-invalid={fieldState.invalid || undefined}
        />
      )}
    </FormFieldLayout>
  )
}

/** A number with decrement and increment buttons, or a number pill in a form of `FieldVariant` "pill"; the form value is a number or null. */
export function NumberField<
  T extends FieldValues,
  N extends FieldPath<T> = FieldPath<T>,
>(
  props: FormFieldProps<T, N> &
    Pick<
      NumberFieldPrimitive.Root.Props,
      "min" | "max" | "step" | "smallStep" | "largeStep" | "format" | "locale"
    > & {
      placeholder?: string
      /** Fixed text before the value, such as a currency. */
      prefix?: string
      /** Fixed text after the value, such as a unit. */
      suffix?: string
    }
) {
  const t = useT()
  const {
    id,
    field,
    fieldState,
    rest: {
      min,
      max,
      step,
      smallStep,
      largeStep,
      format,
      locale,
      placeholder,
      prefix,
      suffix,
    },
    layout,
    clear,
  } = useFormField<T, N, typeof props>(props)
  const pill = useContext(FieldVariant) === "pill"
  if (pill)
    return (
      <FormFieldLayout layout={{ ...layout, clear }}>
        <NumberFieldPrimitive.Root
          id={id}
          name={field.name}
          value={field.value ?? null}
          onValueChange={(value) => field.onChange(value)}
          inputRef={field.ref}
          disabled={field.disabled}
          aria-required={props.required || undefined}
          min={min}
          max={max}
          step={step}
          smallStep={smallStep}
          largeStep={largeStep}
          format={format}
          locale={locale}
        >
          <NumberFieldPrimitive.Group
            data-slot="pill"
            data-empty={field.value == null || undefined}
            data-invalid={fieldState.invalid || undefined}
            className={cn(
              "group/pill relative inline-flex h-7 w-fit max-w-full min-w-0 items-center gap-1 rounded-full bg-secondary text-sm transition-[background-color,box-shadow]",
              field.disabled ? "px-3" : "px-1",
              "focus-within:bg-card focus-within:shadow-input-focus",
              "data-empty:bg-transparent data-empty:shadow-input",
              "has-disabled:text-disabled-foreground has-disabled:opacity-70 data-invalid:shadow-input-critical",
              "in-data-[slot=inline-pill]:h-5 in-data-[slot=inline-pill]:gap-0.5 in-data-[slot=inline-pill]:bg-card in-data-[slot=inline-pill]:shadow-segment in-data-[slot=inline-pill]:focus-within:bg-transparent! in-data-[slot=inline-pill]:focus-within:shadow-none!",
              field.disabled
                ? "in-data-[slot=inline-pill]:px-2"
                : "in-data-[slot=inline-pill]:px-0.5"
            )}
          >
            {field.disabled ? null : (
              <NumberFieldPrimitive.Decrement
                aria-label={t("Decrease")}
                className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-icon-secondary transition-colors outline-none hover:bg-surface-active hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-30 in-data-[slot=inline-pill]:size-4 [&_svg]:size-3"
              >
                <MinusIcon />
              </NumberFieldPrimitive.Decrement>
            )}
            {prefix ? (
              <span className="shrink-0 text-muted-foreground">{prefix}</span>
            ) : null}
            <NumberFieldPrimitive.Input
              placeholder={placeholder}
              aria-invalid={fieldState.invalid || undefined}
              onBlur={field.onBlur}
              className="[field-sizing:content] max-w-28 min-w-[2ch] bg-transparent text-center tabular-nums outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed"
            />
            {suffix ? (
              <span className="shrink-0 text-muted-foreground">{suffix}</span>
            ) : null}
            {field.disabled ? null : (
              <NumberFieldPrimitive.Increment
                aria-label={t("Increase")}
                className="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-icon-secondary transition-colors outline-none hover:bg-surface-active hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-30 in-data-[slot=inline-pill]:size-4 [&_svg]:size-3"
              >
                <PlusIcon />
              </NumberFieldPrimitive.Increment>
            )}
          </NumberFieldPrimitive.Group>
        </NumberFieldPrimitive.Root>
      </FormFieldLayout>
    )
  return (
    <FormFieldLayout layout={layout}>
      <NumberFieldPrimitive.Root
        id={id}
        name={field.name}
        value={field.value ?? null}
        onValueChange={(value) => field.onChange(value)}
        inputRef={field.ref}
        disabled={field.disabled}
        aria-required={props.required || undefined}
        min={min}
        max={max}
        step={step}
        smallStep={smallStep}
        largeStep={largeStep}
        format={format}
        locale={locale}
      >
        <NumberFieldPrimitive.Group render={<InputGroup />}>
          <InputGroupAddon align="inline-start">
            <NumberFieldPrimitive.Decrement
              render={<InputGroupButton size="icon-xs" aria-label={t("Decrease")} />}
            >
              <MinusIcon />
            </NumberFieldPrimitive.Decrement>
            {prefix ? <InputGroupText>{prefix}</InputGroupText> : null}
          </InputGroupAddon>
          <NumberFieldPrimitive.Input
            render={
              <InputGroupInput
                className="text-center tabular-nums"
                placeholder={placeholder}
                aria-invalid={fieldState.invalid || undefined}
              />
            }
            onBlur={field.onBlur}
          />
          <InputGroupAddon align="inline-end">
            {suffix ? <InputGroupText>{suffix}</InputGroupText> : null}
            <NumberFieldPrimitive.Increment
              render={<InputGroupButton size="icon-xs" aria-label={t("Increase")} />}
            >
              <PlusIcon />
            </NumberFieldPrimitive.Increment>
          </InputGroupAddon>
        </NumberFieldPrimitive.Group>
      </NumberFieldPrimitive.Root>
    </FormFieldLayout>
  )
}
