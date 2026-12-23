import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { Spinner } from "./Spinner"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./Tooltip"
import { cn } from "../lib/utils"

// A transform makes a button the containing block of its stretched `::after`, so a pressed `data-row-target` button keeps none.
// Base UI opens a menu on the press, so a button with an open popup keeps its size while its popup grows.
const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center rounded-full text-xs font-medium whitespace-nowrap no-underline transition-[background-color,box-shadow,transform] duration-400 ease-emphasized outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid active:[transform:scale(0.97)] active:after:absolute active:after:inset-0 active:after:[transform:scale(calc(1/0.97))] active:after:content-[''] disabled:pointer-events-none aria-expanded:active:[transform:none] aria-invalid:outline-2 aria-invalid:outline-destructive data-loading:*:not-data-[slot=spinner]:invisible data-row-target:active:[transform:none] data-[disabled]:[transform:none] data-[disabled]:cursor-default data-[loading]:text-transparent motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-(--button-color) bg-(image:--button-glow) text-(--button-text) shadow-button-primary [--button-color:var(--button-primary)] [--button-text:var(--button-primary-foreground)] hover:bg-[color-mix(in_srgb,var(--button-color),black_8%)] hover:text-[color-mix(in_srgb,var(--button-text),black_13%)] focus-visible:bg-[color-mix(in_srgb,var(--button-color),black_8%)] focus-visible:text-[color-mix(in_srgb,var(--button-text),black_13%)] active:bg-[color-mix(in_srgb,var(--button-color),black_8%)] data-[disabled]:bg-disabled-strong data-[disabled]:bg-none data-[disabled]:text-disabled-strong-foreground data-[disabled]:shadow-none dark:active:bg-[color-mix(in_srgb,var(--button-color),black_20%)] dark:data-[disabled]:bg-disabled-strong",
        outline:
          "bg-card text-foreground shadow-button-page hover:bg-accent focus-visible:bg-accent active:bg-accent aria-expanded:bg-accent data-[disabled]:bg-disabled data-[disabled]:text-disabled-foreground data-[disabled]:shadow-none dark:bg-muted dark:hover:bg-secondary dark:focus-visible:bg-secondary dark:active:bg-secondary-hover dark:data-[disabled]:bg-disabled",
        secondary:
          "bg-secondary text-secondary-foreground shadow-button hover:bg-secondary-hover focus-visible:bg-secondary-hover active:bg-secondary-active aria-expanded:bg-secondary-active data-[disabled]:bg-disabled data-[disabled]:text-disabled-foreground data-[disabled]:shadow-none data-[loading]:bg-secondary-hover",
        ghost:
          "hover:bg-black/8 focus-visible:bg-black/8 active:bg-black/13 aria-expanded:bg-black/13 data-[disabled]:bg-transparent data-[disabled]:text-disabled-foreground dark:hover:bg-white/9 dark:focus-visible:bg-white/9 dark:active:bg-white/15 dark:aria-expanded:bg-white/15 dark:data-[disabled]:bg-transparent",
        dashed:
          "border border-dashed border-border text-sm font-normal text-foreground hover:bg-secondary focus-visible:bg-secondary active:bg-secondary-active aria-expanded:bg-secondary-active data-[disabled]:bg-transparent data-[disabled]:text-disabled-foreground",
        link: "rounded-[4px] text-primary underline-offset-4 transition-none hover:text-[color-mix(in_srgb,var(--primary),black_10%)] hover:underline focus-visible:outline-offset-2 active:[transform:none] active:text-[color-mix(in_srgb,var(--primary),black_17%)] data-[disabled]:text-disabled-foreground",
      },
      size: {
        default:
          "h-7 gap-0.5 px-3 py-1.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-5 gap-0.5 px-2 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-6 gap-0.5 px-2.5 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-8 gap-1 px-4 text-sm has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        icon: "size-7",
        "icon-xs": "size-5 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-6 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg": "size-8",
      },
      tone: {
        critical: "",
      },
    },
    compoundVariants: [
      {
        variant: "default",
        tone: "critical",
        className:
          "shadow-button-primary-critical [--button-color:var(--button-primary-critical)] [--button-text:var(--button-primary-critical-foreground)] hover:bg-(--button-primary-critical-hover) hover:text-(--button-primary-critical-foreground-hover) hover:shadow-button-primary-critical-hover focus-visible:bg-(--button-primary-critical-hover) focus-visible:text-(--button-primary-critical-foreground-hover) focus-visible:shadow-button-primary-critical-hover active:bg-(--button-primary-critical-hover) active:shadow-button-primary-critical-inset",
      },
      {
        variant: ["outline", "secondary"],
        tone: "critical",
        className:
          "bg-button-critical text-critical-secondary shadow-button hover:bg-button-critical-hover focus-visible:bg-button-critical-hover active:bg-button-critical-active aria-expanded:bg-button-critical-active dark:bg-button-critical dark:hover:bg-button-critical-hover dark:focus-visible:bg-button-critical-hover dark:active:bg-button-critical-active dark:data-[disabled]:bg-disabled",
      },
      {
        variant: "ghost",
        tone: "critical",
        className: "text-critical-secondary",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  tone,
  loading = false,
  disabled,
  title,
  children,
  ...props
}: ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    /** Hides the label, keeps the width, shows a spinner and refuses clicks. */
    loading?: boolean
  }) {
  const reason = disabled ? title : undefined
  const button = (
    <ButtonPrimitive
      data-slot="button"
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      focusableWhenDisabled={!!reason}
      title={reason ? undefined : title}
      className={cn(buttonVariants({ variant, size, tone, className }))}
      {...props}
    >
      {children}
      {loading ? (
        <Spinner className="absolute top-1/2 left-1/2 size-5! -translate-x-1/2 -translate-y-1/2" />
      ) : null}
    </ButtonPrimitive>
  )
  if (!reason) return button
  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent>{reason}</TooltipContent>
    </Tooltip>
  )
}

/**
 * An anchor with button styles. `<Button render={<Link/>}>` sets
 * `type="button"` on the anchor (Base UI's `nativeButton` defaults to true)
 * and warns, so Base UI's advice is followed: style the `<a>`. No
 * `data-slot="button"`; `topbar.spec.ts` asserts no console anchor has one.
 *
 * Pass `render={<Link/>}` for in-app routes. Route handlers keep the plain
 * anchor: prefetching `/api/auth/login` would start an OIDC transaction.
 */
function ButtonLink({
  className,
  variant = "default",
  size = "default",
  tone,
  render,
  ...props
}: React.ComponentProps<"a"> &
  VariantProps<typeof buttonVariants> & {
    /** Defaults to a plain `<a>`. */
    render?: React.ReactElement<React.ComponentProps<"a">>
  }) {
  const className_ = cn(buttonVariants({ variant, size, tone, className }))

  if (render) {
    return React.cloneElement(render, {
      ...props,
      className: cn(className_, render.props.className),
    })
  }

  return <a className={className_} {...props} />
}

export { Button, ButtonLink, buttonVariants }
