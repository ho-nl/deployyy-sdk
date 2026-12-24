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

/**
 * Decodes a session cookie directly from a standard HTTP `Cookie` header (pure Node / standalone safe).
 *
 * Iterates ALL matching `deployyy_session` cookies (e.g. if a browser carries both a
 * legacy parent-domain cookie from another Deployyy app and this host's cookie) and
 * returns the first one that validly decrypts with this app's `SESSION_SECRET`.
 */
export async function readSessionFromCookieHeader(
  cookieHeader: string | null | undefined,
  secretOverride?: string
): Promise<Session | null> {
  if (!cookieHeader) return null
  const candidates: string[] = []
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=")
    if (idx === -1) continue
    if (part.slice(0, idx).trim() === SESSION_COOKIE) {
      const value = part.slice(idx + 1).trim()
      if (value) candidates.push(value)
    }
  }
  if (candidates.length === 0) return null
  // Check in reverse order first (matches Next.js `cookies().get()` last-wins semantics)
  // while falling back across every candidate if multiple cookies share the name.
  for (let i = candidates.length - 1; i >= 0; i -= 1) {
    const payload = await open(candidates[i], secretOverride)
    const decoded = payload ? decodeSession(payload) : null
    if (decoded) return activate(decoded)
  }
  return null
}
