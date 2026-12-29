import { NO_ACCESS_PATH } from "./href.ts"

export const RENEW_INTERVAL_SECONDS = 5 * 60
const ACCESS_TOKEN_MARGIN_SECONDS = 2 * 60
export const UNREACHABLE_GRACE_SECONDS = 8 * 60 * 60
export const REFUSAL_RENEW_SECONDS = 10
export const RENEWAL_RACE_SECONDS = 60

export function renewAtFor(now: number, accessTokenExpiresIn?: number): number {
  const interval =
    typeof accessTokenExpiresIn === "number" && accessTokenExpiresIn > 0
      ? Math.min(
          RENEW_INTERVAL_SECONDS,
          Math.max(60, accessTokenExpiresIn - ACCESS_TOKEN_MARGIN_SECONDS)
        )
      : RENEW_INTERVAL_SECONDS
  return now + interval
}

export function renewalDue(
  session: { refreshToken?: string; renewAt?: number },
  now: number,
  pathname = ""
): boolean {
  if (!session.refreshToken) return false
  const renewAt = session.renewAt ?? 0
  if (pathname.endsWith(NO_ACCESS_PATH)) {
    return renewAt - RENEW_INTERVAL_SECONDS + REFUSAL_RENEW_SECONDS <= now
  }
  return renewAt <= now
}

export type RenewalFailure = "rejected" | "unreachable"

export function renewalFailureOf(answer: {
  readonly status: number
  readonly error: string
  readonly description?: string
}): RenewalFailure {
  if (answer.error === "invalid_grant") return "rejected"
  if (/refresh.?token/i.test(answer.description ?? "")) return "rejected"
  if (answer.status === 400 && answer.error === "invalid_request")
    return "rejected"
  return "unreachable"
}

export function afterFailedRenewal(
  failure: RenewalFailure,
  session: { renewAt?: number },
  now: number
): "keep" | "drop" {
  const grace =
    failure === "rejected" ? RENEWAL_RACE_SECONDS : UNREACHABLE_GRACE_SECONDS
  return now < (session.renewAt ?? 0) + grace ? "keep" : "drop"
}
