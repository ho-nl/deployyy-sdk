"use client"

import { useCallback, useMemo } from "react"
import { useLazyLoadQuery, useMutation } from "react-relay"
import type { TeamViews } from "@deployyy/ui/DataTable"
import { toast } from "@deployyy/ui/lib/toast"
import { useT } from "@deployyy/ui/I18n"

import TeamTableViewsQueryNode, {
  type TeamTableViewsQuery,
} from "../__generated__/TeamTableViewsQuery.graphql.ts"
import TableViewCreateMutationNode, {
  type TableViewCreateMutation,
} from "../__generated__/TableViewCreateMutation.graphql.ts"
import TableViewUpdateMutationNode, {
  type TableViewUpdateMutation,
} from "../__generated__/TableViewUpdateMutation.graphql.ts"
import TableViewDeleteMutationNode, {
  type TableViewDeleteMutation,
} from "../__generated__/TableViewDeleteMutation.graphql.ts"

export interface SavedTableView {
  id: string
  table: string
  name: string
  query: string
  columns: readonly string[]
  createdBy: string
  updatedAt: string
}

/**
 * Loads and mutates persisted Operator-backed `TableView` records for a given
 * `(teamSlug, table)` pair, returning a `TeamViews` adapter compatible with
 * `@deployyy/ui/DataTable` and `@deployyy/relay/ConnectionTable`.
 */
export function useTableViews(
  teamSlug: string,
  table: string
): {
  teamId: string | null
  views: readonly SavedTableView[]
  teamViews: TeamViews | undefined
} {
  const t = useT()
  const data = useLazyLoadQuery<TeamTableViewsQuery>(
    TeamTableViewsQueryNode,
    { slug: teamSlug, table },
    { fetchPolicy: "store-and-network" }
  )

  const [commitCreate] = useMutation<TableViewCreateMutation>(
    TableViewCreateMutationNode
  )
  const [commitUpdate] = useMutation<TableViewUpdateMutation>(
    TableViewUpdateMutationNode
  )
  const [commitDelete] = useMutation<TableViewDeleteMutation>(
    TableViewDeleteMutationNode
  )

  const teamId = data.team?.id ?? null
  const views = (data.team?.tableViews ?? []) as readonly SavedTableView[]

  const create = useCallback(
    (input: { name: string; query: string; columns?: readonly string[] }) => {
      if (!teamId) return Promise.resolve({ error: t("Team not found") })
      return new Promise<{ id: string } | { error: string }>((resolve) => {
        commitCreate({
          variables: {
            team: teamId,
            input: {
              table,
              name: input.name,
              query: input.query,
              columns: [...(input.columns ?? [])],
            },
          },
          updater(store) {
            const created = store.getRootField("tableViewCreate")
            const teamRecord = store.get(teamId)
            if (!created || !teamRecord) return
            const existing = teamRecord.getLinkedRecords("tableViews", { table }) ?? []
            teamRecord.setLinkedRecords([...existing, created], "tableViews", { table })
          },
          onCompleted(resp, errors) {
            if (errors?.length) {
              const msg = errors[0]?.message ?? t("Failed to save view")
              toast.error(msg)
              resolve({ error: msg })
              return
            }
            toast.success(t("Saved view “{name}”", { name: resp.tableViewCreate.name }))
            resolve({ id: resp.tableViewCreate.id })
          },
          onError(err) {
            toast.error(err.message)
            resolve({ error: err.message })
          },
        })
      })
    },
    [commitCreate, table, teamId]
  )

  const update = useCallback(
    (
      id: string,
      input: { name: string; query: string; columns?: readonly string[] }
    ) =>
      new Promise<{ id: string } | { error: string }>((resolve) => {
        commitUpdate({
          variables: {
            id,
            input: {
              table,
              name: input.name,
              query: input.query,
              columns: [...(input.columns ?? [])],
            },
          },
          onCompleted(_resp, errors) {
            if (errors?.length) {
              const msg = errors[0]?.message ?? t("Failed to update view")
              toast.error(msg)
              resolve({ error: msg })
              return
            }
            toast.success(t("Updated view “{name}”", { name: input.name }))
            resolve({ id })
          },
          onError(err) {
            toast.error(err.message)
            resolve({ error: err.message })
          },
        })
      }),
    [commitUpdate, table]
  )

  const remove = useCallback(
    (id: string) =>
      new Promise<{ id: string } | { error: string }>((resolve) => {
        commitDelete({
          variables: { id },
          updater(store) {
            if (!teamId) return
            const teamRecord = store.get(teamId)
            if (!teamRecord) return
            const existing = teamRecord.getLinkedRecords("tableViews", { table }) ?? []
            teamRecord.setLinkedRecords(
              existing.filter((r) => r.getDataID() !== id),
              "tableViews",
              { table }
            )
          },
          onCompleted(_resp, errors) {
            if (errors?.length) {
              const msg = errors[0]?.message ?? t("Failed to delete view")
              toast.error(msg)
              resolve({ error: msg })
              return
            }
            toast.success(t("Deleted view"))
            resolve({ id })
          },
          onError(err) {
            toast.error(err.message)
            resolve({ error: err.message })
          },
        })
      }),
    [commitDelete, table, teamId]
  )

  const teamViews: TeamViews | undefined = useMemo(() => {
    if (!teamId) return undefined
    return {
      views: views.map((v) => ({
        id: v.id,
        name: v.name,
        query: v.query,
        columns: [...v.columns],
      })),
      create,
      update,
      remove,
    }
  }, [create, remove, teamId, update, views])

  return { teamId, views, teamViews }
}
