"use client"

import { useServerInsertedHTML } from "next/navigation"
import { createContext, use, useState, type ReactNode } from "react"
import { RelayEnvironmentProvider } from "react-relay"
import {
  Environment,
  Network,
  RecordSource,
  ROOT_TYPE,
  Store,
} from "relay-runtime"

import {
  fetchGraphQL,
  serverRenderFetchGraphQL,
  subscribeGraphQL,
  type Replay,
} from "./network"

const RenderRequest = createContext<(id: string) => void>(() => {})

export function RelayProvider({ children }: { children: ReactNode }) {
  const [{ environment, rendered, setRequest }] = useState(() => {
    const rendered: Replay[] = []
    const request = Promise.withResolvers<string>()
    const isServer = typeof window === "undefined"
    return {
      rendered,
      setRequest: request.resolve,
      environment: new Environment({
        isServer,
        network: Network.create(
          isServer
            ? serverRenderFetchGraphQL(request.promise, rendered)
            : fetchGraphQL,
          subscribeGraphQL
        ),
        // Keeps the data of hidden and recently left routes for `store-or-network` reads.
        store: new Store(new RecordSource(), { gcReleaseBufferSize: 50 }),
        // `node(id:)` reads a record of the store: each id of the API is global.
        missingFieldHandlers: [
          {
            kind: "linked",
            handle: (field, record, args) =>
              record?.getType() === ROOT_TYPE && field.name === "node"
                ? args.id
                : undefined,
          },
        ],
        // A refusal is written for the person. A provider message is not.
        relayFieldLogger: (event) => {
          if (
            event.kind !== "relay_field_payload.error" ||
            !event.shouldThrow ||
            event.handled
          )
            return
          const { error } = event
          const refused =
            "extensions" in error &&
            typeof error.extensions === "object" &&
            error.extensions &&
            "code" in error.extensions &&
            error.extensions.code === "FORBIDDEN"
          throw new Error(refused ? error.message : "The page could not load")
        },
      }),
    }
  })

  // React flushes this script before the HTML of the boundary that read the
  // parts, so the browser replays them during hydration.
  useServerInsertedHTML(() =>
    rendered.length ? (
      <script
        dangerouslySetInnerHTML={{
          __html: `(self.__relayReplay||=[]).push(...${JSON.stringify(
            rendered.splice(0)
          )
            .replace(/</g, "\\u003c")
            .replace(/\u2028/g, "\\u2028")
            .replace(/\u2029/g, "\\u2029")})`,
        }}
      />
    ) : null
  )

  return (
    <RelayEnvironmentProvider environment={environment}>
      <RenderRequest value={setRequest}>{children}</RenderRequest>
    </RelayEnvironmentProvider>
  )
}

/** Gives the id of this server render in `ssrRequests` to the network of `RelayProvider`. */
export function RelayRequestId({ id }: { id: string }) {
  use(RenderRequest)(id)
  return null
}
