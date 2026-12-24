import "server-only"

import { open, seal } from "./jwe.ts"

export const HANDOFF_COOKIE = "deployyy_handoff"
const HANDOFF_MAX_AGE_SECONDS = 60
const HANDOFF_COOKIE_MAX_AGE_SECONDS = 10 * 60
export const HANDOFF_PATH = "/api/auth/handoff"

export interface Handoff {
  session: string
  expiresAt: number
  origin: string
  nonce: string
  returnTo: string
}

export function sealHandoff(handoff: Handoff): Promise<string> {
  const expiresAt = Math.floor(Date.now() / 1000) + HANDOFF_MAX_AGE_SECONDS
  return seal({ ...handoff }, expiresAt)
}

export async function openHandoff(
  token: unknown,
  origin: string,
  nonce: string | undefined
): Promise<Handoff | null> {
  if (typeof token !== "string" || !nonce) return null
  const payload = await open(token)
  if (!payload) return null

  const { session, expiresAt, returnTo } = payload
  if (payload.origin !== origin || payload.nonce !== nonce) return null
  if (
    typeof session !== "string" ||
    typeof expiresAt !== "number" ||
    typeof returnTo !== "string"
  ) {
    return null
  }
  return { session, expiresAt, origin, nonce, returnTo }
}

export function handoffCookieOptions(origin: string) {
  return {
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "lax" as const,
    path: HANDOFF_PATH,
    maxAge: HANDOFF_COOKIE_MAX_AGE_SECONDS,
  }
}
