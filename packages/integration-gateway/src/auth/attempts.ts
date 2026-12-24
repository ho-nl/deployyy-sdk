import "server-only"

export const AUTH_ATTEMPT_COOKIE = "deployyy_auth_attempt"
export const AUTH_ATTEMPT_WINDOW_SECONDS = 60
export const AUTH_ATTEMPT_LIMIT = 3
export const AUTH_LOOP_REASON = "loop"

export function attemptCount(raw: string | undefined): number {
  if (!raw || !/^\d+$/.test(raw)) return 0
  const parsed = Number(raw)
  if (!Number.isInteger(parsed)) return 0
  return Math.min(parsed, AUTH_ATTEMPT_LIMIT)
}

export function isLoop(count: number): boolean {
  return count >= AUTH_ATTEMPT_LIMIT
}

export function attemptCookieOptions(origin: string) {
  return {
    httpOnly: true,
    secure: origin.startsWith("https://"),
    sameSite: "lax" as const,
    path: "/",
    maxAge: AUTH_ATTEMPT_WINDOW_SECONDS,
  }
}

export function clearedAttemptCookieOptions(origin: string) {
  return { ...attemptCookieOptions(origin), maxAge: 0 }
}
