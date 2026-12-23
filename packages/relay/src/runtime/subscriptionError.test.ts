import assert from "node:assert/strict"
import { test } from "node:test"
import {
  isWatchScopeUnavailable,
  subscriptionErrorMessage,
} from "./subscriptionError.ts"

function relayError(
  message: string,
  errors: Array<{ message: string; extensions?: Record<string, unknown> }>
) {
  const error = new Error(message)
  Object.assign(error, { source: { errors } })
  return error
}

test("isWatchScopeUnavailable detects operator and gateway watch scope refusals", () => {
  assert.equal(
    isWatchScopeUnavailable(
      relayError("No data returned for operation...", [
        {
          message: "Watch scope is unavailable.",
          extensions: { code: "FORBIDDEN" },
        },
      ])
    ),
    true
  )
  assert.equal(
    isWatchScopeUnavailable(
      relayError("No data returned for operation...", [
        {
          message: "Watch scope is unavailable",
          extensions: { code: "FORBIDDEN" },
        },
      ])
    ),
    true
  )
})

test("isWatchScopeUnavailable ignores other forbidden and non-forbidden errors", () => {
  assert.equal(
    isWatchScopeUnavailable(
      relayError("No data returned...", [
        {
          message: "Multi-factor authentication is required.",
          extensions: { code: "FORBIDDEN", reason: "MFA_REQUIRED" },
        },
      ])
    ),
    false
  )
  assert.equal(
    isWatchScopeUnavailable(
      relayError("No data returned...", [
        {
          message: "Watch scope is unavailable.",
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        },
      ])
    ),
    false
  )
  assert.equal(isWatchScopeUnavailable(new Error("Network error")), false)
})

test("subscriptionErrorMessage strips the Relay operation wrapper", () => {
  const error = relayError(
    "No data returned for operation `ChangeStatusUpdatesSubscription`, got error(s):\nWatch scope is unavailable.\n\nSee the error `source` property for more information.",
    [
      {
        message: "Watch scope is unavailable.",
        extensions: { code: "FORBIDDEN" },
      },
    ]
  )
  assert.equal(subscriptionErrorMessage(error), "Watch scope is unavailable.")
})
