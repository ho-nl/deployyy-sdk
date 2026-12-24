import "server-only"

import * as client from "openid-client"

export class AuthNotConfiguredError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "AuthNotConfiguredError"
  }
}

export interface AuthEnv {
  issuer: string
  clientId: string
  clientSecret: string
  projectId: string
  postLogoutRedirectUri?: string
}

function required(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) throw new AuthNotConfiguredError(`${name} is not set`)
  return value
}

export function authEnv(): AuthEnv {
  return {
    issuer: required("ZITADEL_ISSUER"),
    clientId: required("ZITADEL_CLIENT_ID"),
    clientSecret: required("ZITADEL_CLIENT_SECRET"),
    projectId: required("ZITADEL_PROJECT_ID"),
    postLogoutRedirectUri: process.env.ZITADEL_POST_LOGOUT_REDIRECT_URI?.trim(),
  }
}

let discovery: Promise<client.Configuration> | undefined
const OIDC_TIMEOUT_SECONDS = 10
const LOOPBACK = new Set(["127.0.0.1", "localhost", "[::1]"])

export function oidcConfig(): Promise<client.Configuration> {
  const env = authEnv()
  const issuer = new URL(env.issuer)
  discovery ??= client
    .discovery(issuer, env.clientId, env.clientSecret, undefined, {
      timeout: OIDC_TIMEOUT_SECONDS,
      ...(issuer.protocol === "http:" && LOOPBACK.has(issuer.hostname)
        ? { execute: [client.allowInsecureRequests] }
        : {}),
    })
    .catch((error: unknown) => {
      discovery = undefined
      throw error
    })
  return discovery
}

export function scopesFor(projectId: string): string {
  return [
    "openid",
    "profile",
    "email",
    "offline_access",
    `urn:zitadel:iam:org:project:id:${projectId}:aud`,
    "urn:zitadel:iam:org:project:id:zitadel:aud",
    "urn:zitadel:iam:org:projects:roles",
    "urn:zitadel:iam:user:resourceowner",
  ].join(" ")
}

export function callbackUri(origin: string): string {
  return `${origin}/api/auth/callback`
}
