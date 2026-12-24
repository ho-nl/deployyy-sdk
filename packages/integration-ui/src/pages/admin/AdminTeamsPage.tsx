"use client"

import Link from "next/link"
import {
  Building2Icon,
  PauseCircleIcon,
  PlayCircleIcon,
  ShieldCheckIcon,
} from "lucide-react"
import { useMemo, useState } from "react"
import { useLazyLoadQuery, useMutation } from "react-relay"

import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { Badge } from "@deployyy/ui/Badge"
import { Button } from "@deployyy/ui/Button"
import { DataTable, type DataTableColumn } from "@deployyy/ui/DataTable"
import { SuperAdminBadge } from "@deployyy/ui/SuperAdminBadge"
import { UrlFilters } from "@deployyy/ui/UrlFilters"
import { toast } from "@deployyy/ui/lib/toast"

import { usePlatformApp } from "../../context/PlatformAppContext.tsx"
import { DateFormat } from "../../intl/DateTimeFormat.tsx"
import { ConsolePage } from "../../shell/ConsolePage.tsx"
import AdminTeamsQueryNode, {
  type AdminTeamsQuery,
} from "../../__generated__/AdminTeamsQuery.graphql.ts"
import AdminTeamSuspendMutationNode, {
  type AdminTeamSuspendMutation,
} from "../../__generated__/AdminTeamSuspendMutation.graphql.ts"
import AdminTeamResumeMutationNode, {
  type AdminTeamResumeMutation,
} from "../../__generated__/AdminTeamResumeMutation.graphql.ts"

type TeamRow = NonNullable<
  NonNullable<AdminTeamsQuery["response"]["viewer"]>["allTeams"]
>["nodes"][number]

const TEAM_VIEWS = [
  { id: "shared", name: "Without personal teams", query: "personal=No" },
  { id: "personal", name: "Personal teams", query: "personal=Yes" },
]

function teamLabel(team: TeamRow): string {
  const base = team.displayName || team.slug
  if (team.personal && team.personalOwner?.name) {
    return `${base} · ${team.personalOwner.name}`
  }
  return base
}

export function AdminTeamsPage({
  extraColumns,
}: {
  extraColumns?: DataTableColumn<TeamRow>[]
}) {
  const { homeHref } = usePlatformApp()
  const [fetchKey, setFetchKey] = useState(0)
  const { viewer } = useLazyLoadQuery<AdminTeamsQuery>(
    AdminTeamsQueryNode,
    {},
    { fetchPolicy: "store-and-network", fetchKey }
  )

  const [commitSuspend, suspending] = useMutation<AdminTeamSuspendMutation>(
    AdminTeamSuspendMutationNode
  )
  const [commitResume, resuming] = useMutation<AdminTeamResumeMutation>(
    AdminTeamResumeMutationNode
  )

  const teams = viewer?.allTeams?.nodes ?? null

  const columns: DataTableColumn<TeamRow>[] = useMemo(
    () => [
      {
        id: "team",
        header: "Team",
        meta: {
          primary: true,
          filter: "text",
          filterLabel: "Search and filter teams",
        },
        accessorFn: (row) => `${teamLabel(row)} ${row.slug}`,
        cell: ({ row: { original } }) => {
          const href = homeHref
            ? homeHref(original.slug)
            : `/${encodeURIComponent(original.slug)}`
          const label = teamLabel(original)
          return (
            <div className="flex items-center gap-2.5 min-w-0">
              {original.icon || original.iconUrl ? (
                <img
                  src={original.icon || original.iconUrl || ""}
                  alt=""
                  className="size-6 shrink-0 rounded-[5px] object-cover"
                />
              ) : (
                <span className="flex size-6 shrink-0 items-center justify-center rounded-[5px] bg-muted text-[10px] font-semibold">
                  {label.slice(0, 2).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <Link
                  href={href}
                  className="block truncate text-foreground after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
                >
                  {label}
                </Link>
                <div className="truncate font-mono text-xs text-muted-foreground">
                  /{original.slug}
                </div>
              </div>
            </div>
          )
        },
      },
      {
        id: "personal",
        header: "Personal",
        accessorFn: (row) => (row.personal ? "Yes" : "No"),
        filterFn: "inValues",
        meta: { filter: "multiSelect" },
      },
      {
        id: "members",
        header: "Members",
        accessorFn: (row) => row.memberCount ?? row.status?.members ?? 0,
        cell: ({ row: { original } }) => (
          <span className="font-mono text-xs">
            {original.memberCount ?? original.status?.members ?? 0}
          </span>
        ),
      },
      {
        id: "state",
        header: "State",
        cell: ({ row: { original } }) => (
          <div className="flex flex-wrap items-center gap-1.5">
            {original.suspension ? (
              <Badge variant="destructive">
                Suspended ({original.suspension.reason.toLowerCase()})
              </Badge>
            ) : original.deletion.requestedAt ? (
              <Badge variant="warning">Deleting</Badge>
            ) : (
              <Badge variant="secondary">Active</Badge>
            )}
            {original.requireMfa ? (
              <Badge variant="outline">
                <ShieldCheckIcon data-icon="inline-start" />
                2FA
              </Badge>
            ) : null}
          </div>
        ),
      },
      {
        id: "registered",
        header: "Created",
        cell: ({ row: { original } }) =>
          original.status?.registeredAt ? (
            <span className="text-xs text-muted-foreground">
              <DateFormat date={original.status.registeredAt} />
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      ...(extraColumns ?? []),
      {
        id: "actions",
        header: "",
        enableSorting: false,
        meta: { numeric: true },
        cell: ({ row: { original } }) => (
          <div className="flex justify-end gap-1.5">
            {original.suspension && original.actions.resume.allowed ? (
              <Button
                size="sm"
                variant="outline"
                loading={resuming}
                onClick={() =>
                  commitResume({
                    variables: { input: { teamId: original.id } },
                    onCompleted(_r, errors) {
                      if (errors?.length) {
                        toast.error(errors[0]?.message ?? "Could not resume")
                        return
                      }
                      toast.success(`Resumed ${original.displayName || original.slug}`)
                      setFetchKey((k) => k + 1)
                    },
                    onError: (e) => { toast.error(e.message) },
                  })
                }
              >
                <PlayCircleIcon data-icon="inline-start" />
                Resume
              </Button>
            ) : !original.suspension && original.actions.suspend.allowed ? (
              <Button
                size="sm"
                variant="outline"
                loading={suspending}
                onClick={() =>
                  commitSuspend({
                    variables: {
                      input: { teamId: original.id, reason: "MANUAL" },
                    },
                    onCompleted(_r, errors) {
                      if (errors?.length) {
                        toast.error(errors[0]?.message ?? "Could not suspend")
                        return
                      }
                      toast.success(`Suspended ${original.displayName || original.slug}`)
                      setFetchKey((k) => k + 1)
                    },
                    onError: (e) => { toast.error(e.message) },
                  })
                }
              >
                <PauseCircleIcon data-icon="inline-start" />
                Suspend
              </Button>
            ) : null}
          </div>
        ),
      },
    ],
    [commitResume, commitSuspend, extraColumns, homeHref, resuming, suspending]
  )

  return (
    <ConsolePage
      width="large"
      title={
        <span className="inline-flex items-center gap-2">
          Platform teams
          <SuperAdminBadge />
        </span>
      }
    >
      {!teams ? (
        <Alert variant="warning">
          <AlertTitle>Super admin access required</AlertTitle>
          <AlertDescription>
            This view lists every team across the Deployyy platform and requires
            the super admin role.
          </AlertDescription>
        </Alert>
      ) : (
        <UrlFilters>
          <DataTable
            id="admin-teams"
            views={TEAM_VIEWS}
            columns={columns}
            data={teams}
            getRowId={(row) => row.id}
            rowClassName="relative cursor-pointer"
            emptyLabel="No teams"
            testId="admin-teams-table"
          />
        </UrlFilters>
      )}
    </ConsolePage>
  )
}
