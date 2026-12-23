import { cn } from "../lib/utils"

/**
 * Why a page, a list or a table shows nothing, and the action that fills it.
 * A port of the Polaris `s-empty-state`.
 */
export function EmptyState({
  heading,
  graphic,
  subheading,
  primaryAction,
  secondaryAction,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  heading: React.ReactNode
  /** One icon or image. */
  graphic?: React.ReactNode
  /** Text and links. */
  subheading?: React.ReactNode
  /** One `Button` of the default variant. */
  primaryAction?: React.ReactNode
  /** One `Button` of the secondary variant. */
  secondaryAction?: React.ReactNode
}) {
  return (
    <div
      data-slot="empty-state"
      className={cn(
        "flex flex-col items-center justify-center py-5 font-sans",
        className
      )}
      {...props}
    >
      {graphic ? (
        <div className="flex items-center justify-center has-[>svg]:mb-2 [&>svg:not([class*='size-'])]:size-5">
          {graphic}
        </div>
      ) : null}
      <div className="flex max-w-[400px] flex-col items-center gap-4">
        <div className="flex flex-col items-center justify-center gap-1.5 text-center">
          <h2
            data-slot="empty-state-heading"
            className="text-sm leading-5 font-semibold"
          >
            {heading}
          </h2>
          {subheading ? (
            <p className="text-sm text-muted-foreground">{subheading}</p>
          ) : null}
        </div>
        {primaryAction || secondaryAction ? (
          <div className="flex items-center gap-2">
            {secondaryAction}
            {primaryAction}
          </div>
        ) : null}
      </div>
    </div>
  )
}
