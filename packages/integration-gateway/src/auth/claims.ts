import "server-only"

import type { RoleGrants, SessionOrg, SessionOrganization } from "./session.ts"

type RoleKey = string
type OrganisationId = string
type PrimaryDomain = string

export type ClaimRoleGrants = Record<
  RoleKey,
  Record<OrganisationId, PrimaryDomain>
>

const UNSCOPED_ROLES_CLAIM = "urn:zitadel:iam:org:project:roles"
type ScopedRolesClaim = `urn:zitadel:iam:org:project:${string}:roles`
const SCOPED_ROLES_CLAIM = /^urn:zitadel:iam:org:project:[^:]+:roles$/

export interface Claims {
  readonly name?: string
  readonly given_name?: string
  readonly family_name?: string
  readonly preferred_username?: string
  readonly email_verified?: boolean
  readonly locale?: string
  readonly email?: string
  readonly picture?: string
  readonly "urn:zitadel:iam:user:resourceowner:id"?: string
  readonly "urn:zitadel:iam:user:resourceowner:name"?: string
  readonly "urn:zitadel:iam:user:resourceowner:primary_domain"?: string
  readonly [UNSCOPED_ROLES_CLAIM]?: ClaimRoleGrants
  readonly [scoped: ScopedRolesClaim]: ClaimRoleGrants | undefined
}

function rolesClaimKey(projectId: string): ScopedRolesClaim {
  return `urn:zitadel:iam:org:project:${projectId}:roles`
}

export function usedSecondFactor(raw: object): boolean {
  return "amr" in raw && Array.isArray(raw.amr) && raw.amr.includes("mfa")
}

export function claimsFrom(raw: object): Claims {
  const record: Record<string, unknown> = { ...raw }
  const claims: { -readonly [K in keyof Claims]: Claims[K] } = {}
  for (const key of [
    "name",
    "given_name",
    "family_name",
    "preferred_username",
    "email",
    "locale",
    "picture",
    "urn:zitadel:iam:user:resourceowner:id",
    "urn:zitadel:iam:user:resourceowner:name",
    "urn:zitadel:iam:user:resourceowner:primary_domain",
  ] as const) {
    const value = record[key]
    if (typeof value === "string" && value.length > 0) claims[key] = value
  }
  if (typeof record.email_verified === "boolean")
    claims.email_verified = record.email_verified
  const rolesClaims = Object.keys(record).filter(
    (key): key is ScopedRolesClaim | typeof UNSCOPED_ROLES_CLAIM =>
      key === UNSCOPED_ROLES_CLAIM || SCOPED_ROLES_CLAIM.test(key)
  )
  for (const key of rolesClaims) {
    const grants = grantsFrom(record[key])
    if (grants) claims[key] = grants
  }
  return claims
}

function grantsFrom(raw: unknown): ClaimRoleGrants | undefined {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return undefined
  }
  const grants: ClaimRoleGrants = {}
  for (const [role, orgs] of Object.entries(raw)) {
    if (typeof orgs !== "object" || orgs === null || Array.isArray(orgs)) {
      continue
    }
    const byOrg: Record<OrganisationId, PrimaryDomain> = {}
    for (const [orgId, domain] of Object.entries(orgs)) {
      if (typeof domain === "string") byOrg[orgId] = domain
    }
    grants[role] = byOrg
  }
  return grants
}

function labelFromDomain(domain: string | undefined): string {
  return domain?.split(".")[0] ?? ""
}

export function sessionGrants(grants: ClaimRoleGrants): RoleGrants {
  const out: RoleGrants = {}
  for (const [role, orgs] of Object.entries(grants)) {
    out[role] = Object.keys(orgs)
  }
  return out
}

export function roleGrants(claims: Claims, projectId: string): ClaimRoleGrants {
  const grants: ClaimRoleGrants = {}
  for (const source of [
    claims[rolesClaimKey(projectId)],
    claims[UNSCOPED_ROLES_CLAIM],
  ]) {
    for (const [role, orgs] of Object.entries(source ?? {})) {
      grants[role] = { ...grants[role], ...orgs }
    }
  }
  return grants
}

export function organizationsFrom(
  grants: ClaimRoleGrants,
  owner: SessionOrg
): SessionOrganization[] {
  const ownerRoles = Object.entries(grants)
    .filter(([, orgs]) => Object.hasOwn(orgs, owner.id))
    .map(([role]) => role)
    .sort()

  const others = new Map<string, { name: string; roles: Set<string> }>()
  for (const [role, orgs] of Object.entries(grants)) {
    for (const [orgId, domain] of Object.entries(orgs)) {
      if (orgId === owner.id) continue
      const entry = others.get(orgId) ?? {
        name: labelFromDomain(domain) || orgId,
        roles: new Set<string>(),
      }
      entry.roles.add(role)
      others.set(orgId, entry)
    }
  }

  return [
    { id: owner.id, name: owner.name, roles: ownerRoles },
    ...[...others.entries()]
      .map(([id, { name, roles }]) => ({
        id,
        name,
        roles: [...roles].sort(),
      }))
      .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id)),
  ]
}

export function organisation(
  claims: Claims,
  grants: ClaimRoleGrants
): SessionOrg | undefined {
  const id = claims["urn:zitadel:iam:user:resourceowner:id"]
  const name =
    claims["urn:zitadel:iam:user:resourceowner:name"] ??
    labelFromDomain(claims["urn:zitadel:iam:user:resourceowner:primary_domain"])

  if (id) return { id, name: name || id }

  const [fallbackId, fallbackDomain] =
    Object.values(grants)
      .flatMap((orgs) => Object.entries(orgs))
      .at(0) ?? []
  if (fallbackId) {
    return {
      id: fallbackId,
      name: labelFromDomain(fallbackDomain) || fallbackId,
    }
  }

  return undefined
}

export function displayName(claims: Claims): string {
  const composed =
    [claims.given_name, claims.family_name].filter(Boolean).join(" ").trim() ||
    undefined

  return (
    claims.name ??
    composed ??
    claims.preferred_username ??
    claims.email ??
    "Signed in"
  )
}

export function emailOf(claims: Claims): string {
  return claims.email ?? claims.preferred_username ?? ""
}

export function pictureOf(claims: Claims): string | undefined {
  if (!claims.picture) return undefined

  try {
    return new URL(claims.picture).protocol === "https:"
      ? claims.picture
      : undefined
  } catch {
    return undefined
  }
}
