"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { fetchQuery, useRelayEnvironment } from "react-relay"
import type {
  GraphQLTaggedNode,
  OperationType,
  Subscription,
} from "relay-runtime"
import { subscriptionErrorMessage } from "./subscriptionError"
import { toast } from "@deployyy/ui/lib/toast"

export function useQueryRefresh<T extends OperationType>(
  query: GraphQLTaggedNode,
  variables: T["variables"]
) {
  const environment = useRelayEnvironment()
  const [refreshing, setRefreshing] = useState(false)
  const request = useRef<Subscription | null>(null)

  useEffect(() => () => request.current?.unsubscribe(), [])

  const refresh = useCallback(() => {
    if (request.current && !request.current.closed) return
    setRefreshing(true)
    request.current = fetchQuery<T>(environment, query, variables, {
      fetchPolicy: "network-only",
    }).subscribe({
      complete: () => setRefreshing(false),
      error: (error: Error) => {
        setRefreshing(false)
        toast.error(subscriptionErrorMessage(error))
      },
    })
  }, [environment, query, variables])

  return [refreshing, refresh] as const
}
