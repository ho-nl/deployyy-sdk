/** Public origin of the request, reading `APP_ORIGIN`, `x-forwarded-*`, and `Host` because `request.url` uses the bind address behind a proxy. */
export function requestOrigin(request: Request): string {
  const override = process.env.APP_ORIGIN?.trim()
  if (override) return override.replace(/\/$/, "")

  const url = new URL(request.url)
  const first = (value: string | null) =>
    value?.split(",")[0]?.trim() || undefined

  const host =
    first(request.headers.get("x-forwarded-host")) ??
    first(request.headers.get("host")) ??
    url.host
  const proto =
    first(request.headers.get("x-forwarded-proto")) ??
    url.protocol.replace(":", "")

  return `${proto}://${host}`
}
