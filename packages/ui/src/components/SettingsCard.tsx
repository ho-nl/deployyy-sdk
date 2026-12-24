import { Children, type ReactNode } from "react"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardNote,
  CardRow,
  CardTitle,
} from "./Card.tsx"
import { SuperAdminBadge } from "./SuperAdminBadge.tsx"

/**
 * Card for one section of a settings page. Title and description above the card;
 * `note` and `action` in the grey footer band under content, or `note` alone
 * under the card. A card without content is one row: the description, or the
 * note, beside the action.
 */
export function SettingsCard({
  title,
  description,
  note,
  action,
  headerAction,
  superAdmin,
  badge,
  children,
  className,
  ...props
}: {
  title?: ReactNode
  description?: ReactNode
  note?: ReactNode
  action?: ReactNode
  headerAction?: ReactNode
  superAdmin?: boolean
  badge?: ReactNode
  children?: ReactNode
  className?: string
} & Omit<React.ComponentProps<"div">, "title">) {
  const content = Children.toArray(children).length > 0
  const inline = !content && !!action
  const sentence = description ?? note
  return (
    <Card className={className} {...props}>
      {title ? (
        <CardHeader>
          <CardTitle
            className={
              superAdmin || badge ? "flex items-center gap-2" : undefined
            }
          >
            {title}
            {superAdmin ? <SuperAdminBadge /> : null}
            {badge}
          </CardTitle>
          {description && !inline ? (
            <CardDescription>{description}</CardDescription>
          ) : null}
          {headerAction ? <CardAction>{headerAction}</CardAction> : null}
        </CardHeader>
      ) : null}

      {content ? <CardContent>{children}</CardContent> : null}

      {inline ? (
        <CardRow>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {sentence ? <p>{sentence}</p> : null}
            {description && note ? (
              <CardDescription>{note}</CardDescription>
            ) : null}
          </div>
          {action}
        </CardRow>
      ) : action ? (
        <CardFooter>
          {note ? <CardDescription>{note}</CardDescription> : null}
          {action}
        </CardFooter>
      ) : note ? (
        <CardNote>{note}</CardNote>
      ) : null}
    </Card>
  )
}
