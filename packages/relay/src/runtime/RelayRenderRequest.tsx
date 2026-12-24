import "server-only"

import { headers } from "next/headers"
import { Suspense } from "react"
import { after, connection } from "next/server"

import { RelayRequestId } from "./client"
import { ssrRequests } from "./network"

/**
 * Registers the cookie of this request for client queries that render on the
 * server. The browser receives only the id; the entry ends with the response.
 */
export function RelayRenderRequest() {
  return (
    <Suspense>
      <Registered />
    </Suspense>
  )
}

async function Registered() {
  await connection()
  const incoming = await headers()
  const id = crypto.randomUUID()
  const requestId = incoming.get("x-request-id")
  const forwardedHost = incoming.get("x-forwarded-host")
  const forwardedProto = incoming.get("x-forwarded-proto")
  const host = incoming.get("host")
  ssrRequests.set(id, {
    url: `http://127.0.0.1:${process.env.PORT ?? "3000"}/api/graphql`,
    headers: {
      cookie: incoming.get("cookie") ?? "",
      ...(requestId ? { "x-request-id": requestId } : {}),
      ...(forwardedHost ? { "x-forwarded-host": forwardedHost } : {}),
      ...(forwardedProto ? { "x-forwarded-proto": forwardedProto } : {}),
      ...(host ? { host } : {}),
    },
  })
  after(() => ssrRequests.delete(id))
  return <RelayRequestId id={id} />
}
