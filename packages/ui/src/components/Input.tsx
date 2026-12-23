import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"

import { passwordManagerProps } from "../lib/passwordManagerProps"
import { cn } from "../lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  // `spellCheck={false}` marks identifier fields (address, host, key): also
  // disables mobile autocapitalise and autocorrect, which break typed
  // confirmations.
  const literal =
    props.spellCheck === false
      ? { autoCapitalize: "none", autoCorrect: "off" }
      : {}
  return (
    <InputPrimitive
      type={type}
      {...literal}
      {...passwordManagerProps(props.autoComplete)}
      data-slot="input"
      className={cn(
        "h-7.5 w-full min-w-0 rounded-control bg-card px-3 py-0 text-base shadow-input outline-none file:inline-flex file:h-5 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:bg-card focus-visible:shadow-input-focus enabled:not-focus-visible:not-read-only:hover:bg-accent enabled:not-focus-visible:not-read-only:hover:shadow-input-hover disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-transparent disabled:text-disabled-foreground disabled:shadow-input-disabled aria-invalid:shadow-input-critical aria-invalid:focus-visible:shadow-input-critical-focus md:text-sm dark:focus-visible:bg-muted dark:aria-invalid:bg-critical-surface [&[readonly]]:bg-muted [&[readonly]]:shadow-none",
        className
      )}
      {...props}
    />
  )
}

export { Input }
