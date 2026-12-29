"use client"

import {
  usePathname as useNextPathname,
  useRouter as useNextRouter,
} from "next/navigation"
import { createContext, use, useMemo, type ReactNode } from "react"

import { LOCALE } from "../lib/intl"
import { translator, type Messages, type Translate } from "../lib/translate"
import type nl from "../messages/nl"

export type Language = {
  /** The first segment of each URL in this language. */
  code: string
  /** The locale of dates and numbers, such as `nl-NL`. */
  locale: string
  /** The name of the language in that language. */
  name: string
}

const I18nContext = createContext<{
  locale: string
  /** The language segment of the URL, such as `/nl`. */
  prefix: string
  languages: readonly Language[]
  t: Translate<string>
}>({ locale: LOCALE, prefix: "", languages: [], t: translator({}) })

/** The language of the page. An app without this provider is English and has no language in its URLs. */
export function I18nProvider({
  language,
  languages,
  messages,
  children,
}: {
  language: Language
  languages: readonly Language[]
  messages: Messages
  children: ReactNode
}) {
  const value = useMemo(
    () => ({
      locale: language.locale,
      prefix: `/${language.code}`,
      languages,
      t: translator(messages),
    }),
    [language, languages, messages]
  )
  return <I18nContext value={value}>{children}</I18nContext>
}

export const useI18n = () => use(I18nContext)

export const useLocale = () => useI18n().locale

/** An app calls this hook with the keys of its own messages. */
export const useTranslate = <Key extends string>(): Translate<Key> => useI18n().t

export type Message = keyof typeof nl

export const useT = useTranslate<Message>

/** Adds the language segment to a path of the app. */
export const localized = (prefix: string, href: string) =>
  /^\/(?!\/|api\/)/.test(href)
    ? `${prefix}${href === "/" && prefix ? "" : href}`
    : href

/** The path without its language segment, to compare with the paths of the app. */
export function usePathname() {
  const { prefix } = useI18n()
  const pathname = useNextPathname()
  return prefix && `${pathname}/`.startsWith(`${prefix}/`)
    ? pathname.slice(prefix.length) || "/"
    : pathname
}

/** The router of Next.js for paths without a language segment. */
export function useRouter() {
  const { prefix } = useI18n()
  const router = useNextRouter()
  return useMemo(
    (): typeof router => ({
      ...router,
      push: (href, options) => router.push(localized(prefix, href), options),
      replace: (href, options) => router.replace(localized(prefix, href), options),
      prefetch: (href, options) => router.prefetch(localized(prefix, href), options),
    }),
    [prefix, router]
  )
}
