import { activate, type SessionOrganization } from "./activeOrg.ts"
import { open } from "./jwe.ts"
import { decodeSession } from "./sealed.ts"

export const SESSION_COOKIE = "deployyy_session"

export type { SessionOrganization }

export interface SessionOrg {
  id: string
  name: string
}

export type RoleGrants = Record<string, string[]>

export interface Session {
  sub: string
  name: string
  email: string
  picture?: string
  org: SessionOrg
  roles: string[]
  grants: RoleGrants
  organizations: SessionOrganization[]
  expiresAt: number
  accessToken?: string
  refreshToken?: string
  renewAt?: number
  mfa?: boolean
}

export type SessionPayload = Session

/** Decodes a session cookie directly from a standard HTTP `Cookie` header (pure Node / standalone safe). */
export async function readSessionFromCookieHeader(
  cookieHeader: string | null | undefined,
  secretOverride?: string
): Promise<Session | null> {
  if (!cookieHeader) return null
  let raw: string | undefined
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=")
    if (idx === -1) continue
    if (part.slice(0, idx).trim() === SESSION_COOKIE) {
      raw = part.slice(idx + 1).trim()
      break
    }
  }
  if (!raw) return null
  const payload = await open(raw, secretOverride)
  const decoded = payload ? decodeSession(payload) : null
  return decoded ? activate(decoded) : null
}
