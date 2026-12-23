"use client"
import { LockIcon } from "lucide-react"

import { Pill } from "./Pill"

/** Every secret with a value shows this mask, whatever its length. */
export const SECRET_MASK = "•••••"

/** A stored secret: its mask in a read-only pill. `onEdit` starts a new value on a click or Enter. */
export function SecretPill({
  id,
  label,
  onEdit,
  disabled,
}: {
  id?: string
  /** The accessible name, such as the field label. */
  label: string
  onEdit?: () => void
  disabled?: boolean
}) {
  return (
    <Pill
      id={id}
      kind="password"
      icon={LockIcon}
      readOnly
      disabled={disabled}
      value={SECRET_MASK}
      onValue={() => {}}
      aria-label={label}
      className={onEdit ? "w-fit cursor-pointer" : "w-fit"}
      onClick={onEdit}
      onKeyDown={(event) => {
        if (onEdit && event.key === "Enter") {
          event.preventDefault()
          onEdit()
        }
      }}
    />
  )
}
