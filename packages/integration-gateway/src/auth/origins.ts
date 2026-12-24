import "server-only"

/**
 * App origins and the OIDC callback origin. Zitadel matches `redirect_uri`
 * exactly, so preview environments sign in through the registered callback
 * origin and receive their session via sealed form POST handoff.
 */
export function appDomain(): string {
  return (
    process.env.APP_DOMAIN?.trim() ||
    process.env.CONSOLE_DOMAIN?.trim() ||
    URL.parse(process.env.APP_ORIGIN?.trim() ?? "")?.hostname ||
    "deployyy-console.deployyy.app"
  )
}

const LABEL = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/

function configuredAuthOrigin(): string {
  const configured = process.env.AUTH_CALLBACK_ORIGIN?.trim()
  if (configured) return configured.replace(/\/$/, "")
  const appOrigin = process.env.APP_ORIGIN?.trim()
  if (appOrigin) return appOrigin.replace(/\/$/, "")
  return `https://${appDomain()}`
}

export function isAppOrigin(value: unknown): value is string {
  if (typeof value !== "string" || !value) return false

  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }

  if (url.protocol !== "https:") return false
  if (url.port || url.username || url.password) return false
  if (url.search || url.hash) return false
  if (url.pathname !== "/" && url.pathname !== "") return false

  const host = url.hostname
  const domain = appDomain()
  if (host === domain) return true
  return [`.${domain}`, `--${domain}`].some(
    (suffix) =>
      host.endsWith(suffix) && LABEL.test(host.slice(0, -suffix.length))
  )
}

export function authOrigin(origin: string): string {
  return isAppOrigin(origin) ? configuredAuthOrigin() : origin
}

export function safeReturnOrigin(fallback: string, value: unknown): string {
  if (typeof value !== "string" || !value) return fallback
  if (value === fallback) return fallback
  return isAppOrigin(value) ? value : fallback
}
