import { meros } from "meros/browser"
import {
  Observable,
  type FetchFunction,
  type GraphQLResponse,
  type GraphQLResponseWithData,
  type GraphQLSingularResponse,
  type RequestParameters,
  type SubscribeFunction,
  type Variables,
} from "relay-runtime"
import { createClient, NetworkError } from "graphql-sse"
import { GraphQLRequestError } from "../form/graphqlError.ts"
import { isRecord } from "@deployyy/ui/lib/narrow"

/** A JSON response, or one `multipart/mixed` part of a `@defer` or `@stream` response. */
type Part = Partial<GraphQLResponseWithData> & {
  hasNext?: boolean
  incremental?: (Partial<GraphQLResponseWithData> & {
    items?: GraphQLResponseWithData["data"][]
  })[]
}

export type Replay = [key: string, part: Part]

declare global {
  // Server-rendered query parts; `RelayProvider` writes them into the HTML.
  var __relayReplay: Replay[] | { push(...entries: Replay[]): void } | undefined
  var __relaySsrRequests:
    Map<string, { url: string; headers: Record<string, string> }> | undefined
}

/**
 * The GraphQL endpoint and cookie of each server render, by the id that
 * `RelayRenderRequest` passes to `RelayProvider`. The server bundle and the
 * server-render bundle each load this module, so the map lives on `globalThis`.
 */
export const ssrRequests = (globalThis.__relaySsrRequests ??= new Map())

const replayKey = (operation: RequestParameters, variables: Variables) =>
  `${operation.name}:${JSON.stringify(variables)}`

/** Relay reads each deferred fragment and each streamed item as its own payload. */
function relayPayloads({ incremental, ...part }: Part): GraphQLResponse {
  const final = { data: null, extensions: part.extensions ?? {} }
  if (!incremental) {
    const { data, errors } = part
    if (errors) return { ...part, errors }
    return data === undefined ? final : { ...part, data }
  }
  return [
    ...incremental.flatMap(
      ({ items, path = [], ...payload }): GraphQLSingularResponse[] => {
        // Relay matches the errors of a deferred payload from the record at `path`; the server gives each path from the root.
        const errors = payload.errors?.map((error) =>
          error.path && path.every((key, index) => error.path?.[index] === key)
            ? { ...error, path: error.path.slice(path.length) }
            : error
        )
        const { data } = payload
        if (items)
          return items.map((item, index) => ({
            ...payload,
            data: item,
            path: [...path.slice(0, -1), Number(path.at(-1)) + index],
          }))
        if (data)
          return [{ ...payload, data, ...(errors ? { errors } : {}), path }]
        if (errors) return [{ ...payload, errors, path }]
        return [
          { ...payload, data: null, extensions: payload.extensions ?? {} },
        ]
      }
    ),
    final,
  ]
}

function requestGraphQL(
  url: string,
  headers: Record<string, string>,
  operation: RequestParameters,
  variables: Variables
) {
  return Observable.create<Part>((sink) => {
    if (!operation.text) {
      sink.error(new Error("GraphQL operation text is missing"))
      return
    }
    const controller = new AbortController()
    fetch(url, {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
      headers: {
        ...headers,
        "content-type": "application/json",
        accept:
          "multipart/mixed, application/graphql-response+json, application/json",
      },
      body: JSON.stringify({
        operationName: operation.name,
        query: operation.text,
        variables,
      }),
    })
      .then(async (response) => {
        if (!response.ok) throw new GraphQLRequestError(response.status)
        const parts = await meros<Part>(response)
        if (parts instanceof Response) sink.next(await parts.json())
        else for await (const part of parts) if (part.json) sink.next(part.body)
        sink.complete()
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted)
          sink.error(error instanceof Error ? error : new Error(String(error)))
      })
    return () => controller.abort()
  })
}

type SubscriptionSink = {
  next: (value: GraphQLResponse) => void
  error: (error: Error) => void
  complete: () => void
}

type SharedSubscription = {
  sinks: Set<SubscriptionSink>
  stop: () => void
}

const activeSubscriptions = new Map<string, SharedSubscription>()

function subscriptionKey(
  operation: RequestParameters,
  variables: Variables,
  resumes: boolean
) {
  if (!resumes) return `${operation.name}:${JSON.stringify(variables)}`
  const rest = Object.fromEntries(
    Object.entries(variables).filter(([key]) => key !== "after")
  )
  return `${operation.name}:${JSON.stringify(rest)}`
}

/** Reopens an interrupted stream from its last cursor, delays repeated attempts, and shares identical active streams across subscribers. */
export const subscribeGraphQL: SubscribeFunction = (operation, variables) =>
  Observable.create<GraphQLResponse>((sink) => {
    const query = operation.text
    if (!query) {
      sink.error(new Error("GraphQL operation text is missing"))
      return
    }
    const resumes = /\$after\s*:/.test(query)
    const key = subscriptionKey(operation, variables, resumes)
    let shared = activeSubscriptions.get(key)
    if (!shared) {
      const sinks = new Set<SubscriptionSink>()
      const client = createClient({
        url: "/api/graphql",
        credentials: "same-origin",
        retryAttempts: 0,
      })
      let current = variables
      let stopped = false
      let failures = 0
      let dispose = () => {}
      const stop = () => {
        if (stopped) return
        stopped = true
        activeSubscriptions.delete(key)
        dispose()
      }
      const retry = (immediate: boolean) => {
        if (stopped) return
        const attempt = failures++
        if (immediate && attempt === 0) {
          open()
        } else {
          const delay = Math.min(
            2 ** Math.max(0, attempt - Number(immediate)),
            15
          )
          const wait = setTimeout(open, delay * 1000)
          dispose = () => clearTimeout(wait)
        }
      }
      const open = () => {
        let reopen = false
        dispose = client.subscribe<
          GraphQLResponseWithData["data"],
          GraphQLResponseWithData["extensions"]
        >(
          { query, operationName: operation.name, variables: current },
          {
            next: ({ data, errors, ...result }) => {
              if (
                errors?.some(
                  (error) => error.extensions?.code === "STREAM_REOPEN"
                )
              ) {
                reopen = true
                return
              }
              const update = data && Object.values(data)[0]
              if (update != null && !errors?.length) failures = 0
              if (
                resumes &&
                isRecord(update) &&
                typeof update.cursor === "string"
              )
                current = { ...current, after: update.cursor }
              const payload: GraphQLResponse = errors
                ? {
                    ...result,
                    ...(data ? { data } : {}),
                    errors: errors.map((error) => ({
                      ...error,
                      locations: error.locations && [...error.locations],
                      path: error.path && [...error.path],
                    })),
                  }
                : data
                  ? { ...result, data }
                  : {
                      ...result,
                      data: null,
                      extensions: result.extensions ?? {},
                    }
              for (const subscriber of [...sinks]) subscriber.next(payload)
            },
            error: (error) => {
              if (
                !(error instanceof NetworkError) ||
                (error.response &&
                  ![502, 503, 504].includes(error.response.status))
              ) {
                activeSubscriptions.delete(key)
                const wrapped =
                  error instanceof Error ? error : new Error(String(error))
                for (const subscriber of [...sinks]) subscriber.error(wrapped)
                return
              }
              retry(false)
            },
            // graphql-sse also completes after `dispose()`.
            complete: () => {
              if (stopped) return
              if (reopen) retry(true)
              else {
                activeSubscriptions.delete(key)
                for (const subscriber of [...sinks]) subscriber.complete()
              }
            },
          }
        )
      }
      shared = { sinks, stop }
      activeSubscriptions.set(key, shared)
      sinks.add(sink)
      open()
    } else {
      shared.sinks.add(sink)
    }
    const currentShared = shared
    return () => {
      currentShared.sinks.delete(sink)
      if (!currentShared.sinks.size) currentShared.stop()
    }
  })

const replayed = new Map<string, Part[]>()
const replaying = new Map<string, (part: Part) => void>()

function receive(...entries: Replay[]) {
  for (const [key, part] of entries) {
    const listener = replaying.get(key)
    if (listener) listener(part)
    else replayed.set(key, [...(replayed.get(key) ?? []), part])
  }
}

if (typeof window !== "undefined") {
  const queued = globalThis.__relayReplay
  globalThis.__relayReplay = { push: receive }
  if (Array.isArray(queued)) receive(...queued)
}

/** Replays the parts of a server-rendered query once, then posts to `/api/graphql`. */
export const fetchGraphQL: FetchFunction = (operation, variables) => {
  const key = replayKey(operation, variables)
  const parts = replayed.get(key)
  if (!parts)
    return requestGraphQL("/api/graphql", {}, operation, variables).map(
      relayPayloads
    )
  replayed.delete(key)
  return Observable.create<Part>((sink) => {
    const next = (part: Part) => {
      sink.next(part)
      if (part.hasNext) return
      replaying.delete(key)
      sink.complete()
    }
    replaying.set(key, next)
    parts.forEach(next)
    return () => replaying.delete(key)
  }).map(relayPayloads)
}

/** Queries with the cookie of server render `request` and keeps each part for the replay. */
export const serverRenderFetchGraphQL =
  (request: Promise<string>, rendered: Replay[]): FetchFunction =>
  (operation, variables) =>
    Observable.from(request)
      .mergeMap((id) => {
        const endpoint = ssrRequests.get(id)
        if (!endpoint) throw new Error("Server render request is missing")
        return requestGraphQL(
          endpoint.url,
          endpoint.headers,
          operation,
          variables
        ).do({
          next: (part) =>
            rendered.push([replayKey(operation, variables), part]),
        })
      })
      .map(relayPayloads)
