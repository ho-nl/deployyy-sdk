"use client"

import { useSearchParams } from "next/navigation"
import { FileClockIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { useLazyLoadQuery, usePaginationFragment } from "react-relay"

import { ConnectionTable } from "@deployyy/relay/ConnectionTable"
import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { Badge } from "@deployyy/ui/Badge"
import type { DataTableColumn } from "@deployyy/ui/DataTable"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { UrlFilters } from "@deployyy/ui/UrlFilters"

import { useTableViews } from "../../hooks/useTableViews.ts"
import { DateFormat } from "../../intl/DateTimeFormat.tsx"
import { TeamPage } from "../../shell/ConsolePage.tsx"
import {
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerSections,
  Fact,
  Facts,
  Section,
} from "../../shell/Drawer.tsx"
import TeamAuditQueryNode, {
  type AuditEntryFilter,
  type AuditOutcome,
  type TeamAuditQuery,
} from "../../__generated__/TeamAuditQuery.graphql.ts"
import TeamAudit_teamNode, {
  type TeamAudit_team$data,
  type TeamAudit_team$key,
} from "../../__generated__/TeamAudit_team.graphql.ts"

type Entry = NonNullable<
  NonNullable<TeamAudit_team$data["allAuditEntries"]>["edges"][number]["node"]
>

const CHANNELS: Record<string, string> = {
  console: "Console",
  api: "API",
  mcp: "Agent",
  platform: "Platform",
}

const OUTCOMES: Record<string, { label: string; variant: "secondary" | "warning" | "destructive" }> = {
  SUCCEEDED: { label: "Succeeded", variant: "secondary" },
  REFUSED: { label: "Refused", variant: "warning" },
  FAILED: { label: "Failed", variant: "destructive" },
}

const AUDIT_VIEWS = [
  { id: "failed", name: "Failed", query: "outcome=FAILED" },
  { id: "refused", name: "Refused", query: "outcome=REFUSED" },
]

function humanizeOperation(name: string): string {
  return name
    .replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)
    .replace(/^\w/, (letter) => letter.toUpperCase())
}

function actorLabel(entry: Entry): string {
  return (
    entry.actor.name ||
    entry.actor.email ||
    (entry.actor.kind === "system" ? "Platform" : entry.actor.sub || "Unknown")
  )
}

export function TeamAuditPage({ slug }: { slug: string }) {
  const params = useSearchParams()
  const outcomeParam = params.get("outcome") ?? ""
  const viaParam = params.get("via") ?? ""

  const filter: AuditEntryFilter | null = useMemo(() => {
    const f: { outcome?: AuditOutcome; via?: string } = {}
    if (
      outcomeParam === "SUCCEEDED" ||
      outcomeParam === "REFUSED" ||
      outcomeParam === "FAILED"
    ) {
      f.outcome = outcomeParam
    }
    if (viaParam) f.via = viaParam
    return Object.keys(f).length > 0 ? f : null
  }, [outcomeParam, viaParam])

  const data = useLazyLoadQuery<TeamAuditQuery>(
    TeamAuditQueryNode,
    { slug, filter },
    { fetchPolicy: "store-and-network" }
  )
  const { teamViews } = useTableViews(slug, "audit")

  const team = data.team
  if (!team) {
    return (
      <TeamPage width="large" title="Audit">
        <Alert variant="destructive">
          <AlertTitle>Team not found</AlertTitle>
          <AlertDescription>
            You do not have access to this team or it no longer exists.
          </AlertDescription>
        </Alert>
      </TeamPage>
    )
  }

  if (!team.actions.auditRead.allowed) {
    return (
      <TeamPage width="large" title="Audit">
        <Alert>
          <AlertTitle>Audit log unavailable</AlertTitle>
          <AlertDescription>
            {team.actions.auditRead.message ||
              "Only team owners can read the audit log."}
          </AlertDescription>
        </Alert>
      </TeamPage>
    )
  }

  return (
    <TeamPage width="large" title="Audit">
      <UrlFilters>
        <AuditTable teamKey={team} teamViews={teamViews} />
      </UrlFilters>
    </TeamPage>
  )
}

function AuditTable({
  teamKey,
  teamViews,
}: {
  teamKey: TeamAudit_team$key
  teamViews: ReturnType<typeof useTableViews>["teamViews"]
}) {
  const pagination = usePaginationFragment(TeamAudit_teamNode, teamKey)
  const { data } = pagination
  const [selected, setSelected] = useState<Entry | null>(null)

  const entries: Entry[] = useMemo(
    () =>
      (data.allAuditEntries?.edges ?? [])
        .map((e) => e.node)
        .filter((n): n is Entry => Boolean(n)),
    [data.allAuditEntries]
  )

  const columns: DataTableColumn<Entry>[] = useMemo(
    () => [
      {
        id: "at",
        header: "Time",
        enableSorting: false,
        cell: ({ row: { original } }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            <DateFormat date={original.at} />
          </span>
        ),
      },
      {
        id: "actor",
        header: "Actor",
        enableSorting: false,
        accessorFn: actorLabel,
        cell: ({ row: { original } }) => {
          const name = actorLabel(original)
          return (
            <div className="flex items-center gap-2 min-w-0">
              {original.actor.avatar ? (
                <img
                  src={original.actor.avatar}
                  alt=""
                  className="size-6 shrink-0 rounded-full object-cover"
                />
              ) : (
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-semibold">
                  {name.slice(0, 2).toUpperCase()}
                </span>
              )}
              <span className="truncate text-sm">{name}</span>
            </div>
          )
        },
      },
      {
        id: "operation",
        header: "Action",
        enableSorting: false,
        meta: { primary: true, filter: "text", filterLabel: "Filter audit events" },
        accessorFn: (row) => `${humanizeOperation(row.operation)} ${row.operation}`,
        cell: ({ row: { original } }) => (
          <button
            type="button"
            onClick={() => setSelected(original)}
            className="min-w-0 text-left after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            <div className="truncate">
              {humanizeOperation(original.operation)}
            </div>
            {original.detail ? (
              <div className="truncate text-xs text-muted-foreground">
                {original.detail}
              </div>
            ) : null}
          </button>
        ),
      },
      {
        id: "outcome",
        header: "Outcome",
        enableSorting: false,
        filterFn: "equalsString",
        meta: {
          filter: "select",
          param: "outcome",
          filterLabel: "Outcome",
          filterOptions: [
            { value: "SUCCEEDED", label: "Succeeded" },
            { value: "REFUSED", label: "Refused" },
            { value: "FAILED", label: "Failed" },
          ],
        },
        cell: ({ row: { original } }) => {
          const info = OUTCOMES[original.outcome] ?? {
            label: original.outcome,
            variant: "secondary" as const,
          }
          return <Badge variant={info.variant}>{info.label}</Badge>
        },
      },
      {
        id: "via",
        header: "Channel",
        enableSorting: false,
        meta: {
          filter: "select",
          param: "via",
          filterLabel: "Channel",
          filterOptions: Object.entries(CHANNELS).map(([value, label]) => ({
            value,
            label,
          })),
        },
        cell: ({ row: { original } }) => (
          <span className="text-xs text-muted-foreground">
            {CHANNELS[original.via] ?? original.via}
          </span>
        ),
      },
    ],
    []
  )

  return (
    <>
      <ConnectionTable
        id="team-audit"
        views={AUDIT_VIEWS}
        teamViews={teamViews}
        columns={columns}
        data={entries}
        getRowId={(row) => row.id}
        rowClassName="relative cursor-pointer"
        pagination={pagination}
        pageSize={30}
        emptyLabel="No audit entries"
        testId="audit-table"
      />

      <Drawer
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
        label="Audit entry details"
        size="small"
      >
        {selected ? (
          <>
            <DrawerHeader>
              <span className="truncate">
                {humanizeOperation(selected.operation)}
              </span>
            </DrawerHeader>
            <DrawerBody>
              <DrawerSections>
                <Section title="Event">
                  <Facts>
                    <Fact term="Time">
                      <DateFormat date={selected.at} />
                    </Fact>
                    <Fact term="Actor">{actorLabel(selected)}</Fact>
                    <Fact term="Operation">
                      <code className="font-mono text-xs">
                        {selected.operation}
                      </code>
                    </Fact>
                    <Fact term="Outcome">
                      <Badge
                        variant={
                          OUTCOMES[selected.outcome]?.variant ?? "secondary"
                        }
                      >
                        {OUTCOMES[selected.outcome]?.label ?? selected.outcome}
                      </Badge>
                    </Fact>
                    <Fact term="Channel">
                      {CHANNELS[selected.via] ?? selected.via}
                    </Fact>
                    {selected.detail ? (
                      <Fact term="Detail">{selected.detail}</Fact>
                    ) : null}
                  </Facts>
                </Section>

                {selected.changes.length > 0 ? (
                  <Section title="Changes">
                    <div className="grid gap-3">
                      {selected.changes.map((c, idx) => (
                        <div
                          key={`${c.resource}-${idx}`}
                          className="rounded-element border border-border bg-muted/40 p-3 text-xs"
                        >
                          <div className="mb-1.5 font-mono font-medium text-foreground">
                            {c.resource}
                          </div>
                          {c.after ? (
                            <pre className="overflow-x-auto font-mono text-[11px] text-muted-foreground">
                              {JSON.stringify(c.after, null, 2)}
                            </pre>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </Section>
                ) : null}
              </DrawerSections>
            </DrawerBody>
          </>
        ) : null}
      </Drawer>
    </>
  )
}
