"use client"

import { ShieldIcon } from "lucide-react"

import { Badge } from "./Badge.tsx"
import { useT } from "@deployyy/ui/I18n"

/** Marks a section that only a super admin sees. */
export function SuperAdminBadge() {
  const t = useT()
  return (
    <Badge variant="warning" data-testid="super-admin-badge">
      <ShieldIcon data-icon="inline-start" />
      {t("Super admin")}
    </Badge>
  )
}
