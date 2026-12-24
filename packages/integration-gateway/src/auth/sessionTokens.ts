import "server-only"

import * as client from "openid-client"

import {
  claimsFrom,
  displayName,
  emailOf,
  organisation,
  organizationsFrom,
  pictureOf,
  roleGrants,
  sessionGrants,
  usedSecondFactor,
} from "./claims.ts"
import { authEnv } from "./config.ts"
import { renewAtFor } from "./renewal.ts"
import { sessionLifetimeSeconds, type SessionPayload } from "./session.ts"

export async function sessionFromTokens(
  config: client.Configuration,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
  now: number,
  previous?: SessionPayload
): Promise<SessionPayload | undefined> {
  const env = authEnv()
  const idClaims = tokens.claims()
  const sub = idClaims?.sub ?? previous?.sub
  if (!sub) return undefined

  const info = await client.fetchUserInfo(config, tokens.access_token, sub)
  const claims = claimsFrom(info)

  const grants = roleGrants(claims, env.projectId)
  const org = organisation(claims, grants)
  if (!org) return undefined

  const organizations = organizationsFrom(grants, org)
  const [first] = organizations
  if (!first) return undefined
  const refreshToken = tokens.refresh_token ?? previous?.refreshToken

  return {
    sub,
    name: displayName(claims),
    email: emailOf(claims),
    picture: pictureOf(claims),
    org,
    roles: first.roles,
    grants: sessionGrants(grants),
    organizations,
    expiresAt: now + sessionLifetimeSeconds({ refreshToken }),
    accessToken: tokens.access_token,
    ...(refreshToken
      ? { refreshToken, renewAt: renewAtFor(now, tokens.expires_in) }
      : {}),
    mfa: previous ? previous.mfa === true : usedSecondFactor(idClaims ?? {}),
  }
}
