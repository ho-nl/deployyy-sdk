import { createElement, Fragment, type ReactNode } from "react"

/** The translations of one language. The key is the English text. */
export type Messages = Readonly<Record<string, string>>

export interface Translate<Key extends string> {
  (key: Key, values?: Record<string, string | number>): string
  (key: Key, values: Record<string, ReactNode>): ReactNode
  /** Translates a text that an API sends, such as an error. The key holds `{0}` and `{1}` for its numbers. */
  message: (text: string) => string
}

/** `{name}` in a text is the place of `values.name`. A text without a translation stays English. */
export function translator(messages: Messages): Translate<string> {
  function translate(key: string, values?: Record<string, string | number>): string
  function translate(key: string, values: Record<string, ReactNode>): ReactNode
  function translate(key: string, values?: Record<string, ReactNode>) {
    const text = messages[key] ?? key
    if (!values) return text
    const parts = text
      .split(/\{(\w+)\}/)
      .map((part, index) => (index % 2 ? values[part] : part))
    return parts.every((part) => typeof part === "string" || typeof part === "number")
      ? parts.join("")
      : createElement(Fragment, null, ...parts)
  }
  return Object.assign(translate, {
    message: (text: string) => {
      if (messages[text]) return messages[text]
      const numbers = text.match(/\d+/g) ?? []
      let index = 0
      const key = text.replace(/\d+/g, () => `{${index++}}`)
      return messages[key]
        ? translate(key, Object.fromEntries(numbers.entries()))
        : text
    },
  })
}
