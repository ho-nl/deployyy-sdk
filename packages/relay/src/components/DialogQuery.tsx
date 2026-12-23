"use client"

import { catchError, type ErrorInfo } from "next/error"
import { useCallback, useState, useTransition, type ReactNode } from "react"
import {
  usePreloadedQuery,
  useQueryLoader,
  type GraphQLTaggedNode,
  type PreloadedQuery,
  type UseQueryLoaderLoadQueryOptions,
} from "react-relay"
import type { OperationType, VariablesOf } from "relay-runtime"

import { GraphQLErrorAlert } from "./GraphQLError"
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@deployyy/ui/Dialog"

/** The state of a dialog, drawer or popover whose query loads before it opens; spread `root` on its root, which stays mounted. */
export function useDialogQuery<Q extends OperationType>(
  query: GraphQLTaggedNode
) {
  const [queryRef, loadQuery, dispose] = useQueryLoader<Q>(query)
  const [open, setOpen] = useState(false)
  const [loading, startLoading] = useTransition()
  /** Loads the query; the dialog opens in the commit that has the data. A state update in a `startTransition` around the call commits with the data. */
  const load = useCallback(
    (variables: VariablesOf<Q>, options?: UseQueryLoaderLoadQueryOptions) =>
      startLoading(() => {
        loadQuery(variables, options)
        setOpen(true)
      }),
    [loadQuery]
  )
  /** Closes the dialog; the query reference stays until the exit animation ends. */
  const close = useCallback(() => setOpen(false), [])
  return {
    query,
    queryRef,
    /** True while the opener holds the page for the query. */
    loading,
    load,
    close,
    root: {
      open,
      onOpenChange: (next: boolean) => {
        if (!next) setOpen(false)
      },
      onOpenChangeComplete: (next: boolean) => {
        if (!next) dispose()
      },
    },
  }
}

type DialogQueryRef<Q extends OperationType> = Pick<
  ReturnType<typeof useDialogQuery<Q>>,
  "query" | "queryRef"
>

const DialogQueryBoundary = catchError(
  ({ title }: { title: ReactNode }, { error }: ErrorInfo) => (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      <GraphQLErrorAlert
        error={
          error instanceof Error
            ? error
            : new Error("The dialog could not load")
        }
      />
    </DialogContent>
  )
)

/** Renders `children` with the loaded query reference in a `Dialog` root; the read sits outside the popup portal, and a failed load shows the errors in the dialog. */
export function DialogQuery<Q extends OperationType>({
  dialog,
  title,
  children,
}: {
  dialog: DialogQueryRef<Q>
  title: ReactNode
  children: (queryRef: PreloadedQuery<Q>) => ReactNode
}) {
  if (!dialog.queryRef) return null
  return (
    <DialogQueryBoundary title={title}>
      <QueryRead query={dialog.query} queryRef={dialog.queryRef}>
        {children(dialog.queryRef)}
      </QueryRead>
    </DialogQueryBoundary>
  )
}

const PopupQueryBoundary = catchError(() => null)

/** Reads the query of a drawer or popover outside its portal; the popup content shows a failed load. */
export function PopupQuery<Q extends OperationType>({
  dialog,
}: {
  dialog: DialogQueryRef<Q>
}) {
  if (!dialog.queryRef) return null
  return (
    <PopupQueryBoundary>
      <QueryRead query={dialog.query} queryRef={dialog.queryRef}>
        {null}
      </QueryRead>
    </PopupQueryBoundary>
  )
}

function QueryRead<Q extends OperationType>({
  query,
  queryRef,
  children,
}: {
  query: GraphQLTaggedNode
  queryRef: PreloadedQuery<Q>
  children: ReactNode
}) {
  usePreloadedQuery(query, queryRef)
  return children
}
