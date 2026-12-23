import type { webcrypto } from "node:crypto"
import { EncryptJWT, jwtDecrypt } from "jose"

type CryptoKey = webcrypto.CryptoKey

const MIN_SECRET_LENGTH = 32
export const MAX_SESSION_COOKIE_BYTES = 3900

export interface SessionData {
  sub: string
  name: string
  email: string
  picture?: string
  accessToken?: string
  refreshToken?: string
  renewAt?: number
  mfa?: boolean
  exp?: number
}

interface SealedWire {
  sub: string
  name: string
  email: string
  picture?: string
  accessToken?: string
  refreshToken?: string
  renewAt?: number
  mfa?: 1
}

const keyCache = new Map<string, Promise<CryptoKey>>()

function deriveKey(secret: string): Promise<CryptoKey> {
  const trimmed = secret.trim()
  if (trimmed.length < MIN_SECRET_LENGTH) {
    throw new Error(`SESSION_SECRET must be at least ${MIN_SECRET_LENGTH} characters`)
  }
  let cached = keyCache.get(trimmed)
  if (!cached) {
    cached = (async () => {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(trimmed))
      return crypto.subtle.importKey("raw", digest, "AES-GCM", false, ["encrypt", "decrypt"])
    })().catch((err: unknown) => {
      keyCache.delete(trimmed)
      throw err
    })
    keyCache.set(trimmed, cached)
  }
  return cached
}

/** Encrypts a slim session payload into a compact A256GCM JWE (<600 bytes with opaque tokens). */
export async function sealSession(
  data: SessionData,
  secret: string,
  expiresAt: number,
  cookieName = "deployyy_session"
): Promise<string> {
  const wire: SealedWire = {
    sub: data.sub,
    name: data.name,
    email: data.email,
    ...(data.picture ? { picture: data.picture } : {}),
    ...(data.accessToken ? { accessToken: data.accessToken } : {}),
    ...(data.refreshToken ? { refreshToken: data.refreshToken } : {}),
    ...(data.renewAt !== undefined ? { renewAt: data.renewAt } : {}),
    ...(data.mfa ? { mfa: 1 } : {}),
  }
  const token = await new EncryptJWT(wire as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .encrypt(await deriveKey(secret))

  const bytes = Buffer.byteLength(`${cookieName}=${token}`, "utf8")
  if (bytes > MAX_SESSION_COOKIE_BYTES) {
    throw new Error(`Session cookie exceeds ${MAX_SESSION_COOKIE_BYTES} bytes (${bytes})`)
  }
  return token
}

/** Decrypts and validates a sealed JWE session cookie; returns undefined for invalid or expired tokens. */
export async function openSession(
  token: string | undefined,
  secret: string
): Promise<SessionData | undefined> {
  if (!token) return undefined
  try {
    const { payload } = await jwtDecrypt(token, await deriveKey(secret))
    if (typeof payload.sub !== "string" || !payload.sub) return undefined
    return {
      sub: payload.sub,
      name: typeof payload.name === "string" ? payload.name : "",
      email: typeof payload.email === "string" ? payload.email : "",
      picture: typeof payload.picture === "string" ? payload.picture : undefined,
      accessToken: typeof payload.accessToken === "string" ? payload.accessToken : undefined,
      refreshToken: typeof payload.refreshToken === "string" ? payload.refreshToken : undefined,
      renewAt: typeof payload.renewAt === "number" ? payload.renewAt : undefined,
      mfa: payload.mfa === 1,
      exp: typeof payload.exp === "number" ? payload.exp : undefined,
    }
  } catch {
    return undefined
  }
}

/** Extracts a single named cookie from an HTTP Cookie header. */
export function readCookie(cookieHeader: string | null | undefined, name: string): string | undefined {
  if (!cookieHeader) return undefined
  for (const part of cookieHeader.split(";")) {
    const eq = part.indexOf("=")
    if (eq === -1) continue
    if (part.slice(0, eq).trim() === name) {
      return decodeURIComponent(part.slice(eq + 1).trim())
    }
  }
  return undefined
}
