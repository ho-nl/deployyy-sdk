"use client"

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react"

const NOOP_SUBSCRIBE = () => () => {}
import { flushSync } from "react-dom"

import {
  Drawer as DrawerRoot,
  DrawerContent,
  DrawerPaint,
} from "@deployyy/ui/Drawer"
import { ScrollArea } from "@deployyy/ui/ScrollArea"
import { cn } from "@deployyy/ui/lib/utils"
import { layoutTransition } from "./layoutTransition.ts"

export type DrawerSize = "small" | "medium" | "large"

const SIZES: Record<DrawerSize, string> = {
  small: "36rem",
  medium: "56rem",
  large: "80rem",
}

/** The width of the split panel beside the page, matching `SIZES.small` + 4px gap. */
export const SPLIT_WIDTH = `calc(${SIZES.small} + 0.25rem)`

const widthOf = (size: DrawerSize, below: string | null) =>
  `min(${SIZES[size]}, ${below === null ? "100cqw" : `${below} - 10cqw`})`

const LOOK =
  "bg-background text-foreground [--drawer-close-top:calc((var(--console-topbar-height)-var(--spacing)*7)/2)] after:hidden data-[swipe-direction=right]:rounded-container max-md:data-[swipe-direction=right]:rounded-none dark:inset-ring dark:inset-ring-border"

type DrawerState = {
  open: boolean
  label: string
  size: DrawerSize
  cover: boolean
  allowSplit: boolean
  depth: number
}

type Placed = {
  id: string
  size: DrawerSize
  width: string
  split: boolean
  covered: boolean
  overSplit: boolean
}

const NO_DRAWERS: readonly Placed[] = []

const CLOSED: Placed = {
  id: "",
  size: "small",
  width: "100cqw",
  split: false,
  covered: false,
  overSplit: false,
}

const rem = () =>
  typeof getComputedStyle === "function"
    ? parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
    : 16

export function createDrawerStore() {
  const drawers = new Map<
    string,
    DrawerState & { opened: number; close?: () => void }
  >()
  const listeners = new Set<() => void>()
  const pages: HTMLElement[] = []
  let frame: HTMLElement | null = null
  let room = 0
  let opened = 0
  let placed = NO_DRAWERS
  let waiting = false
  const emit = () => listeners.forEach((listener) => listener())

  const pageWidth = () => {
    const page = pages.at(-1)
    const width = page ? parseFloat(getComputedStyle(page).maxWidth) : NaN
    return Number.isNaN(width) ? null : width
  }

  const place = (): readonly Placed[] => {
    const open = [...drawers]
      .filter(([, drawer]) => drawer.open)
      .sort(([, a], [, b]) => a.depth - b.depth || a.opened - b.opened)
    if (!open.length) return NO_DRAWERS
    const page = pageWidth()
    const split =
      open[0]?.[1].allowSplit &&
      open[0][1].size === "small" &&
      page !== null &&
      room >= page + (parseFloat(SIZES.small) + 0.25) * rem()
    const widths = open.reduce<string[]>(
      (all, [, drawer], index) => [
        ...all,
        widthOf(drawer.size, drawer.cover ? null : (all[index - 1] ?? null)),
      ],
      []
    )
    return open.map(([id, drawer], index) => ({
      id,
      size: drawer.size,
      width: widths[index] ?? "100cqw",
      split: !index && split,
      covered: index < open.length - 1,
      overSplit: index === 1 && split,
    }))
  }

  const apply = () => {
    waiting = false
    placed = place()
    emit()
  }

  const update = (animate: boolean) => {
    const next = place()
    const same =
      next.length === placed.length &&
      next.every(
        (drawer, index) =>
          JSON.stringify(drawer) === JSON.stringify(placed[index])
      )
    if (same || waiting) return
    const splits = !!next[0]?.split !== !!placed[0]?.split
    const moves =
      next.length !== placed.length ||
      next.some((drawer, index) => drawer.id !== placed[index]?.id)
    if (animate && splits && moves) {
      waiting = true
      return layoutTransition(apply, next[0]?.split ? "open" : "close")
    }
    if (!animate && typeof document !== "undefined" && "layoutTransition" in document.documentElement.dataset) {
      return flushSync(apply)
    }
    apply()
  }

  const claimPage = (node: HTMLElement | null) => {
    if (!node) return
    pages.push(node)
    update(false)
    return () => {
      const idx = pages.indexOf(node)
      if (idx !== -1) pages.splice(idx, 1)
      update(false)
    }
  }

  return {
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    getPlaced: () => placed,
    getFrame: () => frame,
    placeOf: (id: string) => placed.find((drawer) => drawer.id === id),
    setFrame: (node: HTMLElement | null) => {
      frame = node
      emit()
    },
    measure: (width: number) => {
      room = width
      update(false)
    },
    claimPage,
    sync: (id: string, state: DrawerState, close?: () => void) => {
      const previous = drawers.get(id)
      const wasOpen = previous?.open ?? false
      drawers.set(id, {
        ...state,
        opened: state.open && !wasOpen ? ++opened : (previous?.opened ?? 0),
        close,
      })
      update(state.open !== wasOpen)
    },
    remove: (id: string) => {
      const had = drawers.get(id)?.open ?? false
      drawers.delete(id)
      update(had)
    },
    dismiss: (id: string, event: MouseEvent | null) => {
      if (event) {
        const target = event.target instanceof Element ? event.target : null
        if (target?.closest("[data-drawer-keep]")) return
      }
      drawers.get(id)?.close?.()
    },
  }
}

export type DrawerStore = ReturnType<typeof createDrawerStore>

export const DrawerContext = createContext<DrawerStore | null>(null)
const DepthContext = createContext(0)
const SizeContext = createContext<DrawerSize>("small")
const PaintContext = createContext<string | null>(null)

export function useDrawerSplit(store: DrawerStore): boolean {
  return useSyncExternalStore(
    store.subscribe,
    () => Boolean(store.getPlaced()[0]?.split),
    () => false
  )
}

export function useDrawerPage() {
  const store = use(DrawerContext)
  return useCallback(
    (node: HTMLElement | null) => {
      if (!store || !node) return
      return store.claimPage(node)
    },
    [store]
  )
}

export function Drawer({
  open,
  onOpenChange,
  onOpenChangeComplete,
  label,
  size = "small",
  cover = false,
  allowSplit = true,
  paint = false,
  children,
}: {
  open: boolean
  onOpenChange?: (open: boolean) => void
  onOpenChangeComplete?: (open: boolean) => void
  label: string
  size?: DrawerSize
  cover?: boolean
  allowSplit?: boolean
  paint?: boolean
  children: ReactNode
}) {
  const store = use(DrawerContext)
  const depth = use(DepthContext)
  const parentPaint = use(PaintContext)
  const id = useId()
  const popup = useRef<HTMLDivElement>(null)
  const [instant, setInstant] = useState(false)

  useLayoutEffect(() => {
    if (!store || paint) return
    store.sync(
      id,
      { open, label, size, cover, allowSplit, depth },
      onOpenChange ? () => onOpenChange(false) : undefined
    )
  }, [store, paint, id, open, label, size, cover, allowSplit, depth, onOpenChange])

  useEffect(() => {
    if (!store || paint) return
    return () => store.remove(id)
  }, [store, paint, id])

  const placed = useSyncExternalStore(
    store ? store.subscribe : NOOP_SUBSCRIBE,
    () => (store ? store.placeOf(id) : undefined),
    () => undefined
  )
  const frame = useSyncExternalStore(
    store ? store.subscribe : NOOP_SUBSCRIBE,
    () => (store ? store.getFrame() : null),
    () => null
  )

  const lastPlaced = useRef<Placed>(CLOSED)
  if (placed) lastPlaced.current = placed
  const shown = placed ?? lastPlaced.current
  const split = Boolean(placed?.split)
  const paintWidth = widthOf(size, cover ? null : parentPaint)

  const [appear, setAppear] = useState(false)
  const prevSplit = useRef(split)
  if (prevSplit.current !== split) {
    prevSplit.current = split
    if (
      split &&
      typeof document !== "undefined" &&
      "layoutTransition" in document.documentElement.dataset
    ) {
      setAppear(true)
      setInstant(true)
    } else {
      setAppear(false)
    }
  }

  const content = (
    <DepthContext value={depth + 1}>
      <SizeContext value={size}>
        <ScrollArea
          panel
          className="h-full"
          viewportClassName="scroll-pt-[calc(var(--console-topbar-height)+0.25rem)]"
        >
          {children}
        </ScrollArea>
      </SizeContext>
    </DepthContext>
  )

  if (paint) {
    return (
      <DrawerPaint
        stacking="beside"
        swipeDirection="right"
        backdrop={!depth}
        showCloseButton={!!onOpenChange}
        aria-label={label}
        data-size={size}
        style={{ "--drawer-content-width": paintWidth } as React.CSSProperties}
        className={LOOK}
      >
        <PaintContext value={paintWidth}>{content}</PaintContext>
      </DrawerPaint>
    )
  }

  return (
    <DrawerRoot
      open={Boolean(placed)}
      modal={!split}
      disablePointerDismissal={split}
      swipeDirection="right"
      onOpenChange={(next, { reason, event }) => {
        if (!next && store) {
          store.dismiss(
            id,
            reason === "outside-press" && event instanceof MouseEvent
              ? event
              : null
          )
        }
      }}
      onOpenChangeComplete={(next) => {
        if (next) setInstant(false)
        onOpenChangeComplete?.(next)
      }}
    >
      <DrawerContent
        ref={popup}
        container={frame}
        stacking="beside"
        nestedBackdrop={shown.overSplit}
        showCloseButton={!!onOpenChange}
        instant={instant}
        aria-label={label}
        initialFocus={(openType) => openType === "keyboard" || popup.current}
        data-layout-panel="drawer"
        data-testid="console-drawer"
        data-drawer-id={id}
        data-size={shown.size}
        data-split={split || undefined}
        style={{ "--drawer-content-width": shown.width } as React.CSSProperties}
        className={cn(
          LOOK,
          shown.covered && "brightness-95",
          split &&
            "shadow-none transition-none data-[swipe-direction=right]:[--closed-transform:none]",
          appear &&
            "animate-[console-panel-in_1600ms_var(--ease-emphasized)_100ms_backwards] motion-reduce:animate-none"
        )}
      >
        {content}
      </DrawerContent>
    </DrawerRoot>
  )
}

export function DrawerHeader({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="drawer-header"
      className="sticky top-0 z-30 flex h-(--console-topbar-height) shrink-0 topbar-scroll items-center gap-2 px-4 pr-14 text-sm font-medium"
    >
      {children}
    </div>
  )
}

export function DrawerBody({ children }: { children: ReactNode }) {
  return (
    <div
      data-slot="drawer-body"
      className={cn(
        "mx-auto grid w-full grid-cols-[minmax(0,1fr)] gap-4 p-(--page-padding) [--page-padding:1rem]",
        use(SizeContext) === "small" && "max-w-[51rem]"
      )}
    >
      {children}
    </div>
  )
}

export function DrawerSections({ children }: { children: ReactNode }) {
  return <div className="grid min-w-0 gap-6">{children}</div>
}

export function Section({
  title,
  description,
  aside,
  note,
  children,
}: {
  title: string
  description?: string
  aside?: ReactNode
  note?: string
  children: ReactNode
}) {
  return (
    <section className="grid min-w-0 gap-2 text-sm">
      {aside ? (
        <div className="flex min-w-0 items-start justify-between gap-4">
          <h3 className="font-medium">{title}</h3>
          {aside}
        </div>
      ) : (
        <h3 className="font-medium">{title}</h3>
      )}
      {description ? (
        <p className="-mt-2 text-muted-foreground">{description}</p>
      ) : null}
      {children}
      {note ? <p className="text-muted-foreground">{note}</p> : null}
    </section>
  )
}

export function Facts({ children }: { children: ReactNode }) {
  return (
    <dl className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-4 gap-y-2 *:break-words [&>dt]:text-muted-foreground">
      {children}
    </dl>
  )
}

export function Fact({
  term,
  title,
  children,
}: {
  term: string
  title?: string
  children: ReactNode
}) {
  return (
    <>
      <dt>{term}</dt>
      <dd title={title}>{children}</dd>
    </>
  )
}
