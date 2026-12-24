import "server-only"

import * as client from "openid-client"

import { oidcConfig } from "./config.ts"
import { isRecord } from "./narrow.ts"
import { renewalFailureOf, type RenewalFailure } from "./renewal.ts"
import type { SessionPayload } from "./session.ts"
import { sessionFromTokens } from "./sessionTokens.ts"

export type Renewal =
  | { ok: true; session: SessionPayload }
  | { ok: false; failure: RenewalFailure }

const RECENT_MS = 60_000
declare global {
  var __deployyySdkSessionRenewals: Map<string, Promise<Renewal>> | undefined
}
const recent = (globalThis.__deployyySdkSessionRenewals ??= new Map())

export function renewSession(
  previous: SessionPayload,
  now: number
): Promise<Renewal> {
  const refreshToken = previous.refreshToken
  if (!refreshToken) {
    return Promise.resolve({ ok: false, failure: "rejected" })
  }

  const existing = recent.get(refreshToken)
  if (existing) return existing

  const renewal = exchange(previous, refreshToken, now)
  recent.set(refreshToken, renewal)
  void renewal.finally(() => {
    setTimeout(() => recent.delete(refreshToken), RECENT_MS).unref?.()
  })
  return renewal
}

async function exchange(
  previous: SessionPayload,
  refreshToken: string,
  now: number
): Promise<Renewal> {
  try {
    const config = await oidcConfig()
    const tokens = await client.refreshTokenGrant(config, refreshToken)
    const session = await sessionFromTokens(config, tokens, now, previous)
    if (!session || session.sub !== previous.sub) {
      return { ok: false, failure: "rejected" }
    }
    return { ok: true, session }
  } catch (error) {
    if (error instanceof client.ResponseBodyError) {
      const failure = renewalFailureOf({
        status: error.status,
        error: error.error,
        ...(error.error_description
          ? { description: error.error_description }
          : {}),
      })
      if (failure === "rejected") return { ok: false, failure }
    }
    if (isIssuerMismatch(error)) {
      console.warn("[deployyy/auth] Session renewal answered by another issuer", error)
      return { ok: false, failure: "rejected" }
    }
    console.warn("[deployyy/auth] Session renewal failed", error)
    return { ok: false, failure: "unreachable" }
  }
}

function isIssuerMismatch(error: unknown): boolean {
  if (
    !(error instanceof client.ClientError) ||
    error.code !== "OAUTH_JWT_CLAIM_COMPARISON_FAILED"
  )
    return false
  return (
    isRecord(error.cause) &&
    isRecord(error.cause.cause) &&
    error.cause.cause.claim === "iss"
  )
}
