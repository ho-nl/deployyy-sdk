import { SignJWT } from "jose"

export const PRINCIPAL_HEADER = "X-Deployyy-Principal"
export const DEFAULT_PRINCIPAL_ISSUER = "deployyy-mesh"

export interface PrincipalMembership {
  org_id: string
  roles: string[]
}

export interface PrincipalPayload {
  sub: string
  via: "console" | "api"
  memberships: PrincipalMembership[]
  billing?: string[]
  mfa?: boolean
  platform_admin?: boolean
  super_admin?: boolean
  legal_version?: string
}

export interface SignPrincipalOptions {
  secret: string
  audience: string
  issuer?: string
  ttlSeconds?: number
  principal: PrincipalPayload
}

/** Mints a <=60s HS256 JWT compatible with deployyy-go/principal and deployyy-operator. */
export async function signPrincipal(options: SignPrincipalOptions): Promise<string> {
  if (options.secret.length < 32) {
    throw new Error("Principal signing secret must be at least 32 characters")
  }
  const ttl = Math.min(Math.max(options.ttlSeconds ?? 45, 5), 60)
  const now = Math.floor(Date.now() / 1000)
  return new SignJWT({
    scope: "principal",
    via: options.principal.via,
    memberships: options.principal.memberships,
    billing: options.principal.billing ?? [],
    mfa: Boolean(options.principal.mfa),
    platform_admin: Boolean(options.principal.platform_admin),
    super_admin: Boolean(options.principal.super_admin),
    ...(options.principal.legal_version ? { legal_version: options.principal.legal_version } : {}),
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(options.issuer ?? DEFAULT_PRINCIPAL_ISSUER)
    .setAudience(options.audience)
    .setSubject(options.principal.sub)
    .setIssuedAt(now)
    .setExpirationTime(now + ttl)
    .sign(new TextEncoder().encode(options.secret))
}
