import { createRemoteJWKSet, jwtVerify } from "jose"
import { GraphQLError } from "graphql"
import { openSession, readCookie, type SessionData } from "./session/session.ts"
import { PRINCIPAL_HEADER, signPrincipal, type PrincipalMembership, type PrincipalPayload } from "./principal.ts"

export interface SubgraphTarget {
  /** Subgraph name in the composed supergraph. */
  name: string
  /** Shared bearer token & HS256 principal signing key. */
  secret: string
  /** Expected JWT `aud` claim on the subgraph. */
  audience: string
  /** Optional legacy principal header name (e.g. X-Deployyy-Operator-Principal). */
  principalHeader?: string
}

export interface GatewayAuthConfig {
  cookieName: string
  sessionSecret: string
  zitadelIssuer?: string
  zitadelProjectId?: string
  platformOrgs?: string[]
  /** Optional resolver returning live memberships for a verified user (Zitadel ListAuthorizations or local dev mock). */
  resolveMemberships?: (user: VerifiedCaller) => Promise<{
    memberships: PrincipalMembership[]
    billing: string[]
    superAdmin: boolean
  }>
}

export interface VerifiedCaller {
  sub: string
  via: "console" | "api"
  session?: SessionData
  bearerToken?: string
  mfa: boolean
}

const jwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>()

function jwksFor(issuer: string) {
  const url = `${issuer.replace(/\/$/, "")}/oauth/v2/keys`
  let cached = jwksCache.get(url)
  if (!cached) {
    cached = createRemoteJWKSet(new URL(url))
    jwksCache.set(url, cached)
  }
  return cached
}

/** Resolves the authenticated caller from Bearer Authorization header (precedence) or sealed JWE cookie. */
export async function resolveCaller(
  headers: Headers,
  config: GatewayAuthConfig
): Promise<VerifiedCaller | null> {
  const auth = headers.get("authorization")
  if (auth?.startsWith("Bearer ")) {
    const token = auth.slice("Bearer ".length).trim()
    if (!token) throw new GraphQLError("Invalid bearer token", { extensions: { code: "UNAUTHENTICATED" } })
    if (token.split(".").length === 3 && config.zitadelIssuer) {
      try {
        const { payload } = await jwtVerify(token, jwksFor(config.zitadelIssuer), {
          issuer: config.zitadelIssuer,
          ...(config.zitadelProjectId ? { audience: config.zitadelProjectId } : {}),
        })
        if (typeof payload.sub !== "string" || !payload.sub) {
          throw new Error("missing sub")
        }
        return { sub: payload.sub, via: "api", bearerToken: token, mfa: false }
      } catch {
        throw new GraphQLError("Invalid bearer token", { extensions: { code: "UNAUTHENTICATED" } })
      }
    }
    throw new GraphQLError("Unsupported bearer token", { extensions: { code: "UNAUTHENTICATED" } })
  }

  const rawCookie = readCookie(headers.get("cookie"), config.cookieName)
  if (!rawCookie) return null
  const session = await openSession(rawCookie, config.sessionSecret)
  if (!session) return null
  return {
    sub: session.sub,
    via: "console",
    session,
    bearerToken: session.accessToken,
    mfa: Boolean(session.mfa),
  }
}

/** Builds upstream Authorization + X-Deployyy-Principal headers for one federated Go subgraph call. */
export async function buildSubgraphHeaders(
  caller: VerifiedCaller | null,
  target: SubgraphTarget,
  config: GatewayAuthConfig
): Promise<Record<string, string>> {
  const out: Record<string, string> = {
    Authorization: `Bearer ${target.secret}`,
  }
  if (!caller) return out

  const resolved = config.resolveMemberships
    ? await config.resolveMemberships(caller)
    : { memberships: [], billing: [], superAdmin: false }

  const platformOrgs = new Set(config.platformOrgs ?? [])
  const platformAdmin =
    resolved.superAdmin ||
    resolved.memberships.some(
      (m) => platformOrgs.has(m.org_id) && m.roles.some((r) => r.toUpperCase() === "OWNER")
    )

  const principal: PrincipalPayload = {
    sub: caller.sub,
    via: caller.via,
    memberships: resolved.memberships,
    billing: resolved.billing,
    mfa: caller.mfa,
    platform_admin: platformAdmin,
    super_admin: resolved.superAdmin,
  }

  const jwt = await signPrincipal({
    secret: target.secret,
    audience: target.audience,
    principal,
  })
  out[target.principalHeader ?? PRINCIPAL_HEADER] = jwt
  return out
}
