"use client"

import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible"
import { ChevronDownIcon } from "lucide-react"
import type { ReactNode } from "react"

import { cn } from "../lib/utils"

function Collapsible({ ...props }: CollapsiblePrimitive.Root.Props) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />
}

function CollapsibleTrigger({ ...props }: CollapsiblePrimitive.Trigger.Props) {
  return (
    <CollapsiblePrimitive.Trigger data-slot="collapsible-trigger" {...props} />
  )
}

function CollapsibleContent({ ...props }: CollapsiblePrimitive.Panel.Props) {
  return (
    <CollapsiblePrimitive.Panel data-slot="collapsible-content" {...props} />
  )
}

/** A heading as a bare link with a chevron that opens `children` below it, such as Advanced of a create page, with `action` at the right of its row. */
function CollapsibleSection({
  title,
  action,
  className,
  children,
  ...props
}: Omit<CollapsiblePrimitive.Root.Props, "title"> & {
  title: ReactNode
  /** A button at the right of the heading row, such as the submit of a create page. */
  action?: ReactNode
  children: ReactNode
}) {
  const trigger = (
    <CollapsibleTrigger className="inline-flex w-fit items-center gap-1 font-heading text-heading outline-none hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid">
      {title}
      <ChevronDownIcon
        aria-hidden
        className="size-4 text-muted-foreground transition-transform group-data-open/section:rotate-180 motion-reduce:transition-none"
      />
    </CollapsibleTrigger>
  )
  return (
    <Collapsible
      className={cn("group/section grid gap-4", className)}
      {...props}
    >
      {action ? (
        <div className="flex items-center justify-between gap-4">
          {trigger}
          {action}
        </div>
      ) : (
        trigger
      )}
      <CollapsibleContent
        keepMounted
        className="grid grid-cols-[minmax(0,1fr)] gap-4 data-closed:hidden"
      >
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}

export {
  Collapsible,
  CollapsibleTrigger,
  CollapsibleContent,
  CollapsibleSection,
}
