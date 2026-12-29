"use client"

import { cva } from "class-variance-authority"
import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react"
import { Toaster as Sonner, toast, type ExternalToast } from "sonner"

import { cn } from "../lib/utils"
import { useT } from "@deployyy/ui/I18n"

export const GLOBAL_MESSAGES_TOASTER_ID = "global-messages"

export type MessageSeverity = "critical" | "warning" | "info" | "success"

export type FloatingPillTone = MessageSeverity | "neutral"

export interface MessageStackItem {
  id: string
  severity: MessageSeverity
  role?: "alert" | "status"
  testId?: string
  content: ReactNode
  action?: ReactNode
  /** Shows the hover-revealed top-right dismiss button when true or when `onDismiss` is provided. */
  dismissible?: boolean
  onDismiss?: () => void
}

/** Inline action button or link inside a floating global message pill, matching SaveBar button geometry (`h-7 px-3`). */
export const MESSAGE_ACTION_CLASS =
  "inline-flex h-7 shrink-0 items-center rounded-full bg-(--message-action-bg) px-3 text-[13px] font-medium whitespace-nowrap text-(--message-action-text) no-underline shadow-none transition-colors hover:bg-(--message-action-bg-hover) focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-current"

const SEVERITY_ORDER: Record<MessageSeverity, number> = {
  critical: 0,
  warning: 1,
  info: 2,
  success: 3,
}

const SEVERITY_ICONS: Record<
  MessageSeverity,
  ComponentType<{ className?: string }>
> = {
  critical: CircleAlertIcon,
  warning: TriangleAlertIcon,
  info: InfoIcon,
  success: CircleCheckIcon,
}

const SEVERITY_TOAST: Record<
  MessageSeverity,
  (message: ReactNode, data?: ExternalToast) => string | number
> = {
  critical: toast.error,
  warning: toast.warning,
  info: toast.info,
  success: toast.success,
}

/** Shared Sonner style tokens for floating pills (`GlobalMessagesToaster` and `Toaster`). */
export const FLOATING_TOAST_STYLE = {
  "--border-radius": "9999px",
  "--toast-icon-margin-start": "0px",
  "--toast-icon-margin-end": "0px",
  "--toast-svg-margin-start": "0px",
  "--toast-svg-margin-end": "0px",
  "--toast-close-button-start": "unset",
  "--toast-close-button-end": "0",
  "--toast-close-button-transform": "translate(20%, -35%)",
} as const

/** Shared Sonner icons for floating pills. */
export const FLOATING_TOAST_ICONS = {
  error: <CircleAlertIcon className="size-4 shrink-0" />,
  warning: <TriangleAlertIcon className="size-4 shrink-0" />,
  info: <InfoIcon className="size-4 shrink-0" />,
  success: <CircleCheckIcon className="size-4 shrink-0" />,
  close: <XIcon className="size-3" />,
}

/** Shared Sonner `toastOptions.classNames` in the SaveBar floating pill aesthetic. */
export const FLOATING_TOAST_CLASS_NAMES = {
  toast:
    "group/toast py-1! pr-3.5! pl-3! has-[a,button:not([data-close-button])]:pr-1! min-h-9! border-0! rounded-full! text-[13px]! font-medium! items-center! gap-2.5! bg-(--toast-bg)! text-(--toast-fg)! shadow-save-bar! data-[front=false]:data-[expanded=false]:shadow-[0_1px_2px_rgb(0_0_0/0.12)]! [--toast-bg:rgb(10,10,10)] [--toast-fg:rgb(238,238,238)] [--toast-dismiss-ring:var(--background)] [--message-action-bg:rgb(252_252_252)] [--message-action-bg-hover:#ffffff] [--message-action-text:rgb(18_18_18)] [--message-muted:rgb(255_255_255/0.72)] [&_[data-slot=button]]:h-7 [&_[data-slot=button]]:rounded-full [&_[data-slot=button]]:border-0 [&_[data-slot=button]]:bg-(--message-action-bg) [&_[data-slot=button]]:px-3 [&_[data-slot=button]]:text-[13px] [&_[data-slot=button]]:font-medium [&_[data-slot=button]]:text-(--message-action-text) [&_[data-slot=button]]:shadow-none [&_[data-slot=button]]:hover:bg-(--message-action-bg-hover)",
  content: "min-w-0! flex! flex-row! items-center!",
  title: "min-w-0! font-medium! leading-5!",
  icon: "m-0! flex! size-4! shrink-0! items-center! justify-center!",
  closeButton:
    "size-5! border-0! rounded-full! bg-(--toast-bg)! text-(--toast-fg)! ring-2! ring-(--toast-dismiss-ring)! opacity-0! transition-opacity! duration-150! outline-none! group-hover/toast:opacity-100! group-focus-within/toast:opacity-100! hover:brightness-110! focus-visible:opacity-100! focus-visible:ring-ring! motion-reduce:transition-none! [@media(pointer:coarse)]:opacity-100!",
  error:
    "[--toast-bg:#d82019]! [--toast-fg:#ffffff]! [--message-action-bg:rgb(252_252_252)]! [--message-action-bg-hover:#ffffff]! [--message-action-text:#360200]! [--message-muted:rgb(255_255_255/0.84)]!",
  warning:
    "[--toast-bg:#f5b800]! [--toast-fg:#1f1600]! [--message-action-bg:#1f1600]! [--message-action-bg-hover:#0a0a0a]! [--message-action-text:#ffffff]! [--message-muted:rgb(31_22_0/0.74)]!",
  info: "[--toast-bg:#0068d6]! [--toast-fg:#ffffff]! [--message-action-bg:rgb(252_252_252)]! [--message-action-bg-hover:#ffffff]! [--message-action-text:#002c38]! [--message-muted:rgb(255_255_255/0.84)]!",
  success:
    "[--toast-bg:#16883c]! [--toast-fg:#ffffff]! [--message-action-bg:rgb(252_252_252)]! [--message-action-bg-hover:#ffffff]! [--message-action-text:#0f2400]! [--message-muted:rgb(255_255_255/0.84)]!",
}

const floatingPillVariants = cva(
  "group/pill relative inline-flex min-h-9 items-center gap-2.5 rounded-full py-1 pr-3.5 pl-3 text-[13px] font-medium shadow-save-bar has-[a,button:not([data-slot=pill-dismiss])]:pr-1",
  {
    variants: {
      severity: {
        neutral:
          "bg-[rgb(10,10,10)] text-[rgb(238,238,238)] [--message-action-bg-hover:#ffffff] [--message-action-bg:rgb(252_252_252)] [--message-action-text:rgb(18_18_18)] [--message-muted:rgb(255_255_255/0.72)] [--pill-bg:rgb(10,10,10)] [--pill-fg:rgb(238,238,238)]",
        critical:
          "bg-[#d82019] text-white [--message-action-bg-hover:#ffffff] [--message-action-bg:rgb(252_252_252)] [--message-action-text:#360200] [--message-muted:rgb(255_255_255/0.84)] [--pill-bg:#d82019] [--pill-fg:#ffffff]",
        warning:
          "bg-[#f5b800] text-[#1f1600] [--message-action-bg-hover:#0a0a0a] [--message-action-bg:#1f1600] [--message-action-text:#ffffff] [--message-muted:rgb(31_22_0/0.74)] [--pill-bg:#f5b800] [--pill-fg:#1f1600]",
        info: "bg-[#0068d6] text-white [--message-action-bg-hover:#ffffff] [--message-action-bg:rgb(252_252_252)] [--message-action-text:#002c38] [--message-muted:rgb(255_255_255/0.84)] [--pill-bg:#0068d6] [--pill-fg:#ffffff]",
        success:
          "bg-[#16883c] text-white [--message-action-bg-hover:#ffffff] [--message-action-bg:rgb(252_252_252)] [--message-action-text:#0f2400] [--message-muted:rgb(255_255_255/0.84)] [--pill-bg:#16883c] [--pill-fg:#ffffff]",
      },
    },
  }
)

/** One floating severity pill in the SaveBar aesthetic, used directly for previews. */
export function FloatingMessagePill({
  severity,
  content,
  action,
  onDismiss,
  className,
}: {
  severity: FloatingPillTone
  content: ReactNode
  action?: ReactNode
  onDismiss?: () => void
  className?: string
}) {
  const t = useT()
  const Icon = severity === "neutral" ? null : SEVERITY_ICONS[severity]
  return (
    <div
      role={severity === "critical" ? "alert" : "status"}
      data-severity={severity}
      className={cn(floatingPillVariants({ severity }), className)}
    >
      {Icon ? <Icon aria-hidden className="size-4 shrink-0" /> : null}
      <span className="min-w-0 truncate leading-5">{content}</span>
      {action ? (
        <span className="flex shrink-0 items-center gap-1.5 leading-5">
          {action}
        </span>
      ) : null}
      {onDismiss ? (
        <button
          type="button"
          data-slot="pill-dismiss"
          aria-label={t("Dismiss")}
          onClick={onDismiss}
          className="absolute -top-1.5 -right-1 z-10 inline-flex size-5 items-center justify-center rounded-full bg-(--pill-bg) text-(--pill-fg) opacity-0 ring-2 ring-(--pill-dismiss-ring,var(--background)) transition-opacity duration-150 outline-none group-focus-within/pill:opacity-100 group-hover/pill:opacity-100 hover:brightness-110 focus-visible:opacity-100 focus-visible:ring-ring motion-reduce:transition-none [@media(pointer:coarse)]:opacity-100"
        >
          <XIcon aria-hidden className="size-3" />
        </button>
      ) : null}
    </div>
  )
}

/** Sonner stack mounted inside the dark top bar, centred above the page panel in the SaveBar floating pill aesthetic. */
export function GlobalMessagesToaster({
  id = GLOBAL_MESSAGES_TOASTER_ID,
}: {
  id?: string
}) {
  const t = useT()
  return (
    <Sonner
      id={id}
      position="top-center"
      gap={12}
      visibleToasts={3}
      duration={Infinity}
      offset={{ top: 6 }}
      mobileOffset={{ top: 6, left: 8, right: 8 }}
      swipeDirections={[]}
      hotkey={[]}
      containerAriaLabel={t("Global messages")}
      className="global-messages-toaster absolute! z-40!"
      icons={FLOATING_TOAST_ICONS}
      style={{
        ...FLOATING_TOAST_STYLE,
        "--width": "min(560px, calc(100vw - 2rem))",
      }}
      toastOptions={{
        classNames: {
          ...FLOATING_TOAST_CLASS_NAMES,
          toast: `${FLOATING_TOAST_CLASS_NAMES.toast} inset-x-0! mx-auto! w-max! max-w-[min(560px,calc(100vw-2rem))]! [--toast-dismiss-ring:var(--sidebar)] data-[expanded=true]:data-[front=false]:[--toast-dismiss-ring:var(--background)]`,
        },
      }}
    />
  )
}

/** Syncs global messages into the top-bar Sonner stack, ordered by severity with the highest severity on top. */
export function MessageStack({
  messages,
  toasterId = GLOBAL_MESSAGES_TOASTER_ID,
}: {
  messages: readonly MessageStackItem[]
  toasterId?: string
}) {
  // Maps each message `item.id` to its currently mounted Sonner toast id, in stack order (lowest -> highest severity).
  const active = useRef<Array<{ key: string; toastId: string }>>([])
  const generation = useRef(0)
  const syncing = useRef(false)
  const [dismissedIds, setDismissedIds] = useState<ReadonlySet<string>>(
    () => new Set()
  )

  useEffect(() => {
    const visible = messages.filter((item) => !dismissedIds.has(item.id))
    // Sonner prepends each new toast to index 0 (front), so push lowest severity first and highest last.
    const ordered = [...visible].sort(
      (a, b) => SEVERITY_ORDER[b.severity] - SEVERITY_ORDER[a.severity]
    )
    const visibleKeys = new Set(ordered.map((item) => item.id))
    const currentByKey = new Map(
      active.current.map((entry) => [entry.key, entry.toastId])
    )

    // Dismiss messages that were removed from `messages` or dismissed.
    syncing.current = true
    for (const entry of active.current) {
      if (!visibleKeys.has(entry.key)) {
        toast.dismiss(entry.toastId)
      }
    }

    // Check whether existing surviving messages stay in order after any newly inserted lower-severity message.
    const survivingOrder = active.current
      .filter((entry) => visibleKeys.has(entry.key))
      .map((entry) => entry.key)
    const expectedSurviving = ordered
      .filter((item) => currentByKey.has(item.id))
      .map((item) => item.id)
    const firstNewIndex = ordered.findIndex(
      (item) => !currentByKey.has(item.id)
    )
    const needsReorder =
      survivingOrder.join("\0") !== expectedSurviving.join("\0") ||
      (firstNewIndex !== -1 &&
        ordered
          .slice(firstNewIndex + 1)
          .some((item) => currentByKey.has(item.id)))

    if (needsReorder) {
      for (const entry of active.current) {
        if (visibleKeys.has(entry.key)) {
          toast.dismiss(entry.toastId)
        }
      }
      generation.current += 1
    }

    const nextActive: Array<{ key: string; toastId: string }> = []
    for (const item of ordered) {
      const existingId = needsReorder ? undefined : currentByKey.get(item.id)
      const toastId =
        existingId ?? `${toasterId}:${item.id}:${generation.current}`
      const canDismiss = Boolean(item.dismissible || item.onDismiss)
      SEVERITY_TOAST[item.severity](
        <div className="flex min-w-0 items-center justify-between gap-4">
          <span className="min-w-0 truncate leading-5">{item.content}</span>
          {item.action ? (
            <span className="flex shrink-0 items-center gap-1.5 leading-5">
              {item.action}
            </span>
          ) : null}
        </div>,
        {
          id: toastId,
          toasterId,
          duration: Infinity,
          dismissible: canDismiss,
          closeButton: canDismiss,
          onDismiss: canDismiss
            ? () => {
                if (syncing.current) return
                active.current = active.current.filter(
                  (entry) => entry.toastId !== toastId
                )
                if (item.onDismiss) {
                  item.onDismiss()
                } else {
                  setDismissedIds((previous) => {
                    const next = new Set(previous)
                    next.add(item.id)
                    return next
                  })
                }
              }
            : undefined,
          testId: item.testId,
        }
      )
      nextActive.push({ key: item.id, toastId })
    }
    active.current = nextActive
    syncing.current = false
  }, [messages, toasterId, dismissedIds])

  useEffect(() => {
    return () => {
      syncing.current = true
      for (const entry of active.current) {
        toast.dismiss(entry.toastId)
      }
      active.current = []
      syncing.current = false
    }
  }, [toasterId])

  return null
}
