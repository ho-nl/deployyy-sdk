import "server-only"

import { cookies } from "next/headers"
import { cache } from "react"

import { activate, type SessionOrganization } from "./activeOrg.ts"
import { open, seal } from "./jwe.ts"
import { decodeSession, sealWithinBudget } from "./sealed.ts"
import {
  readSessionFromCookieHeader,
  SESSION_COOKIE,
  type RoleGrants,
  type Session,
  type SessionOrg,
  type SessionPayload,
} from "./sessionReader.ts"

export {
  readSessionFromCookieHeader,
  SESSION_COOKIE,
  type RoleGrants,
  type Session,
  type SessionOrg,
  type SessionOrganization,
  type SessionPayload,
}

const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60
const REMEMBERED_SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60

export function sessionLifetimeSeconds(payload: {
  refreshToken?: string
}): number {
  return payload.refreshToken
    ? REMEMBERED_SESSION_MAX_AGE_SECONDS
    : SESSION_MAX_AGE_SECONDS
}

export function sealSession(payload: SessionPayload): Promise<string> {
  return sealWithinBudget(payload, seal, SESSION_COOKIE)
}

export function sessionCookieOptions(
  origin: string,
  maxAge: number = SESSION_MAX_AGE_SECONDS
) {
  return {
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  }
}

export function clearedSessionCookieOptions(origin: string) {
  return { ...sessionCookieOptions(origin), maxAge: 0 }
}

export function expireDomainSession<T extends Response>(
  response: T,
  origin: string
): T {
  // Only expire legacy cross-subdomain cookies when CONSOLE_DOMAIN is explicitly configured.
  const domain = process.env.CONSOLE_DOMAIN?.trim()
  if (!domain) return response
  const host = URL.parse(origin)?.hostname
  if (host === domain || host?.endsWith(`.${domain}`)) {
    response.headers.append(
      "set-cookie",
      `${SESSION_COOKIE}=; Domain=${domain}; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`
    )
  }
  return response
}

export const readSessionPayload = cache(
  async (): Promise<SessionPayload | null> => {
    const jar = await cookies()
    const all = jar.getAll(SESSION_COOKIE)
    for (let i = all.length - 1; i >= 0; i -= 1) {
      const payload = await open(all[i]?.value)
      const decoded = payload ? decodeSession(payload) : null
      if (decoded) return decoded
    }
    return null
  }
)

export const getSession = cache(async (): Promise<Session | null> => {
  const session = await readSessionPayload()
  if (!session) return null
  return activate(session)
})
