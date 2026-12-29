"use client"

import { VariableKey } from "./VariableKey"
import { passwordManagerProps } from "../lib/passwordManagerProps"
import {
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FocusEvent,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type Ref,
  type SyntheticEvent,
} from "react"
import getCaretCoordinates from "textarea-caret"

import { Input } from "./Input"
import { InputGroupInput } from "./InputGroup"
import { Popover, PopoverContent } from "./Popover"
import { Textarea } from "./Textarea"
import { ScrollArea } from "./ScrollArea"
import { cn } from "../lib/utils"
import { useT } from "@deployyy/ui/I18n"

/** The `$`, `${` or `${PART` before the cursor; `\${` is a literal. */
const TOKEN = /(?<!\\)\$(\{?)([A-Za-z0-9_]*)$/
/** The rest of the name after the cursor, with the `}` of a `${`. */
const REST = /^([A-Za-z0-9_]*)(\}?)/

type Box = HTMLInputElement | HTMLTextAreaElement
/** A name that a template reads as `${NAME}`, with the note of its variable, its value and who gives the value. */
export type TemplateName = {
  readonly name: string
  readonly note?: string | null
  readonly value?: string | null
  readonly source?: string
}
/** The props of the input or textarea of a `TemplateInput`. */
export type TemplateInputProps = Omit<
  HTMLAttributes<Box>,
  "onChange" | "onBlur" | "defaultValue" | "children"
> &
  Pick<
    InputHTMLAttributes<Box>,
    | "name"
    | "placeholder"
    | "maxLength"
    | "autoComplete"
    | "readOnly"
    | "required"
    | "disabled"
    | "autoFocus"
  > & { rows?: number }

/**
 * A text input whose `$` opens a list of `names` at the cursor; a pick inserts `${NAME}`. `textarea` is a textarea,
 * `plain` an unstyled input, such as the input of a pill, and `group` the input of an `InputGroup`.
 */
export function TemplateInput({
  value,
  onValue,
  onBlur,
  names,
  variant = "input",
  ref,
  ...control
}: {
  value: string
  onValue: (value: string) => void
  onBlur?: () => void
  names: readonly TemplateName[]
  variant?: "input" | "textarea" | "plain" | "group"
  ref?: Ref<Box>
} & TemplateInputProps) {
  const t = useT()
  const element = useRef<Box | null>(null)
  const list = useId()
  const [token, setToken] = useState<{
    start: number
    end: number
    query: string
  } | null>(null)
  const [active, setActive] = useState(0)
  const matches = token
    ? names.filter(({ name }) => name.toLowerCase().includes(token.query))
    : []
  const open = matches.length > 0
  const current = Math.min(active, matches.length - 1)
  const start = token?.start
  const anchor = useMemo(
    () => ({
      get contextElement() {
        return element.current ?? undefined
      },
      getBoundingClientRect: () => {
        const box = element.current
        if (!box || start === undefined) return new DOMRect()
        const caret = getCaretCoordinates(box, start)
        const rect = box.getBoundingClientRect()
        return new DOMRect(
          rect.left + caret.left - box.scrollLeft,
          rect.top + caret.top - box.scrollTop,
          0,
          caret.height
        )
      },
    }),
    [start]
  )

  const track = (box: Box) => {
    const at = box.selectionStart ?? 0
    const match =
      at === box.selectionEnd ? TOKEN.exec(box.value.slice(0, at)) : null
    if (!match) {
      setToken(null)
      setActive(0)
      return
    }
    const [, brace, part] = match
    // A cursor inside a reference covers the whole reference: a pick replaces it.
    const [rest, tail, close] = REST.exec(box.value.slice(at)) ?? ["", "", ""]
    const query = part.toLowerCase()
    setToken({
      start: match.index,
      end: at + (brace && close ? rest.length : tail.length),
      query,
    })
    const current = names
      .filter(({ name }) => name.toLowerCase().includes(query))
      .findIndex(({ name }) => name === part + tail)
    setActive(Math.max(current, 0))
  }
  const insert = (name: string) => {
    const box = element.current
    if (!box || !token) return
    const text = "${" + name + "}"
    const at = token.start + text.length
    onValue(box.value.slice(0, token.start) + text + box.value.slice(token.end))
    setToken(null)
    requestAnimationFrame(() => box.setSelectionRange(at, at))
  }

  const props = {
    ...control,
    value,
    role: "combobox",
    "aria-autocomplete": "list",
    "aria-expanded": open,
    "aria-controls": open ? list : undefined,
    "aria-activedescendant": open ? `${list}-${current}` : undefined,
    onChange: (event: ChangeEvent<Box>) => {
      onValue(event.target.value)
      track(event.target)
    },
    onSelect: (event: SyntheticEvent<Box>) => track(event.currentTarget),
    onFocus: (event: FocusEvent<Box>) => track(event.currentTarget),
    onBlur: () => {
      setToken(null)
      onBlur?.()
    },
    onKeyDown: (event: KeyboardEvent<Box>) => {
      if (!open || event.nativeEvent.isComposing) {
        control.onKeyDown?.(event)
        return
      }
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault()
        const step = event.key === "ArrowDown" ? 1 : -1
        setActive((current + step + matches.length) % matches.length)
      } else if (
        event.key === "Enter" ||
        (event.key === "Tab" && !event.shiftKey)
      ) {
        event.preventDefault()
        insert(matches[current].name)
      } else if (event.key === "Escape") {
        event.preventDefault()
        event.stopPropagation()
        setToken(null)
      }
    },
  } as const
  const bind = (box: Box | null) => {
    element.current = box
    if (typeof ref === "function") ref(box)
    else if (ref) ref.current = box
  }
  return (
    <>
      {variant === "textarea" ? (
        <Textarea {...props} ref={bind} />
      ) : variant === "plain" ? (
        <input
          {...passwordManagerProps(control.autoComplete)}
          {...props}
          ref={bind}
        />
      ) : variant === "group" ? (
        <InputGroupInput {...props} ref={bind} />
      ) : (
        <Input {...props} ref={bind} />
      )}
      <Popover
        open={open}
        onOpenChange={(next, { event }) => {
          if (!next && event.target !== element.current) setToken(null)
        }}
      >
        <PopoverContent
          anchor={anchor}
          align="start"
          collisionPadding={8}
          initialFocus={false}
          finalFocus={false}
          className="flex max-h-60 w-max max-w-[min(28rem,calc(100vw-1rem))] min-w-52 flex-col gap-0 overflow-hidden p-0"
          onMouseDown={(event) => event.preventDefault()}
        >
          <ScrollArea className="min-h-0" viewportClassName="p-1.5">
            <div id={list} role="listbox" aria-label={t("Variables")}>
              {matches.map(({ name, note, value, source }, index) => (
                <div
                  key={name}
                  id={`${list}-${index}`}
                  role="option"
                  aria-selected={index === current}
                  // The popover mounts after the open: the active option scrolls itself into view.
                  ref={
                    index === current
                      ? (option) => option?.scrollIntoView({ block: "nearest" })
                      : undefined
                  }
                  onMouseEnter={() => setActive(index)}
                  onClick={() => insert(name)}
                  className={cn(
                    "flex min-h-8 cursor-default flex-col justify-center rounded-option px-2 py-1",
                    index === current && "bg-accent"
                  )}
                >
                  <VariableKey>{name}</VariableKey>
                  {value || source ? (
                    <span className="truncate text-muted-foreground">
                      {[source, value].filter(Boolean).join(" · ")}
                    </span>
                  ) : null}
                  {note ? (
                    <span className="line-clamp-2 text-muted-foreground">
                      {note}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </ScrollArea>
        </PopoverContent>
      </Popover>
    </>
  )
}
