"use client"

import {
  createContext,
  use,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"

import { GlobalMessagesToaster } from "@deployyy/ui/MessageStack"
import { ScrollArea } from "@deployyy/ui/ScrollArea"

import {
  createDrawerStore,
  DrawerContext,
  SPLIT_WIDTH,
  useDrawerSplit,
} from "./Drawer.tsx"

export type HeaderSlots = {
  title: HTMLElement
  filters: HTMLElement
  actions: HTMLElement
}

function createHeaderStore() {
  const nodes: Partial<Record<keyof HeaderSlots, HTMLElement | null>> = {}
  let slots: HeaderSlots | null = null
  const pages: string[] = []
  const listeners = new Set<() => void>()
  const emit = () => listeners.forEach((listener) => listener())
  const ref = (name: keyof HeaderSlots) => (node: HTMLElement | null) => {
    nodes[name] = node
    const { title, filters, actions } = nodes
    slots = title && filters && actions ? { title, filters, actions } : null
    emit()
  }
  const refs = {
    title: ref("title"),
    filters: ref("filters"),
    actions: ref("actions"),
  }
  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    refs,
    getSlots: () => slots,
    slotsOf: (page: string) => (pages.at(-1) === page ? slots : null),
    claim: (page: string) => {
      pages.push(page)
      emit()
      return () => {
        const idx = pages.indexOf(page)
        if (idx !== -1) pages.splice(idx, 1)
        emit()
      }
    },
  }
}

const HeaderContext = createContext<ReturnType<
  typeof createHeaderStore
> | null>(null)

function useHeaderStore() {
  const store = use(HeaderContext)
  if (!store) throw new Error("The header row needs ConsolePanels")
  return store
}

export function useHeaderTargets() {
  return useHeaderStore().refs
}

export function useHeaderSlots() {
  const store = useHeaderStore()
  const page = useId()
  useLayoutEffect(() => store.claim(page), [store, page])
  return useSyncExternalStore(
    store.subscribe,
    () => store.slotsOf(page),
    () => null
  )
}

/** Reads header portal targets without claiming ownership from the active `PageHeader`. */
export function useActiveHeaderSlots() {
  const store = useHeaderStore()
  return useSyncExternalStore(
    store.subscribe,
    store.getSlots,
    () => null
  )
}

/**
 * The Deployyy floating rounded page panel on the dark frame, with global
 * message bar, sticky topbar slot, split-panel drawer room, and drawer
 * containment. Identical visual structure to Deployyy Console.
 */
export function ConsolePanels({
  bar,
  barEnd,
  header,
  children,
}: {
  bar?: ReactNode
  barEnd?: ReactNode
  header: ReactNode
  children: ReactNode
}) {
  const [drawers] = useState(createDrawerStore)
  const split = useDrawerSplit(drawers)
  const [headerStore] = useState(createHeaderStore)
  const area = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!area.current) return
    drawers.setFrame(area.current)
    drawers.measure(area.current.getBoundingClientRect().width)
    const observer = new ResizeObserver(([entry]) =>
      drawers.measure(entry?.contentRect.width ?? 0)
    )
    observer.observe(area.current)
    return () => {
      observer.disconnect()
      drawers.setFrame(null)
    }
  }, [drawers])

  return (
    <DrawerContext value={drawers}>
      <HeaderContext value={headerStore}>
        <div className="group/console flex h-dvh min-w-0 flex-1 flex-col gap-0 p-1 pt-0 max-md:p-0 md:pl-0">
          <div
            data-testid="console-bar"
            className="relative z-40 flex h-12 shrink-0 items-center justify-between gap-2 px-1 max-md:px-2"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2">{bar}</div>
            <GlobalMessagesToaster />
            {barEnd ? (
              <div className="flex shrink-0 items-center gap-1">{barEnd}</div>
            ) : null}
          </div>
          <div
            ref={area}
            className="@container relative flex min-h-0 min-w-0 flex-1 [contain:layout_paint]"
          >
            <div
              data-layout-panel="page"
              className="@container-size relative h-full min-w-0 flex-1 rounded-container bg-background [contain:paint] [corner-shape:inherit] after:pointer-events-none after:absolute after:inset-0 after:z-40 after:rounded-[inherit] max-md:rounded-none dark:after:inset-ring dark:after:inset-ring-border"
            >
              <ScrollArea
                panel
                className="h-full"
                viewportClassName="scroll-pt-[calc(var(--console-topbar-height)+0.25rem)]"
              >
                {header}
                {children}
              </ScrollArea>
            </div>
            <div
              aria-hidden
              data-testid="console-split"
              style={{ width: split ? SPLIT_WIDTH : 0 }}
              className="shrink-0"
            />
          </div>
        </div>
      </HeaderContext>
    </DrawerContext>
  )
}
