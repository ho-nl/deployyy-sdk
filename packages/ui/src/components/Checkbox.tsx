"use client"

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"

import { cn } from "../lib/utils"
import { CheckIcon, MinusIcon } from "lucide-react"

function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "group/checkbox peer relative flex size-4 shrink-0 items-center justify-center rounded-[4px] bg-card shadow-input-strong transition-[background-color,box-shadow] duration-100 ease-choice outline-none group-has-disabled/field:opacity-50 after:absolute after:-inset-x-3 after:-inset-y-2 not-data-checked:not-data-indeterminate:hover:bg-accent not-data-checked:not-data-indeterminate:hover:shadow-input-strong-hover focus-visible:[outline:auto_1px_var(--ring)] focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:shadow-input-critical data-indeterminate:rounded-[5px] data-indeterminate:bg-(--button-primary) data-indeterminate:text-(--button-primary-foreground) data-indeterminate:shadow-choice-checked motion-reduce:transition-none data-checked:rounded-[5px] data-checked:bg-(--button-primary) data-checked:text-(--button-primary-foreground) data-checked:shadow-choice-checked",
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none [&>svg]:size-3.5"
      >
        <CheckIcon className="group-data-indeterminate/checkbox:hidden" />
        <MinusIcon className="hidden group-data-indeterminate/checkbox:block" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
