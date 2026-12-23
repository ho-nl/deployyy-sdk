import type { PayloadError } from "relay-runtime"

/** An HTTP failure of `/api/graphql`; `graphQLErrorMessages()` shows it as a server failure. */
export class GraphQLRequestError extends Error {
  readonly status: number
  constructor(status: number) {
    super(`GraphQL request failed (${status})`)
    this.status = status
  }
}

/** A mutation's `errors`, a network failure, or the error Relay throws for a query without data. */
export type GraphQLErrorLike = Error | readonly PayloadError[] | null | undefined

/** A GraphQL response error, as `@catch(to: RESULT)` keeps it in `errors`. */
export function isGraphQLError(
  value: unknown
): value is PayloadError & { extensions?: Record<string, unknown> } {
  return (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof value.message === "string"
  )
}

/** The response errors in `error`. Relay puts the response errors of a response without data on `source`. */
export function graphQLResponseErrors(error: GraphQLErrorLike) {
  if (!error) return []
  if (!(error instanceof Error)) return error.filter(isGraphQLError)
  const source = "source" in error ? error.source : undefined
  return typeof source === "object" && source && "errors" in source && Array.isArray(source.errors)
    ? source.errors.filter(isGraphQLError)
    : []
}

/** The messages to show for `error`; a network failure shows one fixed sentence. */
export function graphQLErrorMessages(error: GraphQLErrorLike): string[] {
  if (!error) return []
  const errors = graphQLResponseErrors(error)
  if (errors.length || !(error instanceof Error)) return errors.map((payload) => payload.message)
  if (globalThis.navigator?.onLine === false)
    return ["The browser is offline. Repeat the action when the connection is back"]
  if (error instanceof GraphQLRequestError || error instanceof TypeError)
    return ["The server did not answer. Repeat the action"]
  return [error.message]
}
