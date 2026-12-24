"use client"

import { useEffect, useRef, type ReactNode } from "react"
import type { PageForm } from "@deployyy/relay/form"
import { useFormState, type FieldValues } from "react-hook-form"
import type { MutationParameters } from "relay-runtime"

import { Button } from "@deployyy/ui/Button"
import { holdNavigation } from "./navigationGuard.ts"
import { shake } from "./shake.ts"

export function SaveBar<T extends FieldValues>({
  form,
  guard = true,
  children,
}: {
  form: Pick<PageForm<MutationParameters, T>, "control" | "discard">
  guard?: boolean
  children: ReactNode
}) {
  const { isSubmitting } = useFormState({ control: form.control })
  const bar = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!guard) return
    return holdNavigation(() => shake(bar.current))
  }, [guard])
  return (
    <div
      ref={bar}
      role="region"
      aria-label="Unsaved changes"
      data-testid="save-bar"
      className="dark flex items-center gap-2 rounded-container bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-lg ring-1 ring-white/10"
    >
      <span className="pr-2 font-medium whitespace-nowrap">
        Unsaved changes
      </span>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={isSubmitting}
        onClick={() => form.discard()}
      >
        Discard
      </Button>
      {children}
    </div>
  )
}
