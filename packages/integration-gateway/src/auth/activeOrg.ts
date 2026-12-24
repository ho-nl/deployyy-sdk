import type { Session } from "./session.ts"

/**
 * Organisations of a multi-org session. Free of `next/headers` for
 * `node --test`.
 */
export interface SessionOrganization {
  /** Zitadel organisation id: the stable key. */
  id: string
  /** Org name, or its primary domain when that is all the claim carried. */
  name: string
  /** Role keys held in this organisation, sorted. May be empty. */
  roles: string[]
}

/**
 * True for an organisation with at least one role that is not the accounts
 * organisation (`ZITADEL_ACCOUNTS_ORG`).
 */
export function isTeamOrganization(
  organization: Pick<SessionOrganization, "name" | "roles">
): boolean {
  const accounts = process.env.ZITADEL_ACCOUNTS_ORG?.trim().toLowerCase()
  return (
    organization.roles.length > 0 &&
    !(accounts && organization.name.toLowerCase() === accounts)
  )
}

/**
 * Sets `org` and `roles` to the resource owner (first), unless it is not a team
 * and another organisation is.
 */
export function activate(session: Session): Session {
  if (isTeamOrganization(session.organizations[0] ?? { name: "", roles: [] }))
    return session
  const team = session.organizations.find(isTeamOrganization)
  if (!team) return session

  return {
    ...session,
    org: { id: team.id, name: team.name },
    roles: team.roles,
  }
}
