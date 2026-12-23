"use client"

import { Badge } from "@deployyy/ui/Badge"
import { Button } from "@deployyy/ui/Button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@deployyy/ui/Card"
import { ExternalLink } from "@deployyy/ui/ExternalLink"

export interface SharedProductSubscription {
  productSlug: string
  productName: string
  planCode: string
  planName: string
  status: string
  monthlyCents: number
  currency: string
  upgradeHref?: string
}

export interface SharedInvoiceRow {
  id: string
  number: string
  status: string
  amountCents: number
  currency: string
  issuedAt: string
  pdfUrl?: string | null
}

function formatMoney(cents: number, currency: string) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: currency || "EUR",
  }).format(cents / 100)
}

/**
 * Shared Team Billing view showing all active Deployyy ecosystem product subscriptions
 * on one consolidated Team billing account.
 */
export function SharedTeamBilling({
  teamName,
  subscriptions,
  consoleBillingUrl = "https://console.deployyy.com",
  onUpgrade,
}: {
  teamName: string
  subscriptions: readonly SharedProductSubscription[]
  consoleBillingUrl?: string
  onUpgrade?: (productSlug: string) => void
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">Billing</h1>
          <p className="text-sm text-muted-foreground">
            Consolidated subscriptions and payment methods for {teamName}
          </p>
        </div>
        <ExternalLink href={consoleBillingUrl} className="text-sm font-medium">
          Manage payment methods
        </ExternalLink>
      </div>

      <div className="flex flex-col gap-4">
        {subscriptions.map((sub) => (
          <Card key={`${sub.productSlug}-${sub.planCode}`}>
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <span>{sub.productName}</span>
                    <Badge variant="secondary">{sub.planName}</Badge>
                  </CardTitle>
                  <CardDescription>
                    {sub.monthlyCents === 0
                      ? "Free plan"
                      : `${formatMoney(sub.monthlyCents, sub.currency)} / month`}
                  </CardDescription>
                </div>
                {onUpgrade ? (
                  <Button size="sm" onClick={() => onUpgrade(sub.productSlug)}>
                    Change plan
                  </Button>
                ) : null}
              </div>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Status: {sub.status} · Billed on the monthly {teamName} invoice
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}

/**
 * Shared Team Invoices table across all Deployyy ecosystem products.
 */
export function SharedTeamInvoices({
  teamName,
  invoices,
}: {
  teamName: string
  invoices: readonly SharedInvoiceRow[]
}) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-lg font-semibold">Invoices</h1>
        <p className="text-sm text-muted-foreground">
          Consolidated monthly invoices for {teamName}
        </p>
      </div>
      <Card>
        <CardContent className="divide-y divide-border p-0">
          {invoices.length === 0 ? (
            <div className="p-6 text-sm text-muted-foreground">No invoices yet</div>
          ) : (
            invoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <div className="flex items-center gap-3">
                  <span className="font-medium">{inv.number}</span>
                  <Badge variant="outline">{inv.status}</Badge>
                  <span className="text-muted-foreground">{inv.issuedAt}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-medium tabular-nums">
                    {formatMoney(inv.amountCents, inv.currency)}
                  </span>
                  {inv.pdfUrl ? (
                    <ExternalLink href={inv.pdfUrl} className="text-xs">
                      PDF
                    </ExternalLink>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  )
}
