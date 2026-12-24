"use client"

import { useSyncExternalStore } from "react"

const listeners = new Map<string, Set<() => void>>()

function subscribe(key: string, listener: () => void) {
  let set = listeners.get(key)
  if (!set) {
    set = new Set()
    listeners.set(key, set)
  }
  set.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === key) listener()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    set?.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

export function setStoredItem(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {}
  listeners.get(key)?.forEach((fn) => fn())
}

export function useStoredItem(key: string): string | null {
  return useSyncExternalStore(
    (listener) => subscribe(key, listener),
    () => {
      try {
        return localStorage.getItem(key)
      } catch {
        return null
      }
    },
    () => null
  )
}
