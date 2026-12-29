"use client"

import { useEffect, useRef, type ReactNode } from "react"
import type { PageForm } from "@deployyy/relay/form"
import { useFormState, type FieldValues } from "react-hook-form"
import type { MutationParameters } from "relay-runtime"

import { Button } from "@deployyy/ui/Button"
import { useT } from "@deployyy/ui/I18n"
import { holdNavigation } from "./navigationGuard.ts"
import { shake } from "./shake.ts"

/**
 * The save bar of a page form with unsaved changes, copied verbatim from Deployyy Console:
 * a floating black pill bar centered in the header row with "Unsaved changes", translucent
 * Discard, and crisp white submit button in `children`.
 */
export function SaveBar<T extends FieldValues>({
  form,
  guard = true,
  children,
}: {
  form: Pick<PageForm<MutationParameters, T>, "control" | "discard">
  /** False shows the bar without the guard, such as in a preview. */
  guard?: boolean
  children: ReactNode
}) {
  const t = useT()
  const bar = useRef<HTMLDivElement>(null)
  const { isSubmitting } = useFormState({ control: form.control })
  useEffect(
    () => (guard ? holdNavigation(() => shake(bar.current)) : undefined),
    [guard]
  )
  return (
    <div
      ref={bar}
      role="region"
      aria-label={t("Unsaved changes")}
      data-testid="save-bar"
      // Exact measures of Deployyy Console's SaveBar: a black pill, translucent Discard, white Save.
      className="flex min-h-9 items-center gap-5 rounded-full bg-[rgb(10,10,10)] py-1 pr-1 pl-3 text-[13px] font-medium text-[rgb(238,238,238)] shadow-save-bar sm:absolute sm:left-1/2 sm:-translate-x-1/2 [&_button]:h-7 [&_button]:rounded-full [&_button]:border-0 [&_button]:px-3 [&_button]:text-[13px] [&_button]:font-medium [&_button]:shadow-none"
    >
      <span className="whitespace-nowrap">{t("Unsaved changes")}</span>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          disabled={isSubmitting}
          className="bg-white/12 text-[rgb(238,238,238)] hover:bg-white/20 hover:text-white"
          onClick={form.discard}
        >
          {t("Discard")}
        </Button>
        <span className="contents [&_button]:bg-[rgb(252,252,252)] [&_button]:text-[rgb(18,18,18)] [&_button]:hover:bg-white">
          {children}
        </span>
      </div>
    </div>
  )
}
