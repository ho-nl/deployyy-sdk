"use client"

import Link from "next/link"
import {
  CreditCardIcon,
  MoreHorizontalIcon,
  ReceiptIcon,
} from "lucide-react"
import { useMemo } from "react"
import { useLazyLoadQuery } from "react-relay"

import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { Badge } from "@deployyy/ui/Badge"
import { Button } from "@deployyy/ui/Button"
import { DataTable, type DataTableColumn } from "@deployyy/ui/DataTable"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@deployyy/ui/DropdownMenu"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import { SuperAdminBadge } from "@deployyy/ui/SuperAdminBadge"
import { UrlFilters } from "@deployyy/ui/UrlFilters"

import {
  teamBillingHref,
  teamInvoicesHref,
} from "../../context/PlatformAppContext.tsx"
import { DateFormat } from "../../intl/DateTimeFormat.tsx"
import { ConsolePage } from "../../shell/ConsolePage.tsx"
import AdminBillingQueryNode, {
  type AdminBillingQuery,
} from "../../__generated__/AdminBillingQuery.graphql.ts"

type CustomerRow = NonNullable<
  NonNullable<AdminBillingQuery["response"]["viewer"]>["lagoCustomers"]
>["collection"][number]

interface BillingTableRow {
  customer: CustomerRow
  teamName: string
  openCount: number
  overdueCount: number
  dueCents: number
  lastInvoiceDate: string | null
  stateLabel: "Active" | "Payment failed" | "Removed"
  stateVariant: "secondary" | "destructive"
}

const VIEWS = [
  { id: "failed", name: "Payment failed", query: "status=Payment+failed" },
]

function teamDisplayName(team: NonNullable<CustomerRow["team"]>): string {
  const base = team.displayName || team.slug
  if (team.personal && team.personalOwner?.name) {
    return `${base} · ${team.personalOwner.name}`
  }
  return base
}

function money(cents: number | string, currency?: string | null): string {
  const n = Number(cents || 0) / 100
  const cur = currency || "EUR"
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency: cur,
    }).format(n)
  } catch {
    return `${n.toFixed(2)} ${cur}`
  }
}

export function AdminBillingPage() {
  const { viewer } = useLazyLoadQuery<AdminBillingQuery>(
    AdminBillingQueryNode,
    { page: 1 },
    { fetchPolicy: "store-and-network" }
  )

  const customers = viewer?.lagoCustomers?.collection ?? null
  const plans = viewer?.lagoPlans?.collection ?? []

  const rows: BillingTableRow[] = useMemo(() => {
    if (!customers) return []
    return customers
      .filter((c) => c.externalId.startsWith("gid://deployyy/Team/"))
      .map((customer) => {
        const invoices = customer.invoices ?? []
        const openInvoices = invoices.filter(
          (inv) =>
            inv.status === "finalized" &&
            inv.paymentStatus !== "succeeded" &&
            Number(inv.totalDueAmountCents || 0) > 0
        )
        const dueCents = openInvoices.reduce(
          (sum, inv) => sum + Number(inv.totalDueAmountCents || 0),
          0
        )
        const overdueCount = openInvoices.filter(
          (inv) => inv.paymentOverdue
        ).length
        const lastInvoiceDate =
          invoices
            .filter((inv) => inv.status === "finalized" && inv.issuingDate)
            .map((inv) => inv.issuingDate)
            .sort()
            .at(-1) ?? null

        const hasFailed = openInvoices.some(
          (inv) => inv.paymentStatus === "failed"
        )
        const stateLabel: BillingTableRow["stateLabel"] = hasFailed
          ? "Payment failed"
          : !customer.team
            ? "Removed"
            : "Active"
        const stateVariant: BillingTableRow["stateVariant"] = hasFailed
          ? "destructive"
          : "secondary"

        const teamName = customer.team
          ? teamDisplayName(customer.team)
          : (customer.legalName || customer.name || customer.externalId).replace(
              /^gid:\/\/deployyy\/Team\//,
              ""
            )

        return {
          customer,
          teamName,
          openCount: openInvoices.length,
          overdueCount,
          dueCents,
          lastInvoiceDate,
          stateLabel,
          stateVariant,
        }
      })
  }, [customers])

  const columns: DataTableColumn<BillingTableRow>[] = useMemo(
    () => [
      {
        id: "icon",
        header: "",
        enableSorting: false,
        meta: { className: "w-0 pr-0" },
        cell: ({ row: { original } }) => {
          const team = original.customer.team
          const src = team?.icon || team?.iconUrl
          if (src) {
            return (
              <img
                src={src}
                alt=""
                className="size-6 shrink-0 rounded-[5px] object-cover"
              />
            )
          }
          return (
            <span className="flex size-6 shrink-0 items-center justify-center rounded-[5px] bg-muted text-[10px] font-semibold text-muted-foreground">
              {original.teamName.slice(0, 2).toUpperCase()}
            </span>
          )
        },
      },
      {
        id: "team",
        header: "Team",
        meta: {
          primary: true,
          filter: "text",
          filterLabel: "Search and filter teams",
        },
        accessorFn: (row) =>
          `${row.teamName} ${row.customer.email ?? ""} ${row.customer.team?.slug ?? ""}`,
        cell: ({ row: { original } }) => (
          <div className="min-w-0">
            {original.customer.team ? (
              <Link
                prefetch={false}
                href={teamBillingHref(original.customer.team.slug)}
                className="block truncate text-foreground after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
              >
                {original.teamName}
              </Link>
            ) : (
              <span className="block truncate">
                {original.teamName}
              </span>
            )}
            {original.customer.email ? (
              <div className="truncate text-xs text-muted-foreground">
                {original.customer.email}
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
            {[original.customer.city, original.customer.country]
              .filter(Boolean)
              .join(", ") || "—"}
          </span>
        ),
      },
      {
        id: "due",
        header: "Open amount",
        accessorFn: (row) => row.dueCents,
        meta: { numeric: true },
        cell: ({ row: { original } }) =>
          original.openCount > 0 ? (
            <span className="font-mono text-xs">
              {money(original.dueCents, original.customer.currency)}
            </span>
          ) : (
            <span className="font-mono text-xs text-muted-foreground">
              {money(0, original.customer.currency)}
            </span>
          ),
      },
      {
        id: "open",
        header: "Open",
        accessorFn: (row) => row.openCount,
        meta: { numeric: true },
        cell: ({ row: { original } }) =>
          original.openCount > 0 ? (
            <span className="font-mono text-xs">{original.openCount}</span>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: "overdue",
        header: "Overdue",
        accessorFn: (row) => row.overdueCount,
        meta: { numeric: true },
        cell: ({ row: { original } }) =>
          original.overdueCount > 0 ? (
            <Badge variant="destructive">{original.overdueCount}</Badge>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: "last",
        header: "Last invoice",
        accessorFn: (row) => row.lastInvoiceDate ?? "",
        cell: ({ row: { original } }) =>
          original.lastInvoiceDate ? (
            <span className="text-xs text-muted-foreground">
              <DateFormat date={original.lastInvoiceDate} />
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: "status",
        header: "Status",
        accessorFn: (row) => row.stateLabel,
        filterFn: "inValues",
        meta: { filter: "multiSelect" },
        cell: ({ row: { original } }) => (
          <Badge variant={original.stateVariant}>{original.stateLabel}</Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        enableHiding: false,
        meta: { className: "text-right" },
        cell: ({ row: { original } }) => {
          const team = original.customer.team
          if (!team) return null
          return (
            <div className="relative z-10 flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`${original.teamName} actions`}
                    />
                  }
                >
                  <MoreHorizontalIcon className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    render={
                      <Link prefetch={false} href={teamBillingHref(team.slug)} />
                    }
                  >
                    <CreditCardIcon />
                    Billing settings
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    render={
                      <Link
                        prefetch={false}
                        href={teamInvoicesHref(team.slug)}
                      />
                    }
                  >
                    <ReceiptIcon />
                    Invoices
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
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
        <div className="grid gap-6">
          <UrlFilters>
            <DataTable
              id="admin-billing-customers"
              views={VIEWS}
              columns={columns}
              data={rows}
              getRowId={(r) => r.customer.externalId}
              rowClassName="relative cursor-pointer"
              emptyLabel="No billing customers"
              testId="admin-billing-table"
            />
          </UrlFilters>

          <SettingsCard
            title="Lago plan catalog"
            badge={<SuperAdminBadge />}
            description="Plans registered in Lago across all Deployyy products."
          >
            {plans.length === 0 ? (
              <p className="text-sm text-muted-foreground">No plans loaded.</p>
            ) : (
              <div className="divide-y divide-border-secondary">
                {plans.map((p) => (
                  <div
                    key={p.code}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{p.name}</span>
                        <Badge
                          variant="secondary"
                          className="font-mono text-[10px]"
                        >
                          {p.code}
                        </Badge>
                      </div>
                      {p.description ? (
                        <p className="text-xs text-muted-foreground">
                          {p.description}
                        </p>
                      ) : null}
                    </div>
                    <span className="font-mono text-xs font-medium">
                      {money(p.amountCents, p.amountCurrency)}/{p.interval}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </SettingsCard>
        </div>
      )}
    </ConsolePage>
  )
}
