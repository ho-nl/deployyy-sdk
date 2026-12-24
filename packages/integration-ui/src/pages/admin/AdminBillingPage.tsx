"use client"

import Link from "next/link"
import { CreditCardIcon } from "lucide-react"
import { useMemo, type ReactNode } from "react"
import { useLazyLoadQuery } from "react-relay"

import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { Badge } from "@deployyy/ui/Badge"
import { DataTable, type DataTableColumn } from "@deployyy/ui/DataTable"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import { SuperAdminBadge } from "@deployyy/ui/SuperAdminBadge"

import { teamBillingHref } from "../../context/PlatformAppContext.tsx"
import { ConsolePage } from "../../shell/ConsolePage.tsx"
import AdminBillingQueryNode, {
  type AdminBillingQuery,
} from "../../__generated__/AdminBillingQuery.graphql.ts"

type CustomerRow = NonNullable<
  NonNullable<AdminBillingQuery["response"]["viewer"]>["lagoCustomers"]
>["collection"][number]

function money(amountCents: number | string, currency?: string | null): string {
  const n = Number(amountCents)
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency: currency || "EUR",
    }).format((Number.isFinite(n) ? n : 0) / 100)
  } catch {
    return `${(n / 100).toFixed(2)} ${currency || "EUR"}`
  }
}

export function AdminBillingPage({
  extraSections,
}: {
  extraSections?: ReactNode
}) {
  const { viewer } = useLazyLoadQuery<AdminBillingQuery>(
    AdminBillingQueryNode,
    { page: 1 },
    { fetchPolicy: "store-and-network" }
  )

  const customers = viewer?.lagoCustomers?.collection ?? null
  const plans = viewer?.lagoPlans?.collection ?? []

  const columns: DataTableColumn<CustomerRow>[] = useMemo(
    () => [
      {
        id: "customer",
        header: "Team / Customer",
        meta: { primary: true, filter: "text", filterLabel: "Search billing customers" },
        accessorFn: (row) =>
          `${row.team?.displayName ?? ""} ${row.name ?? ""} ${row.legalName ?? ""}`,
        cell: ({ row: { original } }) => (
          <div className="min-w-0">
            {original.team ? (
              <Link
                href={teamBillingHref(original.team.slug)}
                className="font-medium text-foreground hover:underline"
              >
                {original.team.displayName || original.team.slug}
              </Link>
            ) : (
              <span className="font-medium">
                {(
                  original.legalName ||
                  original.name ||
                  original.externalId
                ).replace(/^gid:\/\/deployyy\/Team\//, "")}
              </span>
            )}
            {original.email ? (
              <div className="truncate text-xs text-muted-foreground">
                {original.email}
              </div>
            ) : null}
          </div>
        ),
      },
      {
        id: "location",
        header: "Location",
        cell: ({ row: { original } }) => (
          <span className="text-xs text-muted-foreground">
            {[original.city, original.country].filter(Boolean).join(", ") || "—"}
          </span>
        ),
      },
      {
        id: "invoices",
        header: "Invoices",
        cell: ({ row: { original } }) => {
          const list = original.invoices ?? []
          const overdue = list.filter((i) => i.paymentOverdue).length
          return (
            <div className="flex items-center gap-1.5">
              <Badge variant="secondary">{list.length} total</Badge>
              {overdue > 0 ? (
                <Badge variant="destructive">{overdue} overdue</Badge>
              ) : null}
            </div>
          )
        },
      },
      {
        id: "due",
        header: "Open balance",
        meta: { numeric: true },
        cell: ({ row: { original } }) => {
          const due = (original.invoices ?? []).reduce(
            (sum, inv) =>
              inv.paymentStatus === "succeeded"
                ? sum
                : sum + Number(inv.totalDueAmountCents || 0),
            0
          )
          return (
            <span className="font-mono text-xs font-medium">
              {money(due, original.currency)}
            </span>
          )
        },
      },
    ],
    []
  )

  return (
    <ConsolePage
      width="large"
      title={
        <span className="inline-flex items-center gap-2">
          Platform billing
          <SuperAdminBadge />
        </span>
      }
    >
      {!customers ? (
        <Alert variant="warning">
          <AlertTitle>Super admin access required</AlertTitle>
          <AlertDescription>
            Platform billing overview requires the super admin role.
          </AlertDescription>
        </Alert>
      ) : (
        <>
          <DataTable
            id="admin-billing-customers"
            columns={columns}
            data={customers}
            getRowId={(row) => row.externalId}
            emptyLabel="No billing customers"
            testId="admin-billing-table"
          />

          {plans.length > 0 ? (
            <SettingsCard
              title="Lago plan catalog"
              description="Plans registered in Lago across all Deployyy products."
              superAdmin
            >
              <ul className="divide-y divide-border-secondary text-sm">
                {plans.map((plan) => (
                  <li
                    key={plan.code}
                    className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{plan.name}</span>
                        <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                          {plan.code}
                        </code>
                      </div>
                      {plan.description ? (
                        <p className="text-xs text-muted-foreground">
                          {plan.description}
                        </p>
                      ) : null}
                    </div>
                    <span className="shrink-0 font-mono text-xs font-medium">
                      {money(plan.amountCents, plan.amountCurrency)}/
                      {plan.interval}
                    </span>
                  </li>
                ))}
              </ul>
            </SettingsCard>
          ) : null}

          {extraSections}
        </>
      )}
    </ConsolePage>
  )
}
