"use client"

import { numberFormat } from "../../intl/intl.ts"
import { useLocale, useT } from "@deployyy/ui/I18n"
import Link from "@deployyy/ui/Link"
import { useSearchParams } from "next/navigation"
import {
  CreditCardIcon,
  DownloadIcon,
  ExternalLinkIcon,
  ReceiptIcon,
} from "lucide-react"
import { useMemo } from "react"
import { useLazyLoadQuery, useMutation } from "react-relay"

import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { Badge } from "@deployyy/ui/Badge"
import { Button, ButtonLink } from "@deployyy/ui/Button"
import { DataTable, type DataTableColumn } from "@deployyy/ui/DataTable"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import { toast } from "@deployyy/ui/lib/toast"

import {
  teamBillingHref,
  teamInvoiceHref,
  teamInvoicesHref,
} from "../../context/PlatformAppContext.tsx"
import { DateFormat } from "../../intl/DateTimeFormat.tsx"
import { TeamPage } from "../../shell/ConsolePage.tsx"
import TeamInvoicesQueryNode, {
  type TeamInvoicesQuery,
} from "../../__generated__/TeamInvoicesQuery.graphql.ts"
import TeamBillingInvoicePayMutationNode, {
  type TeamBillingInvoicePayMutation,
} from "../../__generated__/TeamBillingInvoicePayMutation.graphql.ts"
import TeamInvoiceDetailQueryNode, {
  type TeamInvoiceDetailQuery,
} from "../../__generated__/TeamInvoiceDetailQuery.graphql.ts"

type InvoiceRow = NonNullable<
  NonNullable<TeamInvoicesQuery["response"]["team"]>["lagoInvoices"]
>["collection"][number]

function money(
  amountCents: string | number,
  currency: string | null | undefined,
  locale: string
): string {
  const n = Number(amountCents)
  try {
    return numberFormat({ style: "currency", currency: currency || "EUR" }, locale).format((Number.isFinite(n) ? n : 0) / 100)
  } catch {
    return `${(n / 100).toFixed(2)} ${currency || "EUR"}`
  }
}

export function TeamInvoicesPage({ slug }: { slug: string }) {
  const t = useT()
  const locale = useLocale()
  const params = useSearchParams()
  const page = Math.max(1, Number(params.get("page") || 1) || 1)

  const data = useLazyLoadQuery<TeamInvoicesQuery>(
    TeamInvoicesQueryNode,
    { slug, page, status: null, paymentStatus: null },
    { fetchPolicy: "store-and-network" }
  )

  const [commitPay, paying] = useMutation<TeamBillingInvoicePayMutation>(
    TeamBillingInvoicePayMutationNode
  )

  const team = data.team
  if (!team) {
    return (
      <TeamPage width="base" title={t("Invoices")}>
        <Alert variant="destructive">
          <AlertTitle>{t("Team not found")}</AlertTitle>
          <AlertDescription>
            {t("You do not have access to this team.")}
          </AlertDescription>
        </Alert>
      </TeamPage>
    )
  }

  const invoices = team.lagoInvoices?.collection ?? []
  const canManage = team.actions.billingManage.allowed

  const columns: DataTableColumn<InvoiceRow>[] = useMemo(
    () => [
      {
        id: "number",
        header: t("Invoice"),
        meta: { primary: true, filter: "text", filterLabel: t("Search invoices") },
        accessorFn: (row) => row.number,
        cell: ({ row: { original } }) => (
          <Link
            href={teamInvoiceHref(team.slug, original.lagoId)}
            className="font-mono text-xs text-foreground after:absolute after:inset-0 after:content-[''] hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring"
          >
            {original.number}
          </Link>
        ),
      },
      {
        id: "issuingDate",
        header: t("Issued"),
        cell: ({ row: { original } }) => (
          <span className="text-xs text-muted-foreground">
            <DateFormat date={original.issuingDate} />
          </span>
        ),
      },
      {
        id: "paymentStatus",
        header: t("Status"),
        cell: ({ row: { original } }) => (
          <Badge
            variant={
              original.paymentOverdue
                ? "destructive"
                : original.paymentStatus === "succeeded"
                  ? "secondary"
                  : "warning"
            }
          >
            {original.paymentOverdue
              ? t("Overdue")
              : t.message(original.paymentStatus)}
          </Badge>
        ),
      },
      {
        id: "totalAmountCents",
        header: t("Total"),
        meta: { numeric: true },
        cell: ({ row: { original } }) => (
          <span className="font-mono text-xs">
            {money(original.totalAmountCents, original.currency, locale)}
          </span>
        ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        meta: { numeric: true },
        cell: ({ row: { original } }) => (
          <div className="relative z-10 flex items-center justify-end gap-1.5">
            {original.paymentStatus !== "succeeded" &&
            Number(original.totalDueAmountCents) > 0 &&
            canManage ? (
              <Button
                size="sm"
                loading={paying}
                onClick={() =>
                  commitPay({
                    variables: {
                      input: {
                        teamId: team.id,
                        invoiceId: original.lagoId,
                        returnPath: teamInvoicesHref(team.slug),
                      },
                    },
                    onCompleted(resp, errors) {
                      if (errors?.length) {
                        toast.error(errors[0]?.message ?? t("Payment failed"))
                        return
                      }
                      const url = resp.teamBillingInvoicePay.url
                      if (url) window.location.assign(url)
                      else
                        toast.error(
                          resp.teamBillingInvoicePay.message ||
                            t("Payment checkout unavailable")
                        )
                    },
                    onError: (e) => { toast.error(e.message) },
                  })
                }
              >
                <CreditCardIcon data-icon="inline-start" />
                {t("Pay")}
              </Button>
            ) : null}
            {original.fileUrl ? (
              <ButtonLink
                size="sm"
                variant="outline"
                render={
                  <a href={original.fileUrl} target="_blank" rel="noreferrer" />
                }
              >
                <DownloadIcon data-icon="inline-start" />
                PDF
              </ButtonLink>
            ) : null}
          </div>
        ),
      },
    ],
    [canManage, commitPay, paying, team.id, team.slug]
  )

  return (
    <TeamPage
      width="base"
      title={t("Invoices")}
      parentCrumb={{ href: teamBillingHref(team.slug), label: t("Billing") }}
    >
      <DataTable
        id="team-invoices"
        columns={columns}
        data={invoices}
        getRowId={(row) => row.lagoId}
        rowClassName="relative cursor-pointer"
        emptyLabel={t("No invoices yet")}
        testId="invoices-table"
      />
    </TeamPage>
  )
}

export function TeamInvoiceDetailPage({
  slug,
  invoiceId,
}: {
  slug: string
  invoiceId: string
}) {
  const t = useT()
  const locale = useLocale()
  const data = useLazyLoadQuery<TeamInvoiceDetailQuery>(
    TeamInvoiceDetailQueryNode,
    { slug, invoiceId },
    { fetchPolicy: "store-and-network" }
  )
  const [commitPay, paying] = useMutation<TeamBillingInvoicePayMutation>(
    TeamBillingInvoicePayMutationNode
  )

  const team = data.team
  const invoice = team?.lagoInvoice
  if (!team || !invoice) {
    return (
      <TeamPage
        width="small"
        title={t("Invoice")}
        backHref={teamInvoicesHref(slug)}
      >
        <Alert variant="destructive">
          <AlertTitle>{t("Invoice not found")}</AlertTitle>
          <AlertDescription>
            {t("This invoice does not exist or belongs to another team.")}
          </AlertDescription>
        </Alert>
      </TeamPage>
    )
  }

  return (
    <TeamPage
      width="small"
      title={invoice.number}
      backHref={teamInvoicesHref(team.slug)}
      parentCrumb={{ href: teamInvoicesHref(team.slug), label: t("Invoices") }}
      actions={
        <div className="flex items-center gap-2">
          {invoice.paymentStatus !== "succeeded" &&
          Number(invoice.totalDueAmountCents) > 0 &&
          team.actions.billingManage.allowed ? (
            <Button
              size="sm"
              loading={paying}
              onClick={() =>
                commitPay({
                  variables: {
                    input: {
                      teamId: team.id,
                      invoiceId: invoice.lagoId,
                      returnPath: teamInvoiceHref(team.slug, invoice.lagoId),
                    },
                  },
                  onCompleted(resp, errors) {
                    if (errors?.length) {
                      toast.error(errors[0]?.message ?? t("Payment failed"))
                      return
                    }
                    const url = resp.teamBillingInvoicePay.url
                    if (url) window.location.assign(url)
                  },
                  onError: (e) => { toast.error(e.message) },
                })
              }
            >
              <CreditCardIcon data-icon="inline-start" />
              {t("Pay {amount}", {
                amount: money(invoice.totalDueAmountCents, invoice.currency, locale),
              })}
            </Button>
          ) : null}
          {invoice.fileUrl ? (
            <ButtonLink
              size="sm"
              variant="outline"
              render={
                <a href={invoice.fileUrl} target="_blank" rel="noreferrer" />
              }
            >
              <ExternalLinkIcon data-icon="inline-start" />
              {t("Download PDF")}
            </ButtonLink>
          ) : null}
        </div>
      }
    >
      <SettingsCard
        title={t("Invoice {number}", { number: invoice.number })}
        badge={
          <Badge
            variant={
              invoice.paymentOverdue
                ? "destructive"
                : invoice.paymentStatus === "succeeded"
                  ? "secondary"
                  : "warning"
            }
          >
            {invoice.paymentOverdue
              ? t("Overdue")
              : t.message(invoice.paymentStatus)}
          </Badge>
        }
      >
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">{t("Issued")}</dt>
            <dd>
              <DateFormat date={invoice.issuingDate} />
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">{t("Due date")}</dt>
            <dd>
              <DateFormat date={invoice.paymentDueDate} />
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">{t("Subtotal (ex. tax)")}</dt>
            <dd className="font-mono">
              {money(invoice.subTotalExcludingTaxesAmountCents, invoice.currency, locale)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">{t("Total")}</dt>
            <dd className="font-mono font-semibold">
              {money(invoice.totalAmountCents, invoice.currency, locale)}
            </dd>
          </div>
        </dl>
      </SettingsCard>

      {invoice.fees && invoice.fees.length > 0 ? (
        <SettingsCard title={t("Line items")}>
          <ul className="divide-y divide-border-secondary text-sm">
            {invoice.fees.map((fee, idx) => (
              <li
                key={`${fee.itemName}-${idx}`}
                className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
              >
                <div>
                  <div className="font-medium">
                    {fee.invoiceDisplayName || fee.itemName}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {t(Number(fee.units) === 1 ? "{count} unit" : "{count} units", {
                      count: fee.units,
                    })}
                  </div>
                </div>
                <span className="font-mono text-xs font-medium">
                  {money(fee.amountCents, invoice.currency, locale)}
                </span>
              </li>
            ))}
          </ul>
        </SettingsCard>
      ) : null}
    </TeamPage>
  )
}
