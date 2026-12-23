import { createContext } from "react"

/** `pill` renders each text, number and size as a pill and each list of text as a pill list (`components/ui/Pill.tsx`). */
export const FieldVariant = createContext<"classic" | "pill">("classic")

/** True puts the label of each pill field inside its pill, in the wrapping row of `InlinePills`. */
export const FieldInline = createContext(false)
