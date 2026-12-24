/** Encodes a `URLSearchParams` into a readable query string, omitting empty values. */
export function hrefWithQuery(
  pathname: string,
  params: URLSearchParams
): string {
  const qs = params.toString()
  return qs ? `${pathname}?${qs}` : pathname
}
