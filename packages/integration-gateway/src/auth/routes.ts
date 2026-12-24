import "server-only"

import { createHash } from "node:crypto"
import { cookies } from "next/headers"
import { NextResponse, type NextRequest } from "next/server"
import * as client from "openid-client"

import {
  attemptCookieOptions,
  attemptCount,
  AUTH_ATTEMPT_COOKIE,
  AUTH_LOOP_REASON,
  clearedAttemptCookieOptions,
  isLoop,
} from "./attempts.ts"
import { authEnv, callbackUri, oidcConfig, scopesFor } from "./config.ts"
import {
  HANDOFF_COOKIE,
  HANDOFF_PATH,
  handoffCookieOptions,
  openHandoff,
  sealHandoff,
} from "./handoff.ts"
import { authErrorHref, signInHref } from "./href.ts"
import { open } from "./jwe.ts"
import { authOrigin, safeReturnOrigin } from "./origins.ts"
import { renewSession } from "./refresh.ts"
import { afterFailedRenewal, renewalDue } from "./renewal.ts"
import { requestOrigin } from "./requestOrigin.ts"
import { decodeSession } from "./sealed.ts"
import {
  clearedSessionCookieOptions,
  expireDomainSession,
  getSession,
  readSessionPayload,
  sealSession,
  SESSION_COOKIE,
  sessionCookieOptions,
  type SessionPayload,
} from "./session.ts"
import { sessionFromTokens } from "./sessionTokens.ts"
import {
  clearedTransactionCookieOptions,
  DEFAULT_RETURN_TO,
  openTransaction,
  safeReturnTo,
  sealTransaction,
  TRANSACTION_COOKIE,
  transactionCookieOptions,
} from "./transaction.ts"

const SUBMIT = "document.forms[0].submit()"
const SUBMIT_HASH = `sha256-${createHash("sha256").update(SUBMIT).digest("base64")}`

function defaultPlatformGatewayUrl(override?: string): string | undefined {
  return override?.trim() || process.env.PLATFORM_GATEWAY_URL?.trim() || undefined
}

async function callPlatformGraphQL<T>(
  platformGatewayUrl: string,
  accessToken: string,
  origin: string,
  query: string,
  variables?: Record<string, unknown>
): Promise<{ data?: T; errors?: Array<{ message: string }> }> {
  const res = await fetch(platformGatewayUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      accept: "application/json",
      authorization: `Bearer ${accessToken}`,
      "x-deployyy-origin": origin,
    },
    body: JSON.stringify({ query, variables }),
  })
  return (await res.json()) as { data?: T; errors?: Array<{ message: string }> }
}

export function createLoginHandler() {
  return async function GET(request: Request): Promise<Response> {
    const origin = requestOrigin(request)
    const query = new URL(request.url).searchParams
    const returnTo = safeReturnTo(query.get("returnTo"))
    const reauth = query.get("reauth") === "1"

    const jar = await cookies()
    const rounds = attemptCount(jar.get(AUTH_ATTEMPT_COOKIE)?.value)

    if (isLoop(rounds)) {
      console.error(
        `[deployyy/auth] Sign-in loop within 60s (${rounds} rounds): browser is not returning the session cookie`
      )
      const broken = NextResponse.redirect(
        `${origin}${authErrorHref(AUTH_LOOP_REASON)}`,
        302
      )
      broken.cookies.set(
        AUTH_ATTEMPT_COOKIE,
        "",
        clearedAttemptCookieOptions(origin)
      )
      return broken
    }

    const callbackOrigin = authOrigin(origin)

    if (callbackOrigin !== origin) {
      const nonce = client.randomState()
      const start = new URL("/api/auth/login", callbackOrigin)
      start.search = new URLSearchParams({
        returnTo,
        returnOrigin: origin,
        handoff: nonce,
        ...(reauth ? { reauth: "1" } : {}),
      }).toString()
      const response = NextResponse.redirect(start.href, 302)
      response.cookies.set(HANDOFF_COOKIE, nonce, handoffCookieOptions(origin))
      return response
    }

    let env
    let config
    try {
      env = authEnv()
      config = await oidcConfig()
    } catch (error) {
      console.error("[deployyy/auth] Sign-in cannot start", error)
      return NextResponse.redirect(
        `${origin}${authErrorHref("configuration")}`,
        302
      )
    }

    const verifier = client.randomPKCECodeVerifier()
    const challenge = await client.calculatePKCECodeChallenge(verifier)
    const state = client.randomState()
    const nonce = client.randomNonce()

    const handoffOrigin = query.get("returnOrigin")
    const handoffNonce = query.get("handoff")

    const authorizationUrl = client.buildAuthorizationUrl(config, {
      redirect_uri: callbackUri(origin),
      scope: scopesFor(env.projectId),
      code_challenge: challenge,
      code_challenge_method: "S256",
      state,
      nonce,
      ...(reauth ? { prompt: "login" } : {}),
    })

    const response = NextResponse.redirect(authorizationUrl.href, 302)
    response.cookies.set(
      TRANSACTION_COOKIE,
      await sealTransaction({
        state,
        nonce,
        verifier,
        returnTo,
        ...(handoffOrigin && handoffNonce
          ? { handoff: { origin: handoffOrigin, nonce: handoffNonce } }
          : {}),
      }),
      transactionCookieOptions(origin)
    )
    return response
  }
}

export interface CallbackHandlerOptions {
  platformGatewayUrl?: string
  onSignedIn?: (session: SessionPayload, sealedCookie: string) => Promise<void>
}

export function createCallbackHandler(options: CallbackHandlerOptions = {}) {
  return async function GET(request: Request): Promise<Response> {
    const origin = requestOrigin(request)
    const incoming = new URL(request.url)
    const currentUrl = new URL(
      `${origin}${incoming.pathname}${incoming.search}`
    )

    const jar = await cookies()
    jar.set(
      AUTH_ATTEMPT_COOKIE,
      String(attemptCount(jar.get(AUTH_ATTEMPT_COOKIE)?.value) + 1),
      attemptCookieOptions(origin)
    )
    const transaction = await openTransaction(
      jar.get(TRANSACTION_COOKIE)?.value
    )
    if (!transaction) {
      console.warn(
        `[deployyy/auth] Callback missing/unopenable transaction cookie (hadCookie=${Boolean(jar.get(TRANSACTION_COOKIE)?.value)}, hadSession=${Boolean(jar.get(SESSION_COOKIE)?.value)})`
      )
      return restart(origin, Boolean(await getSession()))
    }

    try {
      const config = await oidcConfig()
      const tokens = await client.authorizationCodeGrant(config, currentUrl, {
        pkceCodeVerifier: transaction.verifier,
        expectedState: transaction.state,
        expectedNonce: transaction.nonce,
      })

      if (!tokens.claims()) return failed(origin, "no_id_token")

      const now = Math.floor(Date.now() / 1000)
      const session = await sessionFromTokens(config, tokens, now)
      if (!session) {
        return failed(origin, "no_organisation")
      }

      const sealed = await sealSession(session)
      console.info(
        `[deployyy/auth] Callback sealed session sub=${session.sub} orgs=${session.organizations.length} cookieBytes=${Buffer.byteLength(`${SESSION_COOKIE}=${sealed}`, "utf8")} accessLen=${session.accessToken?.length ?? 0} refreshLen=${session.refreshToken?.length ?? 0}`
      )

      if (options.onSignedIn) {
        await options
          .onSignedIn(session, `${SESSION_COOKIE}=${sealed}`)
          .catch((error: unknown) =>
            console.error("[deployyy/auth] onSignedIn hook failed", error)
          )
      } else {
        const gwUrl = defaultPlatformGatewayUrl(options.platformGatewayUrl)
        if (gwUrl && session.accessToken) {
          await callPlatformGraphQL(
            gwUrl,
            session.accessToken,
            origin,
            "mutation EnsurePersonalTeam { viewerPersonalTeamCreate { team { id } } }"
          ).catch((error: unknown) =>
            console.error("[deployyy/auth] Personal team creation failed", error)
          )
        }
      }

      const target = safeReturnOrigin(origin, transaction.handoff?.origin)

      if (transaction.handoff && target !== origin) {
        const handoff = await sealHandoff({
          session: sealed,
          expiresAt: session.expiresAt,
          origin: target,
          nonce: transaction.handoff.nonce,
          returnTo: transaction.returnTo,
        })
        const page = `<!doctype html><meta charset="utf-8"><title>Signing in</title><form method="post" action="${target}${HANDOFF_PATH}"><input type="hidden" name="handoff" value="${handoff}"><noscript><button type="submit">Continue</button></noscript></form><script>${SUBMIT}</script>`
        const response = new NextResponse(page, {
          headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "no-store",
            "referrer-policy": "no-referrer",
            "content-security-policy": `default-src 'none'; script-src '${SUBMIT_HASH}'; form-action ${target}; base-uri 'none'; frame-ancestors 'none'`,
          },
        })
        response.cookies.set(
          TRANSACTION_COOKIE,
          "",
          clearedTransactionCookieOptions(origin)
        )
        return response
      }

      const response = NextResponse.redirect(
        `${origin}${transaction.returnTo}`,
        303
      )
      response.cookies.set(
        SESSION_COOKIE,
        sealed,
        sessionCookieOptions(origin, session.expiresAt - now)
      )
      response.cookies.set(
        TRANSACTION_COOKIE,
        "",
        clearedTransactionCookieOptions(origin)
      )
      return expireDomainSession(response, origin)
    } catch (error) {
      if (isStale(error)) {
        console.warn("[deployyy/auth] Stale sign-in callback, restarting", error)
        return restart(
          origin,
          !transaction.handoff && Boolean(await getSession()),
          transaction.returnTo
        )
      }
      console.error("[deployyy/auth] Sign-in callback failed", error)
      return failed(origin, "exchange")
    }
  }
}

function isStale(error: unknown): boolean {
  if (error instanceof client.ResponseBodyError) {
    return error.error === "invalid_grant"
  }
  if (!(error instanceof Error)) return false
  if (/unexpected "state" response parameter/.test(error.message)) return true
  const cause = (error as { cause?: unknown }).cause
  return (
    cause instanceof Error &&
    /unexpected "state" response parameter/.test(cause.message)
  )
}

function restart(
  origin: string,
  session: boolean,
  returnTo = DEFAULT_RETURN_TO
): NextResponse {
  const response = NextResponse.redirect(
    `${origin}${session ? returnTo : signInHref(returnTo !== DEFAULT_RETURN_TO ? returnTo : null)}`,
    303
  )
  response.cookies.set(
    TRANSACTION_COOKIE,
    "",
    clearedTransactionCookieOptions(origin)
  )
  return response
}

function failed(origin: string, reason: string): NextResponse {
  const response = NextResponse.redirect(
    `${origin}${authErrorHref(reason)}`,
    303
  )
  response.cookies.set(
    TRANSACTION_COOKIE,
    "",
    clearedTransactionCookieOptions(origin)
  )
  return response
}

export function createLogoutHandler() {
  async function signOut(request: Request): Promise<Response> {
    const origin = requestOrigin(request)
    const home = authOrigin(origin)
    const session = await readSessionPayload()

    let destination = `${home}/`

    if (session) {
      try {
        const env = authEnv()
        const config = await oidcConfig()
        if (session.refreshToken) {
          await client
            .tokenRevocation(config, session.refreshToken, {
              token_type_hint: "refresh_token",
            })
            .catch((error: unknown) =>
              console.warn("[deployyy/auth] Refresh token revocation failed", error)
            )
        }
        if (config.serverMetadata().end_session_endpoint) {
          destination = client.buildEndSessionUrl(config, {
            post_logout_redirect_uri: env.postLogoutRedirectUri ?? `${home}/`,
            ...(session.email ? { logout_hint: session.email } : {}),
          }).href
        }
      } catch (error) {
        console.error("[deployyy/auth] End-session redirect unavailable", error)
      }
    }

    const response = NextResponse.redirect(destination, 303)
    response.cookies.set(SESSION_COOKIE, "", clearedSessionCookieOptions(origin))
    response.cookies.set(
      AUTH_ATTEMPT_COOKIE,
      "",
      clearedAttemptCookieOptions(origin)
    )
    return expireDomainSession(response, origin)
  }

  return { GET: signOut, POST: signOut }
}

export interface RefreshHandlerOptions {
  platformGatewayUrl?: string
  checkTeamReachable?: (
    session: SessionPayload,
    sealedCookie: string,
    teamSlug: string
  ) => Promise<boolean>
}

export function createRefreshHandler(options: RefreshHandlerOptions = {}) {
  return async function GET(request: Request): Promise<Response> {
    const origin = requestOrigin(request)
    const query = new URL(request.url).searchParams
    const returnTo = safeReturnTo(query.get("returnTo"))
    const team = query.get("team")
    const signIn = () =>
      NextResponse.redirect(`${origin}${signInHref(returnTo)}`, 303)

    const session = await readSessionPayload()
    if (!session?.refreshToken) return signIn()

    const now = Math.floor(Date.now() / 1000)
    const renewal = await renewSession(session, now)
    if (!renewal.ok) return signIn()

    const sealed = await sealSession(renewal.session)

    let missing = false
    if (team) {
      if (options.checkTeamReachable) {
        missing = !(await options.checkTeamReachable(
          renewal.session,
          `${SESSION_COOKIE}=${sealed}`,
          team
        ))
      } else {
        const gwUrl = defaultPlatformGatewayUrl(options.platformGatewayUrl)
        if (gwUrl && renewal.session.accessToken) {
          const result = await callPlatformGraphQL<{ team: { id: string } | null }>(
            gwUrl,
            renewal.session.accessToken,
            origin,
            "query CheckTeamReachable($slug: String!) { team(slug: $slug) { id } }",
            { slug: team }
          ).catch(() => ({ data: undefined }))
          missing = !result.data?.team?.id
        }
      }
    }

    const response = missing
      ? signIn()
      : NextResponse.redirect(`${origin}${returnTo}`, 303)
    response.cookies.set(
      SESSION_COOKIE,
      sealed,
      sessionCookieOptions(origin, renewal.session.expiresAt - now)
    )
    return expireDomainSession(response, origin)
  }
}

export function createHandoffHandler() {
  return async function POST(request: Request): Promise<Response> {
    const origin = requestOrigin(request)
    const jar = await cookies()
    const form = await request.formData().catch(() => undefined)
    const handoff = await openHandoff(
      form?.get("handoff"),
      origin,
      jar.get(HANDOFF_COOKIE)?.value
    )

    const response = NextResponse.redirect(
      `${origin}${handoff ? safeReturnTo(handoff.returnTo) : authErrorHref("handoff")}`,
      303
    )
    if (handoff) {
      const now = Math.floor(Date.now() / 1000)
      response.cookies.set(
        SESSION_COOKIE,
        handoff.session,
        sessionCookieOptions(origin, handoff.expiresAt - now)
      )
    }
    response.cookies.set(HANDOFF_COOKIE, "", {
      ...handoffCookieOptions(origin),
      maxAge: 0,
    })
    return handoff ? expireDomainSession(response, origin) : response
  }
}

export interface AuthProxyOptions {
  rewritePath?: (pathname: string) => string | null | undefined
}

export function createAuthProxy(options: AuthProxyOptions = {}) {
  return async function proxy(request: NextRequest): Promise<NextResponse> {
    const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID()
    const route = options.rewritePath?.(request.nextUrl.pathname)
    const next = () => {
      const headers = new Headers(request.headers)
      headers.set("x-request-id", requestId)
      return route
        ? NextResponse.rewrite(
            new URL(`${route}${request.nextUrl.search}`, request.url),
            { request: { headers } }
          )
        : NextResponse.next({ request: { headers } })
    }

    const cookies = request.cookies.getAll(SESSION_COOKIE)
    if (cookies.length === 0) return next()

    let session: SessionPayload | null = null
    for (let i = cookies.length - 1; i >= 0; i -= 1) {
      const payload = await open(cookies[i]?.value)
      const decoded = payload ? decodeSession(payload) : null
      if (decoded) {
        session = decoded
        break
      }
    }
    const now = Math.floor(Date.now() / 1000)
    if (!session || !renewalDue(session, now, request.nextUrl.pathname)) {
      return next()
    }

    const renewal = await renewSession(session, now)

    if (renewal.ok) {
      const sealed = await sealSession(renewal.session)
      request.cookies.set(SESSION_COOKIE, sealed)
      const origin = requestOrigin(request)
      const response = next()
      response.cookies.set(
        SESSION_COOKIE,
        sealed,
        sessionCookieOptions(origin, renewal.session.expiresAt - now)
      )
      return expireDomainSession(response, origin)
    }

    if (afterFailedRenewal(renewal.failure, session, now) === "keep") {
      return next()
    }

    request.cookies.delete(SESSION_COOKIE)
    return next()
  }
}

export const AUTH_PROXY_MATCHER = [
  "/((?!api/auth/|api/health|_next/static|_next/image|favicon.ico|.*\\.(?:png|svg|ico|jpg|jpeg|webp|woff2?)$).*)",
]

export function createTeamExportHandler(gateway: {
  fetch: (request: Request) => Promise<Response> | Response
}) {
  return async function GET(request: Request): Promise<Response> {
    const teamId = new URL(request.url).searchParams.get("teamId")
    if (!teamId || !/^gid:\/\/deployyy\/Team\/[^/?#%\s]+$/.test(teamId))
      return new Response("Invalid Team export request", {
        status: 400,
        headers: { "Cache-Control": "private, no-store" },
      })
    const headers = new Headers(request.headers)
    headers.set("Content-Type", "application/json")
    headers.set("Accept", "application/json")
    headers.delete("Content-Length")
    const response = await gateway.fetch(
      new Request(new URL("/api/graphql", request.url), {
        method: "POST",
        headers,
        signal: request.signal,
        body: JSON.stringify({
          query:
            "query TeamExportFile($teamId:ID!){node(id:$teamId){... on Team{dataExport{fileName contentType body}}}}",
          variables: { teamId },
        }),
      })
    )
    const result = (await response.json()) as {
      data?: { node?: { dataExport?: { fileName?: string; contentType?: string; body?: string } } }
      errors?: Array<{ extensions?: { code?: string } }>
    }
    const file = result.data?.node?.dataExport
    if (
      result.errors?.length ||
      !file ||
      typeof file.body !== "string" ||
      typeof file.fileName !== "string" ||
      file.contentType !== "application/json"
    ) {
      const code = result.errors?.[0]?.extensions?.code
      return new Response("Team export is unavailable", {
        status:
          code === "UNAUTHENTICATED"
            ? 401
            : code === "FORBIDDEN"
              ? 403
              : code === "NOT_FOUND"
                ? 404
                : 503,
        headers: { "Cache-Control": "private, no-store" },
      })
    }
    return new Response(file.body, {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename="${file.fileName.replace(/[^A-Za-z0-9._-]/g, "_")}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    })
  }
}
