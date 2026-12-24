/** Auth URLs. Client-safe: no `server-only`, no Node import, no secret. */

/** Starts the OIDC flow. A navigation, never a fetch; 302 to the IdP. */
export function signInHref(returnTo?: string | null): string {
  if (!returnTo) return "/api/auth/login"
  return `/api/auth/login?returnTo=${encodeURIComponent(returnTo)}`
}

export const SIGN_OUT_HREF = "/api/auth/logout"

/**
 * Renews the session's teams, then a full load of `returnTo`. `team` is a team
 * the renewed session must contain (one just created); otherwise the handler
 * signs in again.
 */
export function refreshTeamsHref(returnTo: string, team?: string): string {
  const query = new URLSearchParams({ returnTo })
  if (team) query.set("team", team)
  return `/api/auth/refresh?${query}`
}

/** Forces re-authentication, then lands on `returnTo`. */
export function reauthHref(returnTo: string): string {
  return `/api/auth/login?reauth=1&returnTo=${encodeURIComponent(returnTo)}`
}

/**
 * Landing page for a signed-in session with no role. Never redirect it to
 * `/api/auth/login`: the sign-in succeeds every time, so that loops.
 */
export const NO_ACCESS_PATH = "/no-access"

/**
 * Landing page for a failed sign-in. Never redirect to `/api/auth/login`: a
 * configuration failure would loop.
 */
export function authErrorHref(reason: string): string {
  return `/auth/error?error=${encodeURIComponent(reason)}`
}
