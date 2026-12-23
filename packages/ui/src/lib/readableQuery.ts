/** The query text of `params`: a comma, a slash, a colon and an `=` in a value stay as they are, as RFC 3986 allows in a query. */
export function readableQuery(params: URLSearchParams): string {
  return params.toString().replace(/%2C|%2F|%3A|%3D/g, decodeURIComponent)
}

/** `path` with the readable query of `params`, and without `?` when `params` is empty. */
export function hrefWithQuery(path: string, params: URLSearchParams): string {
  const query = readableQuery(params)
  return query ? `${path}?${query}` : path
}
