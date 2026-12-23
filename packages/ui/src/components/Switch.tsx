"use client"

import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

import { cn } from "../lib/utils"

function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "group/switch peer inline-flex h-4 w-8 shrink-0 cursor-pointer items-center rounded-full border border-border-strong bg-card transition-[background-color,border-color] duration-100 ease-[cubic-bezier(0.42,0,0.58,1)] outline-none hover:bg-accent focus-visible:bg-accent focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid motion-reduce:transition-none data-checked:border-transparent data-checked:bg-(--button-primary) data-checked:hover:bg-[color-mix(in_srgb,var(--button-primary),black_8%)] data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none ml-px block h-3 w-4 rounded-full bg-icon-secondary [transition:transform_250ms_var(--ease-spring),background-color_150ms_cubic-bezier(0.42,0,0.58,1)] group-hover/switch:bg-icon-secondary-hover motion-reduce:transition-none data-checked:[transform:translateX(11px)] data-checked:bg-(--button-primary-foreground) group-hover/switch:data-checked:bg-(--button-primary-foreground)"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
