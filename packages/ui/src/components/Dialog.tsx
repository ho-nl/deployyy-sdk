"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import { useT } from "@deployyy/ui/I18n"

import { animateHeight } from "../lib/animateHeight"
import { shake } from "../lib/shake"
import { ScrollArea } from "./ScrollArea"
import { cn } from "../lib/utils"
import { Button } from "./Button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "./Tooltip"
import { XIcon, type LucideIcon } from "lucide-react"
import { sameValue } from "../lib/storedValues"
import {
  useFormState,
  useWatch,
  type FieldValues,
  type UseFormReturn,
} from "react-hook-form"

/** The form state of a dialog: while the form has changes, the dialog refuses each close request and shakes the popup. `stacked` marks a dialog opened from a dialog. */
const DialogGuard = React.createContext<{
  stacked: boolean
  setDirty: (dirty: boolean) => void
  setPopup: (popup: HTMLDivElement | null) => void
} | null>(null)

function Dialog({ onOpenChange, ...props }: DialogPrimitive.Root.Props) {
  const stacked = React.useContext(DialogGuard) !== null
  const dirty = React.useRef(false)
  const popup = React.useRef<HTMLDivElement | null>(null)
  const guard = React.useMemo(
    () => ({
      stacked,
      setDirty: (value: boolean) => {
        dirty.current = value
      },
      setPopup: (element: HTMLDivElement | null) => {
        popup.current = element
      },
    }),
    [stacked]
  )
  return (
    <DialogGuard value={guard}>
      <DialogPrimitive.Root
        data-slot="dialog"
        onOpenChange={(open, details) => {
          if (!open && dirty.current) {
            details.cancel()
            shake(popup.current)
            return
          }
          onOpenChange?.(open, details)
        }}
        {...props}
      />
    </DialogGuard>
  )
}

/** The state of a dialog for one item; `item` keeps the last item through the exit animation. Spread `root` on the `Dialog` root. */
function useDialogItem<T>() {
  const [state, setState] = React.useState<{ item: T | null; open: boolean }>({
    item: null,
    open: false,
  })
  const close = React.useCallback(
    () => setState((current) => ({ ...current, open: false })),
    []
  )
  const show = React.useCallback(
    (item: T) => setState({ item, open: true }),
    []
  )
  return {
    item: state.item,
    show,
    close,
    root: {
      open: state.open,
      onOpenChange: (open: boolean) => {
        if (!open) close()
      },
    },
  }
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

/** The round close button of a dialog, sheet or drawer header row. */
function DialogCloseButton({ className }: { className?: string }) {
  const t = useT()
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="outline"
                size="icon"
                aria-label={t("Close")}
                className={className}
              />
            }
          />
        }
      >
        <XIcon className="size-5" />
      </TooltipTrigger>
      <TooltipContent>{t("Close")}</TooltipContent>
    </Tooltip>
  )
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 isolate z-50 bg-black/50 transition-opacity duration-200 ease-[ease] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:opacity-0",
        className
      )}
      {...props}
    />
  )
}

/** The first focus of a dialog or popover: its first editable text field, else the popup, so a pointer open draws no focus ring. */
export const TEXT_FIELD =
  "input:not([type=hidden],[type=checkbox],[type=radio],[disabled],[readonly],[tabindex='-1']),textarea:not([disabled],[readonly]),select:not([disabled])"

/** The widths of a dialog. */
const DIALOG_SIZE = {
  // A dialog opened from a dialog, such as a confirmation, is 23.75rem.
  default: "sm:max-w-[38.75rem] sm:data-stacked:max-w-[23.75rem]",
  // The content is as wide as a settings page (`PAGE_WIDTH.small`, 49rem).
  large: "sm:max-w-[51.5rem]",
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  size = "default",
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
  size?: keyof typeof DIALOG_SIZE
}) {
  const popup = React.useRef<HTMLDivElement>(null)
  const guard = React.useContext(DialogGuard)
  const attach = React.useCallback(
    (element: HTMLDivElement | null) => {
      popup.current = element
      guard?.setPopup(element)
      return element ? animateHeight(element) : undefined
    },
    [guard]
  )
  return (
    <DialogPortal>
      {/* A dialog opened from a dialog dims the dialog below it. */}
      <DialogOverlay forceRender />
      {/* The Polaris admin-next `s-modal` motion; with reduced motion, the popup only fades. */}
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        data-stacked={guard?.stacked || undefined}
        ref={attach}
        initialFocus={(openType) =>
          openType === "keyboard" ||
          (popup.current?.querySelector<HTMLElement>(TEXT_FIELD) ??
            popup.current)
        }
        className={cn(
          "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-dialog bg-popover text-sm text-popover-foreground shadow-dialog transition-[opacity,transform,filter] duration-150 ease-emphasized outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:data-ending-style:[transform:translateY(12px)_scale(0.96)] motion-safe:data-ending-style:blur-[2px] motion-safe:data-starting-style:[transform:translateY(12px)_scale(0.96)] motion-safe:data-starting-style:blur-[2px]",
          DIALOG_SIZE[size],
          className
        )}
        {...props}
      >
        <ScrollArea
          className="min-h-0"
          contentClassName="grid grid-cols-[minmax(0,1fr)] content-start gap-1 [&:not(:has(>[data-slot=dialog-footer],>form>[data-slot=dialog-footer]))]:pb-4 [&>:not([data-slot^=dialog-],form)]:px-5 [&>:not([data-slot^=dialog-],form)]:py-1 [&>form>:not([data-slot^=dialog-],[data-slot=alert])]:px-5 [&>form>[data-slot=alert]]:mx-5 [&>form>[data-slot=alert]]:w-auto"
        >
          {children}
        </ScrollArea>
        {showCloseButton && (
          <DialogCloseButton className="absolute top-4 right-4" />
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex min-h-15 flex-col justify-center gap-1 py-4 pr-14 pl-5",
        className
      )}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  const t = useT()
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 px-4 pt-3 pb-4 sm:flex-row sm:flex-wrap sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          {t("Close")}
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

/** The footer of a form dialog: other actions in `children` at the start, then "Unsaved changes" and Discard while the form has changes, and `submit`. The dialog refuses to close while the form has changes. */
function DialogFormFooter<T extends FieldValues>({
  form,
  submit,
  className,
  children,
}: {
  form: Pick<UseFormReturn<T>, "control" | "reset">
  submit: React.ReactNode
  className?: string
  children?: React.ReactNode
}) {
  const t = useT()
  // The default values are the stored values of the dialog: `sameValue()` compares them as the save bar does.
  const values = useWatch({ control: form.control })
  const { defaultValues } = useFormState({ control: form.control })
  const changed = !sameValue(values, defaultValues)
  const guard = React.useContext(DialogGuard)
  React.useEffect(() => {
    if (!guard) return
    guard.setDirty(changed)
    return () => guard.setDirty(false)
  }, [guard, changed])
  return (
    <DialogFooter className={cn("sm:items-center", className)}>
      {children ? (
        <span className="flex flex-col-reverse gap-2 sm:mr-auto sm:flex-row">
          {children}
        </span>
      ) : null}
      {changed ? (
        <>
          <span className="text-sm text-muted-foreground">{t("Unsaved changes")}</span>
          <DialogPrimitive.Close
            render={<Button variant="outline" />}
            // The close runs after the click: the guard lets it pass.
            onClickCapture={() => {
              guard?.setDirty(false)
              form.reset()
            }}
          >
            {t("Discard")}
          </DialogPrimitive.Close>
        </>
      ) : null}
      {submit}
    </DialogFooter>
  )
}

/** The title of a dialog after `icon`, the icon of its entity as the navigation shows it, also for a delete. */
function DialogTitle({
  className,
  icon: Icon,
  children,
  ...props
}: DialogPrimitive.Title.Props & { icon?: LucideIcon }) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "flex items-center gap-2 font-heading text-heading tracking-[-0.02em]",
        className
      )}
      {...props}
    >
      {Icon ? (
        <Icon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      ) : null}
      <span className="min-w-0">{children}</span>
    </DialogPrimitive.Title>
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogCloseButton,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogFormFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  useDialogItem,
}
