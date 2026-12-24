import { isRecord } from "./narrow.ts"
import type { SessionOrganization } from "./activeOrg.ts"
import type { RoleGrants, SessionPayload } from "./session.ts"

export interface SealedSession {
  sub: string
  name: string
  email: string
  picture?: string
  orgs: Array<[id: string, label: string]>
  grants: Record<string, number[]>
  accessToken?: string
  refreshToken?: string
  renewAt?: number
  mfa?: 1
}

export const MAX_SESSION_COOKIE_BYTES = 3900

export function cookieByteLength(name: string, value: string): number {
  return Buffer.byteLength(`${name}=${value}`, "utf8")
}

export function encodeSession(
  payload: Pick<
    SessionPayload,
    | "sub"
    | "name"
    | "email"
    | "picture"
    | "organizations"
    | "grants"
    | "accessToken"
    | "refreshToken"
    | "renewAt"
    | "mfa"
  >
): SealedSession {
  const orgs = payload.organizations.map((organization): [string, string] => [
    organization.id,
    organization.name,
  ])
  const indexOf = new Map(orgs.map(([id], index) => [id, index]))

  const grants: Record<string, number[]> = {}
  for (const [role, orgIds] of Object.entries(payload.grants ?? {})) {
    const indices = orgIds
      .map((orgId) => indexOf.get(orgId))
      .filter((index): index is number => index !== undefined)
    grants[role] = indices
  }

  return {
    sub: payload.sub,
    name: payload.name,
    email: payload.email,
    ...(payload.picture ? { picture: payload.picture } : {}),
    orgs,
    grants,
    ...(payload.accessToken ? { accessToken: payload.accessToken } : {}),
    ...(payload.refreshToken ? { refreshToken: payload.refreshToken } : {}),
    ...(payload.renewAt ? { renewAt: payload.renewAt } : {}),
    ...(payload.mfa ? { mfa: 1 as const } : {}),
  }
}

export type Sealer = (
  payload: Record<string, unknown>,
  expiresAt: number
) => Promise<string>

export async function sealWithinBudget(
  payload: Pick<
    SessionPayload,
    | "sub"
    | "name"
    | "email"
    | "picture"
    | "organizations"
    | "grants"
    | "accessToken"
    | "refreshToken"
    | "renewAt"
    | "mfa"
    | "expiresAt"
  >,
  seal: Sealer,
  cookieName = "deployyy_session"
): Promise<string> {
  let organizations = payload.organizations

  for (;;) {
    const value = await seal(
      { ...encodeSession({ ...payload, organizations }) },
      payload.expiresAt
    )

    if (
      cookieByteLength(cookieName, value) <= MAX_SESSION_COOKIE_BYTES ||
      organizations.length <= 1
    ) {
      if (organizations.length < payload.organizations.length) {
        console.warn(
          `[deployyy/auth] Session exceeded ${MAX_SESSION_COOKIE_BYTES} bytes; truncated organizations from ${payload.organizations.length} to ${organizations.length}`
        )
      }
      return value
    }

    organizations = organizations.slice(0, -1)
  }
}

export function decodeSession(
  payload: Record<string, unknown>
): SessionPayload | null {
  const sub = str(payload.sub)
  const expiresAt = typeof payload.exp === "number" ? payload.exp : undefined
  if (!sub || !expiresAt) return null

  const organizations = Array.isArray(payload.orgs)
    ? organizationsFromSealed(payload)
    : legacyOrganizations(payload)
  const owner = organizations[0]
  if (!owner) return null
  const picture = str(payload.picture)
  const accessToken = str(payload.accessToken)
  const refreshToken = str(payload.refreshToken)

  return {
    sub,
    name: str(payload.name) ?? sub,
    email: str(payload.email) ?? "",
    ...(picture ? { picture } : {}),
    ...(accessToken ? { accessToken } : {}),
    ...(refreshToken ? { refreshToken } : {}),
    ...(typeof payload.renewAt === "number"
      ? { renewAt: payload.renewAt }
      : {}),
    ...(payload.mfa === 1 ? { mfa: true } : {}),
    org: { id: owner.id, name: owner.name },
    roles: owner.roles,
    grants: grantsFrom(payload, organizations),
    organizations,
    expiresAt,
  }
}

function organizationsFromSealed(
  payload: Record<string, unknown>
): SessionOrganization[] {
  const orgs = (Array.isArray(payload.orgs) ? payload.orgs : [])
    .map((entry) => (Array.isArray(entry) ? entry : []))
    .map(([id, label]) => ({ id: str(id) ?? "", label: str(label) ?? "" }))
    .filter((entry) => !!entry.id)

  const grants = sealedGrants(payload.grants)

  return orgs.map(({ id, label }, index) => ({
    id,
    name: label || id,
    roles: Object.entries(grants)
      .filter(([, indices]) => indices.includes(index))
      .map(([role]) => role)
      .sort(),
  }))
}

function sealedGrants(raw: unknown): Record<string, number[]> {
  if (!isRecord(raw)) return {}

  const grants: Record<string, number[]> = {}
  for (const [role, indices] of Object.entries(raw)) {
    if (!Array.isArray(indices)) continue
    grants[role] = indices.filter(
      (index): index is number => Number.isInteger(index) && index >= 0
    )
  }
  return grants
}

function grantsFrom(
  payload: Record<string, unknown>,
  organizations: SessionOrganization[]
): RoleGrants {
  if (Array.isArray(payload.orgs)) {
    const grants = sealedGrants(payload.grants)
    const out: RoleGrants = {}
    for (const [role, indices] of Object.entries(grants)) {
      out[role] = indices
        .map((index) => organizations[index]?.id)
        .filter((id): id is string => !!id)
    }
    return out
  }

  const legacy = payload.grants
  if (!isRecord(legacy)) return {}

  const out: RoleGrants = {}
  for (const [role, orgs] of Object.entries(legacy)) {
    if (isRecord(orgs)) out[role] = Object.keys(orgs)
  }
  return out
}

function legacyOrganizations(
  payload: Record<string, unknown>
): SessionOrganization[] {
  const org = isRecord(payload.org) ? payload.org : {}
  const id = str(org.id)
  if (!id) return []

  const name = str(org.name) ?? id
  const grants = isRecord(payload.grants) ? payload.grants : {}
  const roles = Array.isArray(payload.roles)
    ? payload.roles.filter((role): role is string => typeof role === "string")
    : Object.entries(grants)
        .filter(([, orgIds]) => Array.isArray(orgIds) && orgIds.includes(id))
        .map(([role]) => role)
        .sort()

  const fallback: SessionOrganization[] = [{ id, name, roles }]
  if (!Array.isArray(payload.organizations)) return fallback

  const parsed = payload.organizations
    .filter((entry): entry is Record<string, unknown> => !!entry)
    .map((entry) => ({
      id: str(entry.id) ?? "",
      name: str(entry.name) ?? "",
      roles: Array.isArray(entry.roles)
        ? entry.roles.filter((role): role is string => typeof role === "string")
        : [],
    }))
    .filter((entry) => !!entry.id)

  if (!parsed.some((entry) => entry.id === id)) return fallback

  return [
    ...parsed.filter((entry) => entry.id === id),
    ...parsed.filter((entry) => entry.id !== id),
  ].map((entry) => ({ ...entry, name: entry.name || entry.id }))
}

function str(value: unknown): string | undefined {
  return typeof value === "string" && value.length > 0 ? value : undefined
}
