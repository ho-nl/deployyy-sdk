"use client"

import {
  graphQLErrorMessages,
  type GraphQLErrorLike,
} from "../form/graphqlError.ts"
import { CircleAlertIcon } from "lucide-react"
import { catchError, type ErrorInfo } from "next/error"

import { Alert, AlertDescription } from "@deployyy/ui/Alert"
import { Button } from "@deployyy/ui/Button"
import { cn } from "@deployyy/ui/lib/utils"
import { useT } from "@deployyy/ui/I18n"

function Messages({ messages }: { messages: string[] }) {
  const t = useT()
  return messages.length === 1 ? (
    t.message(messages[0] ?? "")
  ) : (
    <ul className="list-disc pl-4">
      {messages.map((message, index) => (
        <li key={index}>{t.message(message)}</li>
      ))}
    </ul>
  )
}

/** The errors inline, as an alert. */
export function GraphQLErrorAlert({
  error,
  className,
}: {
  error: GraphQLErrorLike
  className?: string
}) {
  const messages = graphQLErrorMessages(error)
  if (!messages.length) return null
  return (
    <Alert variant="destructive" className={className}>
      <CircleAlertIcon />
      <AlertDescription>
        <Messages messages={messages} />
      </AlertDescription>
    </Alert>
  )
}

/** The fallback of an error boundary of a page: the errors and a reload button. */
export function GraphQLErrorPage({
  error,
  retry,
  className,
}: Pick<ErrorInfo, "error" | "retry"> & { className?: string }) {
  const t = useT()
  const messages = graphQLErrorMessages(error instanceof Error ? error : null)
  return (
    <main
      className={cn(
        "flex min-h-[calc(100cqh-var(--console-topbar-height))] flex-col items-center justify-center gap-4 p-6 text-center",
        className
      )}
    >
      <div role="alert" className="max-w-prose text-heading">
        {messages.length > 1 ? (
          <>
            <p>{t("The page has {count} errors", { count: messages.length })}</p>
            <div className="mt-2 text-left text-sm font-normal">
              <Messages messages={messages} />
            </div>
          </>
        ) : (
          <p>{t.message(messages[0] ?? "The page could not load")}</p>
        )}
      </div>
      <Button onClick={retry}>{t("Reload")}</Button>
    </main>
  )
}

/** Error boundary of the pages that the console layout renders. */
export const PageBoundary = catchError((_: object, info: ErrorInfo) => (
  <GraphQLErrorPage {...info} />
))
