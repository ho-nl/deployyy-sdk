import type { ReactNode } from "react"

/** The key of a variable, such as `APP_URL`, in the mono font of the variables table. */
export function VariableKey({ children }: { children: ReactNode }) {
  return (
    <code data-slot="variable-key" className="font-mono font-normal">
      {children}
    </code>
  )
}
