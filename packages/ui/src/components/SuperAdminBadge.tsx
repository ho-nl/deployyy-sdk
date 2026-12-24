import { ShieldIcon } from "lucide-react"

import { Badge } from "./Badge.tsx"

/** Marks a section that only a super admin sees. */
export function SuperAdminBadge() {
  return (
    <Badge variant="warning" data-testid="super-admin-badge">
      <ShieldIcon data-icon="inline-start" />
      Super admin
    </Badge>
  )
}
