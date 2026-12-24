import "server-only"

import { open, seal } from "./jwe.ts"
import { isRecord } from "./narrow.ts"
import { isAppOrigin } from "./origins.ts"

export const TRANSACTION_COOKIE = "deployyy_oidc"
const TRANSACTION_MAX_AGE_SECONDS = 10 * 60

export interface AuthTransaction {
  state: string
  nonce: string
  verifier: string
  returnTo: string
  handoff?: { origin: string; nonce: string }
}

export async function sealTransaction(
  transaction: AuthTransaction
): Promise<string> {
  const expiresAt = Math.floor(Date.now() / 1000) + TRANSACTION_MAX_AGE_SECONDS
  const handoff = isAppOrigin(transaction.handoff?.origin)
    ? transaction.handoff
    : undefined
  return seal({ ...transaction, handoff }, expiresAt)
}

export async function openTransaction(
  token: string | undefined
): Promise<AuthTransaction | null> {
  const payload = await open(token)
  if (!payload) return null

  const { state, nonce, verifier, returnTo, handoff } = payload
  if (
    typeof state !== "string" ||
    typeof nonce !== "string" ||
    typeof verifier !== "string"
  ) {
    return null
  }

  return {
    state,
    nonce,
    verifier,
    returnTo: typeof returnTo === "string" ? returnTo : DEFAULT_RETURN_TO,
    ...(isRecord(handoff) &&
    typeof handoff.origin === "string" &&
    typeof handoff.nonce === "string"
      ? { handoff: { origin: handoff.origin, nonce: handoff.nonce } }
      : {}),
  }
}

export function transactionCookieOptions(origin: string) {
  return {
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "lax" as const,
    path: "/",
    maxAge: TRANSACTION_MAX_AGE_SECONDS,
  }
}

export function clearedTransactionCookieOptions(origin: string) {
  return { ...transactionCookieOptions(origin), maxAge: 0 }
}

export const DEFAULT_RETURN_TO = "/"
const RETURN_BASE = "http://return.invalid"

export function safeReturnTo(value: string | null | undefined): string {
  if (!value?.startsWith("/")) return DEFAULT_RETURN_TO
  const url = URL.parse(value, RETURN_BASE)
  if (url?.origin !== RETURN_BASE) return DEFAULT_RETURN_TO
  return `${url.pathname}${url.search}${url.hash}`
}
