"use client"

import NextLink from "next/link"
import type { ComponentProps } from "react"

import { localized, useI18n } from "./I18n"

/** The link of Next.js for paths without a language segment. */
export default function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const { prefix } = useI18n()
  return (
    <NextLink
      href={typeof href === "string" ? localized(prefix, href) : href}
      {...props}
    />
  )
}
