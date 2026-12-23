"use client"

import * as React from "react"

const noSubscription = () => () => {}

/**
 * Browser time zone. Server render and hydration use UTC so they match; the
 * client re-renders in local time after hydration.
 */
export function useTimeZone() {
  return React.useSyncExternalStore(
    noSubscription,
    () => Intl.DateTimeFormat().resolvedOptions().timeZone,
    () => "UTC"
  )
}
