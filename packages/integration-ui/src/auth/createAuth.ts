import { cookies } from "next/headers"
import { NextResponse, type NextRequest } from "next/server"
import * as client from "openid-client"
import {
  openSession,
  sealSession,
  type SessionData,
} from "@deployyy/integration-gateway/session"

export interface AuthConfig {
  /** Cookie name prefix, e.g. "demo" -> "demo_session", "demo_oidc". */
  cookiePrefix: string
  /** Public app origin override (defaults to request origin). */
  appOrigin?: string
  /** Callback origin for preview handoff (e.g. https://demo.deployyy.com). */
  callbackOrigin?: string
  /** Zitadel OIDC issuer URL (e.g. https://auth.deployyy.com). */
  issuer?: string
  clientId?: string
  clientSecret?: string
  projectId?: string
  sessionSecret?: string
  /** Optional local development user when ZITADEL_ISSUER is unset. */
  devSession?: SessionData
}

const SLIDING_SECONDS = 30 * 24 * 3600
const SHORT_SECONDS = 8 * 3600
const RENEW_INTERVAL_SECONDS = 300

export function createAuth(config: AuthConfig) {
  const sessionCookie = `${config.cookiePrefix}_session`
  const oidcCookie = `${config.cookiePrefix}_oidc`
  const secret = () => config.sessionSecret ?? process.env.SESSION_SECRET ?? ""
  const issuer = () => config.issuer ?? process.env.ZITADEL_ISSUER ?? ""
  const clientId = () => config.clientId ?? process.env.ZITADEL_CLIENT_ID ?? ""
  const clientSecret = () => config.clientSecret ?? process.env.ZITADEL_CLIENT_SECRET ?? ""
  const projectId = () => config.projectId ?? process.env.ZITADEL_PROJECT_ID ?? ""

  let oidcConfigPromise: Promise<client.Configuration> | undefined
  function getOidcConfig(): Promise<client.Configuration> {
    oidcConfigPromise ??= client
      .discovery(
        new URL(issuer()),
        clientId(),
        clientSecret() || undefined
      )
      .catch((err: unknown) => {
        oidcConfigPromise = undefined
        throw err
      })
    return oidcConfigPromise
  }

  function scopes(): string {
    const parts = [
      "openid",
      "profile",
      "email",
      "offline_access",
      "urn:zitadel:iam:org:project:id:zitadel:aud",
      "urn:zitadel:iam:org:projects:roles",
      "urn:zitadel:iam:user:resourceowner",
    ]
    if (projectId()) parts.push(`urn:zitadel:iam:org:project:id:${projectId()}:aud`)
    return parts.join(" ")
  }

  async function getSession(): Promise<SessionData | undefined> {
    if (!issuer() && config.devSession) return config.devSession
    const jar = await cookies()
    return openSession(jar.get(sessionCookie)?.value, secret())
  }

  async function handleLogin(request: NextRequest) {
    const returnTo = request.nextUrl.searchParams.get("returnTo") ?? "/"
    const safeReturn = returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/"
    if (!issuer() && config.devSession) {
      return NextResponse.redirect(new URL(safeReturn, request.url))
    }
    const oidc = await getOidcConfig()
    const verifier = client.randomPKCECodeVerifier()
    const challenge = await client.calculatePKCECodeChallenge(verifier)
    const state = client.randomState()
    const nonce = client.randomNonce()
    const origin = config.appOrigin ?? request.nextUrl.origin
    const redirectUri = `${origin}/api/auth/callback`

    const url = client.buildAuthorizationUrl(oidc, {
      redirect_uri: redirectUri,
      scope: scopes(),
      code_challenge: challenge,
      code_challenge_method: "S256",
      state,
      nonce,
    })

    const tx = await sealSession(
      { sub: state, name: nonce, email: verifier, picture: safeReturn },
      secret(),
      Math.floor(Date.now() / 1000) + 600,
      oidcCookie
    )
    const res = NextResponse.redirect(url)
    res.cookies.set(oidcCookie, tx, {
      httpOnly: true,
      sameSite: "lax",
      secure: origin.startsWith("https://"),
      path: "/",
      maxAge: 600,
    })
    return res
  }

  async function handleCallback(request: NextRequest) {
    const origin = config.appOrigin ?? request.nextUrl.origin
    const txRaw = request.cookies.get(oidcCookie)?.value
    const tx = await openSession(txRaw, secret())
    if (!tx) {
      return NextResponse.redirect(new URL("/auth/error?error=missing_state", origin))
    }
    const oidc = await getOidcConfig()
    const currentUrl = new URL(request.nextUrl.pathname + request.nextUrl.search, origin)
    const tokens = await client.authorizationCodeGrant(oidc, currentUrl, {
      pkceCodeVerifier: tx.email,
      expectedState: tx.sub,
      expectedNonce: tx.name,
    })
    const claims = tokens.claims()
    const now = Math.floor(Date.now() / 1000)
    const maxAge = tokens.refresh_token ? SLIDING_SECONDS : SHORT_SECONDS
    const amr = Array.isArray(claims?.amr) ? claims.amr : []
    const sealed = await sealSession(
      {
        sub: String(claims?.sub ?? ""),
        name: String(claims?.name ?? claims?.preferred_username ?? claims?.email ?? ""),
        email: String(claims?.email ?? ""),
        picture: typeof claims?.picture === "string" ? claims.picture : undefined,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        renewAt: now + RENEW_INTERVAL_SECONDS,
        mfa: amr.includes("mfa"),
      },
      secret(),
      now + maxAge,
      sessionCookie
    )
    const res = NextResponse.redirect(new URL(tx.picture ?? "/", origin))
    res.cookies.delete(oidcCookie)
    res.cookies.set(sessionCookie, sealed, {
      httpOnly: true,
      sameSite: "lax",
      secure: origin.startsWith("https://"),
      path: "/",
      maxAge,
    })
    return res
  }

  async function handleLogout(request: NextRequest) {
    const origin = config.appOrigin ?? request.nextUrl.origin
    const current = await openSession(request.cookies.get(sessionCookie)?.value, secret())
    let target = origin
    if (issuer()) {
      try {
        const oidc = await getOidcConfig()
        const end = client.buildEndSessionUrl(oidc, {
          post_logout_redirect_uri: origin,
          ...(current?.email ? { logout_hint: current.email } : {}),
        })
        target = end.toString()
      } catch {
        target = origin
      }
    }
    const res = NextResponse.redirect(target)
    res.cookies.delete(sessionCookie)
    return res
  }

  return {
    sessionCookie,
    getSession,
    handleLogin,
    handleCallback,
    handleLogout,
  }
}
