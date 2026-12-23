import {
  graphQLErrorMessages,
  graphQLResponseErrors,
} from "../form/graphqlError.ts"

const WATCH_SCOPE_UNAVAILABLE = /^Watch scope is unavailable\.?$/

/** Reports whether a subscription failed because its watched node or scope disappeared. */
export function isWatchScopeUnavailable(error: Error) {
  const errors = graphQLResponseErrors(error)
  return (
    errors.length > 0 &&
    errors.every(
      (entry) =>
        entry.extensions?.code === "FORBIDDEN" &&
        WATCH_SCOPE_UNAVAILABLE.test(entry.message)
    )
  )
}

/** Extracts user-facing error text from a Relay subscription error without the operation wrapper. */
export function subscriptionErrorMessage(error: Error) {
  return graphQLErrorMessages(error).join(" ")
}
