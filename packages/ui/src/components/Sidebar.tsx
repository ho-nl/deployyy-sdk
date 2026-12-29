"use client"

import * as React from "react"
import { mergeProps } from "@base-ui/react/merge-props"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { useRender } from "@base-ui/react/use-render"
import { useT } from "@deployyy/ui/I18n"
import { cva, type VariantProps } from "class-variance-authority"
import { PanelLeftIcon } from "lucide-react"

import { MOBILE, useMediaQuery } from "../hooks/useMediaQuery"
import { ScrollArea } from "./ScrollArea"
import { cn } from "../lib/utils"
import { Button } from "./Button"
import { Input } from "./Input"
import { Separator } from "./Separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "./Sheet"
import { Skeleton } from "./Skeleton"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./Tooltip"

const SIDEBAR_OVERRIDE_KEY = "sidebar-override"
const SIDEBAR_WIDTH = "13.75rem"
const SIDEBAR_WIDTH_MOBILE = "18rem"
const SIDEBAR_WIDTH_ICON = "3.75rem"
const SIDEBAR_WIDTH_SECONDARY = "15rem"
const SIDEBAR_KEYBOARD_SHORTCUT = "b"

/** True when focus is in a text field or contenteditable (where ⌘B is bold). */
function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true

  if (target instanceof HTMLTextAreaElement) return true
  return target instanceof HTMLInputElement && !NON_TEXT_INPUTS.has(target.type)
}

/** Input types that do not take text. */
const NON_TEXT_INPUTS = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
])

type SidebarState = "open" | "close"
type SidebarMode = `${"prefer" | "override"}-${SidebarState}`

type SidebarSnapshot = {
  mode: SidebarMode
  /** The state the user chose against the mode's state. */
  override: SidebarState | null
  /** True once the navigation renders: the store then matches the CSS paint. */
  ready: boolean
  /** True while a secondary sidebar (such as Settings) condenses the primary rail. */
  secondaryOpen: boolean
}

const SERVER_SNAPSHOT: SidebarSnapshot = {
  mode: "prefer-open",
  override: null,
  ready: false,
  secondaryOpen: false,
}

const stateOf = (mode: SidebarMode): SidebarState =>
  mode.endsWith("open") ? "open" : "close"

const openOf = ({ mode, override }: SidebarSnapshot) =>
  (override ?? stateOf(mode)) === "open"

function readOverride(): SidebarState | null {
  try {
    const value = window.localStorage.getItem(SIDEBAR_OVERRIDE_KEY)
    return value === "open" || value === "close" ? value : null
  } catch {
    return null
  }
}

function writeOverride(override: SidebarState | null) {
  // The CSS paints the override before hydration and while the store renders the server snapshot.
  if (override) document.documentElement.dataset.sidebarOverride = override
  else delete document.documentElement.dataset.sidebarOverride
  try {
    if (override) window.localStorage.setItem(SIDEBAR_OVERRIDE_KEY, override)
    else window.localStorage.removeItem(SIDEBAR_OVERRIDE_KEY)
  } catch {
    // Without storage the override lasts until the next document load.
  }
}

/** A store, not context state: a context change makes a streaming page drop its server HTML. */
function createSidebarStore() {
  let snapshot: SidebarSnapshot = {
    ...SERVER_SNAPSHOT,
    override: typeof window === "undefined" ? null : readOverride(),
  }
  const listeners = new Set<() => void>()
  const update = (patch: Partial<SidebarSnapshot>) => {
    snapshot = { ...snapshot, ...patch }
    listeners.forEach((listener) => listener())
  }
  return {
    getSnapshot: () => snapshot,
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    setMode: (mode: SidebarMode) => {
      const { override } = snapshot
      if (mode.startsWith("override") && override !== stateOf(mode)) {
        writeOverride(null)
        update({ mode, override: null })
      } else update({ mode })
    },
    setReady: () => update({ ready: true }),
    setSecondaryOpen: (secondaryOpen: boolean) => {
      if (snapshot.secondaryOpen !== secondaryOpen) update({ secondaryOpen })
    },
    toggle: () => {
      if (snapshot.secondaryOpen) return
      const next = openOf(snapshot) ? "close" : "open"
      const override = next === stateOf(snapshot.mode) ? null : next
      writeOverride(override)
      update({ override })
    },
  }
}

type SidebarContextProps = {
  store: ReturnType<typeof createSidebarStore>
  openMobile: boolean
  setOpenMobile: (open: boolean | ((open: boolean) => boolean)) => void
  toggleSidebar: () => void
}

const SidebarContext = React.createContext<SidebarContextProps | null>(null)

/**
 * Reads the viewport and the store per consumer: a context change reaching a
 * still-streaming Suspense boundary makes React discard its server HTML and
 * render on the client (a large flow diagram stuck on its loader on phones).
 */
function useSidebar() {
  const context = React.useContext(SidebarContext)
  const isMobile = useMediaQuery(MOBILE)
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.")
  }
  const snapshot = React.useSyncExternalStore(
    context.store.subscribe,
    context.store.getSnapshot,
    () => SERVER_SNAPSHOT
  )
  const open = openOf(snapshot)
  const folded = !open || snapshot.secondaryOpen

  return {
    ...context,
    isMobile,
    open,
    folded,
    secondaryOpen: snapshot.secondaryOpen,
    state: folded ? ("collapsed" as const) : ("expanded" as const),
    ready: snapshot.ready,
    setMode: context.store.setMode,
    setReady: context.store.setReady,
    setSecondaryOpen: context.store.setSecondaryOpen,
  }
}

function SidebarProvider({
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div">) {
  const [openMobile, setOpenMobile] = React.useState(false)
  const [store] = React.useState(createSidebarStore)

  const toggleSidebar = React.useCallback(() => {
    return window.matchMedia(MOBILE).matches
      ? setOpenMobile((open) => !open)
      : store.toggle()
  }, [store])

  // ⌘B toggles the sidebar, except while typing. That case does not call
  // preventDefault().
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key !== SIDEBAR_KEYBOARD_SHORTCUT ||
        !(event.metaKey || event.ctrlKey)
      ) {
        return
      }
      if (isTyping(event.target)) return

      event.preventDefault()
      toggleSidebar()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [toggleSidebar])

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({ store, openMobile, setOpenMobile, toggleSidebar }),
    [store, openMobile, toggleSidebar]
  )

  return (
    <SidebarContext.Provider value={contextValue}>
      {/* The stored override paints before hydration; the store keeps the attribute in sync. */}
      <script
        dangerouslySetInnerHTML={{
          __html: `try{var o=localStorage.getItem("${SIDEBAR_OVERRIDE_KEY}");if(o)document.documentElement.dataset.sidebarOverride=o}catch(e){}`,
        }}
      />
      <div
        data-slot="sidebar-wrapper"
        style={{
          "--sidebar-width": SIDEBAR_WIDTH,
          "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
          "--sidebar-width-secondary": SIDEBAR_WIDTH_SECONDARY,
          ...style,
        }}
        className={cn(
          "group/sidebar-wrapper flex min-h-dvh w-full has-data-[variant=inset]:bg-sidebar",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  )
}

/** Paints a mode before hydration; `sidebar-folded` reads the marker. */
function SidebarModePaint({ mode }: { mode: SidebarMode }) {
  const { ready } = useSidebar()
  return ready ? null : <span hidden data-sidebar-mode={mode} />
}

/** The sidebar mode of a page, while it is mounted. Without one, a page is `prefer-open`. */
function SidebarMode({ mode }: { mode: SidebarMode }) {
  const { setMode } = useSidebar()
  React.useEffect(() => {
    setMode(mode)
    return () => setMode(SERVER_SNAPSHOT.mode)
  }, [mode, setMode])
  return <SidebarModePaint mode={mode} />
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  children,
  dir,
  ...props
}: React.ComponentProps<"div"> & {
  side?: "left" | "right"
  variant?: "sidebar" | "floating" | "inset"
  collapsible?: "offcanvas" | "icon" | "none"
}) {
  const t = useT()
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar()

  if (collapsible === "none") {
    return (
      <div
        data-slot="sidebar"
        className={cn(
          "flex h-full w-(--sidebar-width) flex-col bg-sidebar text-sidebar-foreground",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile} {...props}>
        <SheetContent
          dir={dir}
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          className="dark w-(--sidebar-width) bg-sidebar p-0 text-sidebar-foreground"
          showCloseButton={false}
          style={{
            "--sidebar-width": SIDEBAR_WIDTH_MOBILE,
          }}
          side={side}
        >
          <SheetHeader className="sr-only">
            <SheetTitle>{t("Sidebar")}</SheetTitle>
            <SheetDescription>{t("Navigation")}</SheetDescription>
          </SheetHeader>
          <div className="flex h-full w-full flex-col">{children}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div
      className="group peer dark relative hidden text-sidebar-foreground md:block"
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      {/* Desktop sidebar gap. */}
      <div
        data-slot="sidebar-gap"
        className={cn(
          "relative w-(--sidebar-width) bg-transparent transition-[width] duration-250 ease-emphasized motion-reduce:transition-none",
          "group-data-[collapsible=offcanvas]:w-0",
          "group-data-[side=right]:rotate-180",
          variant === "floating" || variant === "inset"
            ? "sidebar-folded:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
            : "sidebar-folded:w-(--sidebar-width-icon)"
        )}
      />
      <div
        data-slot="sidebar-container"
        data-side={side}
        className={cn(
          "absolute inset-y-0 z-10 hidden w-(--sidebar-width) transition-[width] duration-250 ease-emphasized data-[side=left]:left-0 data-[side=left]:group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)] data-[side=right]:right-0 data-[side=right]:group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)] motion-reduce:transition-none md:flex",
          variant === "floating" || variant === "inset"
            ? "p-2 sidebar-folded:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]"
            : "sidebar-folded:w-(--sidebar-width-icon)",
          className
        )}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className="flex size-full flex-col bg-sidebar group-data-[variant=floating]:rounded-container group-data-[variant=floating]:shadow-container"
        >
          {children}
        </div>
      </div>
    </div>
  )
}

/** Dark tooltip surface for controls on the dark sidebar frame. */
const SIDEBAR_TOOLTIP_CLASS =
  "dark bg-[#141414] text-sidebar-accent-foreground ring-1 ring-white/10"

/**
 * `direction` is fixed per instance ("collapse" in the expanded header,
 * "expand" overlaid on the collapsed logo), not derived from `state`: the
 * shell server-renders `expanded`, so a derived label would flash wrong.
 */
function SidebarTrigger({
  className,
  onClick,
  direction = "collapse",
  tooltip,
  shortcut,
  ...props
}: React.ComponentProps<typeof Button> & {
  direction?: "collapse" | "expand"
  tooltip?: string
  shortcut?: string[]
}) {
  const t = useT()
  const { toggleSidebar, isMobile } = useSidebar()
  const expands = direction === "expand"
  const label =
    tooltip ?? (expands ? t("Expand navigation") : t("Collapse navigation"))

  const button = (
    <Button
      // Distinct values so strict-mode locators match one trigger.
      data-sidebar={expands ? "trigger-rail" : "trigger"}
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      className={cn(
        "h-[30px] w-8 rounded-popover text-sidebar-foreground/75 transition-[opacity,scale,filter,background-color,color] duration-250 ease-emphasized hover:bg-sidebar-hover hover:text-sidebar-accent-foreground motion-reduce:transition-none",
        className
      )}
      onClick={(event) => {
        onClick?.(event)
        toggleSidebar()
      }}
      {...props}
    >
      <PanelLeftIcon
        className="size-4"
        data-testid={expands ? "sidebar-icon-expand" : "sidebar-icon-collapse"}
      />
      <span className="sr-only">{label}</span>
    </Button>
  )

  if (!tooltip || isMobile) return button

  return (
    <Tooltip>
      <TooltipTrigger render={button} />
      <TooltipContent
        side="right"
        sideOffset={8}
        className={SIDEBAR_TOOLTIP_CLASS}
      >
        <span className="flex items-center gap-2">
          <span>{label}</span>
          {shortcut?.length ? (
            <span className="inline-flex items-center gap-0.5">
              {shortcut.map((key) => (
                <kbd
                  key={key}
                  data-slot="kbd"
                  className="inline-flex h-4 min-w-4 items-center justify-center rounded bg-white/12 px-1 font-sans text-[11px] font-medium text-sidebar-foreground"
                >
                  {key}
                </kbd>
              ))}
            </span>
          ) : null}
        </span>
      </TooltipContent>
    </Tooltip>
  )
}

function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
  const t = useT()
  const { toggleSidebar } = useSidebar()

  return (
    <button
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label={t("Toggle sidebar")}
      tabIndex={-1}
      onClick={toggleSidebar}
      title={t("Toggle sidebar")}
      className={cn(
        "absolute inset-y-0 z-20 hidden w-4 transition-all ease-linear group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-0 after:start-1/2 after:w-[2px] hover:after:bg-sidebar-border sm:flex ltr:-translate-x-1/2 rtl:-translate-x-1/2",
        "in-data-[side=left]:cursor-w-resize in-data-[side=right]:cursor-e-resize",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
        "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full hover:group-data-[collapsible=offcanvas]:bg-sidebar",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2",
        "[[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
        className
      )}
      {...props}
    />
  )
}

/**
 * `min-w-0`: a flex item's default `min-width: auto` is its content's
 * min-content width, so a long log line or commit message would widen the
 * content area past the viewport instead of scrolling or truncating inside it.
 */
function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "relative flex w-full min-w-0 flex-1 flex-col bg-background md:peer-data-[variant=inset]:m-2 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-container md:peer-data-[variant=inset]:shadow-container md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2",
        className
      )}
      {...props}
    />
  )
}

function SidebarInput({
  className,
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      className={cn("h-8 w-full bg-background shadow-none", className)}
      {...props}
    />
  )
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  )
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("flex flex-col gap-1 px-3 pt-2 pb-2.5", className)}
      {...props}
    />
  )
}

function SidebarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("mx-2 w-auto bg-sidebar-border", className)}
      {...props}
    />
  )
}

/** `className` styles the scrolling box of the items. */
function SidebarContent({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <ScrollArea
      data-slot="sidebar-content"
      data-sidebar="content"
      className="min-h-0 flex-1 sidebar-folded:*:data-[slot=scroll-area-scrollbar]:hidden"
      viewportClassName={cn(
        "flex flex-col gap-2 sidebar-folded:overflow-hidden!",
        className
      )}
      {...props}
    >
      {children}
    </ScrollArea>
  )
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col py-1.5", className)}
      {...props}
    />
  )
}

function SidebarGroupLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div"> & React.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex h-7 shrink-0 items-center gap-1 rounded-popover px-2.5 text-xs font-medium tracking-normal text-sidebar-muted-foreground outline-hidden transition-[margin,opacity] duration-250 ease-emphasized focus-visible:outline-2 focus-visible:outline-sidebar-ring focus-visible:outline-solid motion-reduce:transition-none sidebar-folded:-mt-7 sidebar-folded:opacity-0 [&>svg]:size-3.5 [&>svg]:shrink-0",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "sidebar-group-label",
      sidebar: "group-label",
    },
  })
}

function SidebarGroupAction({
  className,
  render,
  ...props
}: useRender.ComponentProps<"button"> & React.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          "absolute top-3.5 right-3 flex aspect-square w-5 items-center justify-center rounded-element p-0 text-sidebar-foreground ring-sidebar-ring outline-hidden transition-transform after:absolute after:-inset-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 md:after:hidden sidebar-folded:hidden [&>svg]:size-4 [&>svg]:shrink-0",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "sidebar-group-action",
      sidebar: "group-action",
    },
  })
}

function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full text-sm", className)}
      {...props}
    />
  )
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("flex w-full min-w-0 flex-col", className)}
      {...props}
    />
  )
}

function SidebarMenuItem({
  index,
  style,
  className,
  ...props
}: React.ComponentProps<"li"> & { index?: number }) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      data-nav-stagger={index === undefined ? undefined : ""}
      style={
        index === undefined ? style : { ...style, "--nav-index": String(index) }
      }
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  )
}

const sidebarMenuButtonVariants = cva(
  "peer/menu-button group/menu-button flex w-full items-center gap-2.5 overflow-hidden rounded-popover px-2.5 text-left text-sm font-[450] whitespace-nowrap text-sidebar-foreground outline-hidden transition-colors duration-150 group-has-data-[sidebar=menu-action]/menu-item:pr-8 not-data-active:not-active:hover:bg-sidebar-hover not-data-active:not-active:hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring focus-visible:outline-solid active:bg-sidebar-accent active:font-medium active:text-sidebar-accent-foreground active:shadow-nav-selected disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 motion-reduce:transition-none data-open:bg-sidebar-hover data-open:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground data-active:shadow-nav-selected [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-muted-foreground [&>svg]:transition-colors [&>svg]:duration-150 hover:[&>svg]:text-sidebar-accent-foreground data-open:[&>svg]:text-sidebar-accent-foreground data-active:[&>svg]:text-sidebar-accent-foreground",
  {
    variants: {
      variant: {
        default: "",
        outline:
          "bg-sidebar-accent shadow-nav-selected hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      },
      size: {
        default: "h-[30px] text-sm",
        sm: "h-[30px] text-sm",
        lg: "h-[34px] text-sm sidebar-folded:size-9 sidebar-folded:justify-center sidebar-folded:gap-0 sidebar-folded:px-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function SidebarMenuButton({
  render,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  ...props
}: useRender.ComponentProps<"button"> &
  React.ComponentProps<"button"> & {
    isActive?: boolean
    tooltip?: string | React.ComponentProps<typeof TooltipContent>
  } & VariantProps<typeof sidebarMenuButtonVariants>) {
  const { isMobile, folded } = useSidebar()
  const comp = useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(sidebarMenuButtonVariants({ variant, size }), className),
      },
      props
    ),
    render: !tooltip ? render : <TooltipTrigger render={render} />,
    state: {
      slot: "sidebar-menu-button",
      sidebar: "menu-button",
      size,
      active: isActive,
    },
  })

  if (!tooltip) {
    return comp
  }

  if (typeof tooltip === "string") {
    tooltip = {
      children: tooltip,
    }
  }

  return (
    <Tooltip>
      {comp}
      <TooltipContent
        side="right"
        sideOffset={10}
        align="center"
        hidden={!folded || isMobile}
        className={SIDEBAR_TOOLTIP_CLASS}
        {...tooltip}
      />
    </Tooltip>
  )
}

function SidebarMenuAction({
  className,
  render,
  showOnHover = false,
  ...props
}: useRender.ComponentProps<"button"> &
  React.ComponentProps<"button"> & {
    showOnHover?: boolean
  }) {
  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(
      {
        className: cn(
          "absolute top-1.5 right-1 flex aspect-square w-5 items-center justify-center rounded-element p-0 text-sidebar-foreground ring-sidebar-ring outline-hidden transition-transform peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 after:absolute after:-inset-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 md:after:hidden sidebar-folded:hidden [&>svg]:size-4 [&>svg]:shrink-0",
          showOnHover &&
            "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 peer-data-active/menu-button:text-sidebar-accent-foreground aria-expanded:opacity-100 md:opacity-0",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "sidebar-menu-action",
      sidebar: "menu-action",
    },
  })
}

function SidebarMenuBadge({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "pointer-events-none absolute right-1.5 flex h-5 min-w-5 items-center justify-center rounded-tag bg-sidebar-accent px-1.5 text-xs font-medium text-sidebar-foreground tabular-nums select-none peer-hover/menu-button:text-sidebar-accent-foreground peer-data-[size=default]/menu-button:top-1.5 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1 peer-data-active/menu-button:text-sidebar-accent-foreground sidebar-folded:hidden",
        className
      )}
      {...props}
    />
  )
}

// Skeleton widths cycled deterministically: Math.random() at render time
// blocks prerendering under Cache Components and desyncs hydration.
const SIDEBAR_SKELETON_WIDTHS = ["58%", "72%", "63%", "85%", "51%", "78%"]
let sidebarSkeletonCursor = 0

function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & {
  showIcon?: boolean
}) {
  const [width] = React.useState(() => {
    const next =
      SIDEBAR_SKELETON_WIDTHS[
        sidebarSkeletonCursor % SIDEBAR_SKELETON_WIDTHS.length
      ]
    sidebarSkeletonCursor += 1
    return next
  })

  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn(
        "flex h-8 items-center gap-2 rounded-element px-2",
        className
      )}
      {...props}
    >
      {showIcon && (
        <Skeleton
          className="size-4 rounded-element"
          data-sidebar="menu-skeleton-icon"
        />
      )}
      <Skeleton
        className="h-4 max-w-(--skeleton-width) flex-1"
        data-sidebar="menu-skeleton-text"
        style={{
          "--skeleton-width": width,
        }}
      />
    </div>
  )
}

function SidebarMenuSub({
  open = true,
  className,
  children,
  ...props
}: React.ComponentProps<"ul"> & { open?: boolean }) {
  return (
    <div
      data-slot="sidebar-menu-sub-collapse"
      data-open={open ? "true" : "false"}
      aria-hidden={!open || undefined}
      inert={!open || undefined}
      className="sidebar-folded:hidden"
    >
      <div className="min-h-0 overflow-hidden">
        <ul
          data-slot="sidebar-menu-sub"
          data-sidebar="menu-sub"
          className={cn("flex min-w-0 flex-col pt-0.5", className)}
          {...props}
        >
          {children}
        </ul>
      </div>
    </div>
  )
}

function SidebarMenuSubItem({
  index,
  style,
  className,
  ...props
}: React.ComponentProps<"li"> & { index?: number }) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      style={
        index === undefined
          ? style
          : { ...style, "--subnav-index": String(index) }
      }
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  )
}

function SidebarMenuSubButton({
  render,
  size = "md",
  isActive = false,
  className,
  ...props
}: useRender.ComponentProps<"a"> &
  React.ComponentProps<"a"> & {
    size?: "sm" | "md"
    isActive?: boolean
  }) {
  return useRender({
    defaultTagName: "a",
    props: mergeProps<"a">(
      {
        className: cn(
          "flex h-[30px] min-w-0 items-center gap-2 overflow-hidden rounded-popover pr-2.5 pl-9 text-sm font-[450] text-sidebar-muted-foreground outline-hidden transition-colors duration-150 hover:bg-sidebar-hover hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring focus-visible:outline-solid active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground data-active:shadow-nav-selected sidebar-folded:hidden [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-sidebar-accent-foreground",
          className
        ),
      },
      props
    ),
    render,
    state: {
      slot: "sidebar-menu-sub-button",
      sidebar: "menu-sub-button",
      size,
      active: isActive,
    },
  })
}

/** Hover/focus flyout popover anchored to a collapsed rail icon, matching Shopify's condensed submenu menu. */
function SidebarFlyout({
  trigger,
  nativeButton = true,
  children,
}: {
  trigger: React.ReactElement
  nativeButton?: boolean
  children: (close: () => void) => React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger
        openOnHover
        delay={50}
        closeDelay={140}
        nativeButton={nativeButton}
        render={trigger}
      />
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner
          side="right"
          align="start"
          sideOffset={10}
          collisionPadding={12}
          className="isolate z-50"
        >
          <PopoverPrimitive.Popup
            data-slot="sidebar-flyout"
            initialFocus={false}
            className="dark z-50 flex min-w-[188px] origin-(--transform-origin) flex-col gap-0.5 rounded-popover bg-[#141414] p-1.5 text-sm text-sidebar-foreground shadow-popover ring-1 ring-white/10 outline-hidden duration-200 ease-emphasized motion-reduce:animate-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95"
          >
            {children(() => setOpen(false))}
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
}

/**
 * Always-mounted desktop width slot for the secondary sidebar so opening and
 * closing synchronize 1:1 with the primary rail's 250ms width transition.
 */
function SidebarSecondarySlot({
  open,
  children,
}: {
  open: boolean
  children: React.ReactNode
}) {
  const { setSecondaryOpen } = useSidebar()
  const [kept, setKept] = React.useState<React.ReactNode>(
    open ? children : null
  )
  if (open && children && kept !== children) {
    setKept(children)
  }

  React.useEffect(() => {
    setSecondaryOpen(open)
    return () => setSecondaryOpen(false)
  }, [open, setSecondaryOpen])

  React.useEffect(() => {
    if (open || !kept) return
    const delay = matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 0
      : 260
    const timer = window.setTimeout(() => setKept(null), delay)
    return () => window.clearTimeout(timer)
  }, [open, kept])

  return (
    <div
      data-slot="sidebar-secondary-slot"
      data-sidebar-secondary={open ? "open" : "closed"}
      aria-hidden={!open || undefined}
      inert={!open || undefined}
      onTransitionEnd={(event) => {
        if (!open && event.propertyName === "width") setKept(null)
      }}
      className="hidden h-full w-0 shrink-0 overflow-hidden transition-[width] duration-250 ease-emphasized data-[sidebar-secondary=open]:w-(--sidebar-width-secondary) motion-reduce:transition-none md:block"
    >
      <div
        data-open={open ? "true" : "false"}
        className="h-full w-(--sidebar-width-secondary) -translate-x-3 opacity-0 blur-[2px] transition-[opacity,transform,filter] duration-250 ease-emphasized data-[open=true]:translate-x-0 data-[open=true]:opacity-100 data-[open=true]:blur-none motion-reduce:transition-none"
      >
        {open ? children : kept}
      </div>
    </div>
  )
}

/** Secondary dark sidebar surface rendered inside `SidebarSecondarySlot` or the mobile sheet. */
function SidebarSecondary({
  className,
  children,
  ...props
}: React.ComponentProps<"aside">) {
  return (
    <aside
      data-slot="sidebar-secondary"
      className={cn(
        "dark flex h-full w-full flex-col bg-sidebar text-sidebar-foreground md:border-l md:border-sidebar-border",
        className
      )}
      {...props}
    >
      {children}
    </aside>
  )
}

export {
  Sidebar,
  SidebarContent,
  SidebarFlyout,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarMode,
  SidebarModePaint,
  SidebarProvider,
  SidebarRail,
  SidebarSecondary,
  SidebarSecondarySlot,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
}
