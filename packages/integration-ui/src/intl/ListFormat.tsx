"use client"

import { Children, Fragment, type ReactNode } from "react"

import { useLocale } from "@deployyy/ui/I18n"

import { displayNames, listFormat } from "./intl.ts"

/** Joins the children as a list, such as "a, b and c"; a child can be any element. */
export function ListFormat({
  children,
  locale,
  ...options
}: Intl.ListFormatOptions & {
  children: ReactNode
  locale?: Intl.LocalesArgument
}) {
  const pageLocale = useLocale()
  const items = Children.toArray(children)
  return listFormat(options, locale ?? pageLocale)
    .formatToParts(items.map((_, index) => `${index}`))
    .map((part, index) => (
      <Fragment key={index}>
        {part.type === "literal" ? part.value : items[Number(part.value)]}
      </Fragment>
    ))
}

/** The name of a language, region, script or currency code, such as "Dutch" for `nl`. */
export function DisplayNames({
  code,
  locale,
  ...options
}: Intl.DisplayNamesOptions & {
  code: string
  locale?: Intl.LocalesArgument
}) {
  const pageLocale = useLocale()
  return <>{displayNames(options, locale ?? pageLocale).of(code)}</>
}
