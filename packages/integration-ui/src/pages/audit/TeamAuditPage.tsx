"use client"

import type { Message } from "@deployyy/ui/I18n"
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
import { useT } from "@deployyy/ui/I18n"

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

const CHANNELS: Record<string, Message | "API"> = {
  console: "Console",
  api: "API",
  mcp: "Agent",
  platform: "Platform",
}

const OUTCOMES: Record<string, { label: Message; variant: "secondary" | "warning" | "destructive" }> = {
  SUCCEEDED: { label: "Succeeded", variant: "secondary" },
  REFUSED: { label: "Refused", variant: "warning" },
  FAILED: { label: "Failed", variant: "destructive" },
}



function humanizeOperation(name: string): string {
  return name
    .replace(/[A-Z]/g, (letter) => ` ${letter.toLowerCase()}`)
    .replace(/^\w/, (letter) => letter.toUpperCase())
}

function actorLabel(entry: Entry): string | null {
  return (
    entry.actor.name ||
    entry.actor.email ||
    (entry.actor.kind === "system" ? "Platform" : entry.actor.sub)
  )
}

export function TeamAuditPage({ slug }: { slug: string }) {
  const t = useT()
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
      <TeamPage width="base" title={t("Audit")}>
        <Alert variant="destructive">
          <AlertTitle>{t("Team not found")}</AlertTitle>
          <AlertDescription>
            {t("You do not have access to this team or it no longer exists.")}
          </AlertDescription>
        </Alert>
      </TeamPage>
    )
  }

  if (!team.actions.auditRead.allowed) {
    return (
      <TeamPage width="base" title={t("Audit")}>
        <Alert>
          <AlertTitle>{t("Audit log unavailable")}</AlertTitle>
          <AlertDescription>
            {team.actions.auditRead.message ||
              t("Only team owners can read the audit log.")}
          </AlertDescription>
        </Alert>
      </TeamPage>
    )
  }

  return (
    <TeamPage width="base" title={t("Audit")}>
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
  const t = useT()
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
        header: t("Time"),
        enableSorting: false,
        cell: ({ row: { original } }) => (
          <span className="whitespace-nowrap text-xs text-muted-foreground">
            <DateFormat date={original.at} />
          </span>
        ),
      },
      {
        id: "actor",
        header: t("Actor"),
        enableSorting: false,
        accessorFn: (entry) => actorLabel(entry) || t("Unknown"),
        cell: ({ row: { original } }) => {
          const name = actorLabel(original) || t("Unknown")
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
        header: t("Action"),
        enableSorting: false,
        meta: { primary: true, filter: "text", filterLabel: t("Filter audit events") },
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
        header: t("Outcome"),
        enableSorting: false,
        filterFn: "equalsString",
        meta: {
          filter: "select",
          param: "outcome",
          filterLabel: t("Outcome"),
          filterOptions: [
            { value: "SUCCEEDED", label: t("Succeeded") },
            { value: "REFUSED", label: t("Refused") },
            { value: "FAILED", label: t("Failed") },
          ],
        },
        cell: ({ row: { original } }) => {
          const info = OUTCOMES[original.outcome]
          return (
            <Badge variant={info?.variant ?? "secondary"}>
              {info ? t(info.label) : original.outcome}
            </Badge>
          )
        },
      },
      {
        id: "via",
        header: t("Channel"),
        enableSorting: false,
        meta: {
          filter: "select",
          param: "via",
          filterLabel: t("Channel"),
          filterOptions: Object.entries(CHANNELS).map(([value, label]) => ({
            value,
            label: t.message(label),
          })),
        },
        cell: ({ row: { original } }) => (
          <span className="text-xs text-muted-foreground">
            {t.message(CHANNELS[original.via] ?? original.via)}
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
        views={[
          { id: "failed", name: t("Failed"), query: "outcome=FAILED" },
          { id: "refused", name: t("Refused"), query: "outcome=REFUSED" },
        ]}
        teamViews={teamViews}
        columns={columns}
        data={entries}
        getRowId={(row) => row.id}
        rowClassName="relative cursor-pointer"
        pagination={pagination}
        pageSize={30}
        emptyLabel={t("No audit entries")}
        testId="audit-table"
      />

      <Drawer
        open={Boolean(selected)}
        onOpenChange={(open) => !open && setSelected(null)}
        label={t("Audit entry details")}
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
                <Section title={t("Event")}>
                  <Facts>
                    <Fact term={t("Time")}>
                      <DateFormat date={selected.at} />
                    </Fact>
                    <Fact term={t("Actor")}>{actorLabel(selected) || t("Unknown")}</Fact>
                    <Fact term={t("Operation")}>
                      <code className="font-mono text-xs">
                        {selected.operation}
                      </code>
                    </Fact>
                    <Fact term={t("Outcome")}>
                      <Badge
                        variant={
                          OUTCOMES[selected.outcome]?.variant ?? "secondary"
                        }
                      >
                        {t.message(
                          OUTCOMES[selected.outcome]?.label ?? selected.outcome
                        )}
                      </Badge>
                    </Fact>
                    <Fact term={t("Channel")}>
                      {t.message(CHANNELS[selected.via] ?? selected.via)}
                    </Fact>
                    {selected.detail ? (
                      <Fact term={t("Detail")}>{selected.detail}</Fact>
                    ) : null}
                  </Facts>
                </Section>

                {selected.changes.length > 0 ? (
                  <Section title={t("Changes")}>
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
