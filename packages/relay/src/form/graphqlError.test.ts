import assert from "node:assert/strict"
import { test } from "node:test"

import { graphQLErrorMessages, GraphQLRequestError, graphQLResponseErrors } from "./graphqlError.ts"

test("graphQLErrorMessages reads payload errors", () => {
  assert.deepEqual(
    graphQLErrorMessages([{ message: "Name is taken" }, { message: "Plan is full" }]),
    ["Name is taken", "Plan is full"]
  )
  assert.deepEqual(graphQLErrorMessages(null), [])
})

test("graphQLErrorMessages reads the response errors Relay puts on source", () => {
  const error = Object.assign(new Error("Relay"), {
    source: { errors: [{ message: "Project not found" }] },
  })
  assert.deepEqual(graphQLErrorMessages(error), ["Project not found"])
})

test("graphQLErrorMessages shows one sentence for a network failure", () => {
  const sentence = ["The server did not answer. Repeat the action"]
  assert.deepEqual(graphQLErrorMessages(new GraphQLRequestError(502)), sentence)
  assert.deepEqual(graphQLErrorMessages(new TypeError("fetch failed")), sentence)
  assert.deepEqual(graphQLErrorMessages(new Error("Mutation refused")), ["Mutation refused"])
})

test("graphQLResponseErrors keeps the field of a refusal", () => {
  const refusal = {
    message: "No account has the login name nobody",
    extensions: { field: "account" },
  }
  assert.deepEqual(graphQLResponseErrors([refusal]), [refusal])
  assert.deepEqual(
    graphQLResponseErrors(Object.assign(new Error("Relay"), { source: { errors: [refusal] } })),
    [refusal]
  )
  assert.deepEqual(graphQLResponseErrors(new TypeError("fetch failed")), [])
})
