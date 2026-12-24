import "server-only"

import { EncryptJWT, jwtDecrypt } from "jose"

import { AuthNotConfiguredError } from "./config.ts"

const MIN_SECRET_LENGTH = 32

let cachedSecret: string | undefined
let key: Promise<CryptoKey> | undefined

function sessionKey(secretOverride?: string): Promise<CryptoKey> {
  const secret = (secretOverride ?? process.env.SESSION_SECRET)?.trim()
  if (!secret) {
    throw new AuthNotConfiguredError("SESSION_SECRET is not set")
  }
  if (secret.length < MIN_SECRET_LENGTH) {
    throw new AuthNotConfiguredError(
      `SESSION_SECRET must be at least ${MIN_SECRET_LENGTH} characters`
    )
  }
  if (key && cachedSecret === secret) return key
  cachedSecret = secret
  key = (async () => {
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(secret)
    )
    return crypto.subtle.importKey("raw", digest, "AES-GCM", false, [
      "encrypt",
      "decrypt",
    ])
  })().catch((error: unknown) => {
    key = undefined
    cachedSecret = undefined
    throw error
  })
  return key
}

export async function seal(
  payload: Record<string, unknown>,
  expiresAt: number,
  secretOverride?: string
): Promise<string> {
  return new EncryptJWT(payload)
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .encrypt(await sessionKey(secretOverride))
}

export async function open(
  token: string | undefined,
  secretOverride?: string
): Promise<Record<string, unknown> | undefined> {
  if (!token) return undefined
  try {
    const { payload } = await jwtDecrypt(token, await sessionKey(secretOverride))
    return payload
  } catch {
    return undefined
  }
}
