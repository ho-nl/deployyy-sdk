"use client"

import type { ReactNode } from "react"

import { FieldInline, FieldVariant } from "./fieldVariant"
import { cn } from "../lib/utils"

/** The pill fields of `children` in a wrapping row, each field one pill with its label inside, such as `Cost € 8,44`. */
export function InlinePills({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  return (
    <FieldVariant value="pill">
      <FieldInline value>
        <div
          data-slot="inline-pills"
          className={cn("flex flex-wrap items-start gap-2", className)}
        >
          {children}
        </div>
      </FieldInline>
    </FieldVariant>
  )
}
