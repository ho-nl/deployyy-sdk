"use client"

import { numberFormat } from "../../intl/intl.ts"
import { useLocale, useT } from "@deployyy/ui/I18n"
import Link from "@deployyy/ui/Link"
import {
  CheckIcon,
  CreditCardIcon,
  ExternalLinkIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  ReceiptIcon,
  SparklesIcon,
  StarIcon,
  Trash2Icon,
  WalletIcon,
} from "lucide-react"
import { useRef, useState, type ReactNode } from "react"
import { useLazyLoadQuery, useMutation } from "react-relay"

import { useMutationForm } from "@deployyy/relay/form"
import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { Badge } from "@deployyy/ui/Badge"
import { Button, ButtonLink } from "@deployyy/ui/Button"
import {
  Dialog,
  DialogContent,
  DialogFormFooter,
  DialogHeader,
  DialogTitle,
} from "@deployyy/ui/Dialog"
import { FieldVariant } from "@deployyy/ui/form/fieldVariant"
import {
  FormErrorSnackbar,
  FormSuccessSnackbar,
  SubmitButton,
} from "@deployyy/ui/form/formStatus"
import { EmailField, TextField } from "@deployyy/ui/form/textFields"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@deployyy/ui/DropdownMenu"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { Field, FieldDescription, FieldLabel } from "@deployyy/ui/Field"
import { Input } from "@deployyy/ui/Input"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import { toast } from "@deployyy/ui/lib/toast"
import { cn } from "@deployyy/ui/lib/utils"

import {
  teamBillingHref,
  teamInvoicesHref,
  usePlatformApp,
} from "../../context/PlatformAppContext.tsx"
import { DateTimeFormat } from "../../intl/DateTimeFormat.tsx"
import { TeamPage } from "../../shell/ConsolePage.tsx"
import TeamBillingQueryNode, {
  type TeamBillingQuery,
} from "../../__generated__/TeamBillingQuery.graphql.ts"
import TeamProductPlanChangeMutationNode, {
  type TeamProductPlanChangeMutation,
} from "../../__generated__/TeamProductPlanChangeMutation.graphql.ts"
import TeamBillingPaymentSetupMutationNode, {
  type TeamBillingPaymentSetupMutation,
} from "../../__generated__/TeamBillingPaymentSetupMutation.graphql.ts"
import TeamBillingPaymentMethodDefaultMutationNode, {
  type TeamBillingPaymentMethodDefaultMutation,
} from "../../__generated__/TeamBillingPaymentMethodDefaultMutation.graphql.ts"
import TeamBillingPaymentMethodRemoveMutationNode, {
  type TeamBillingPaymentMethodRemoveMutation,
} from "../../__generated__/TeamBillingPaymentMethodRemoveMutation.graphql.ts"
import TeamBillingProfileUpdateMutationNode, {
  type TeamBillingProfileUpdateMutation,
} from "../../__generated__/TeamBillingProfileUpdateMutation.graphql.ts"
import TeamBudgetUpdateMutationNode, {
  type TeamBudgetUpdateMutation,
} from "../../__generated__/TeamBudgetUpdateMutation.graphql.ts"
import TeamBudgetRemoveMutationNode, {
  type TeamBudgetRemoveMutation,
} from "../../__generated__/TeamBudgetRemoveMutation.graphql.ts"

function formatMoney(
  amountCents: number,
  currency: string | null | undefined,
  locale: string
): string {
  try {
    return numberFormat({ style: "currency", currency: currency || "EUR" }, locale).format(amountCents / 100)
  } catch {
    return `${(amountCents / 100).toFixed(2)} ${currency || "EUR"}`
  }
}

function CardMark({
  method,
  cardLabel,
}: {
  method: string
  cardLabel?: string | null
}) {
  const label =
    method === "directdebit"
      ? "SEPA"
      : method === "paypal"
        ? "PayPal"
        : cardLabel?.slice(0, 4).toUpperCase() || "CARD"
  return (
    <span className="inline-flex h-6 min-w-10 items-center justify-center rounded border border-border bg-muted px-1.5 font-mono text-[10px] font-semibold text-foreground">
      {label}
    </span>
  )
}

export function TeamBillingPage({
  slug,
  planSlot,
  extraSections,
}: {
  slug: string
  planSlot?: ReactNode
  extraSections?: ReactNode
}) {
  const t = useT()
  const locale = useLocale()
  const { product, showProductPlans = true } = usePlatformApp()
  const [fetchKey, setFetchKey] = useState(0)
  const paymentMethodsRef = useRef<HTMLDivElement>(null)

  const data = useLazyLoadQuery<TeamBillingQuery>(
    TeamBillingQueryNode,
    { slug, product: product.slug },
    { fetchPolicy: "store-and-network", fetchKey }
  )

  const team = data.team
  const plans = data.billingProductPlans ?? []

  const [commitPlanChange, changingPlan] =
    useMutation<TeamProductPlanChangeMutation>(
      TeamProductPlanChangeMutationNode
    )
  const [commitSetup, settingUpPayment] =
    useMutation<TeamBillingPaymentSetupMutation>(
      TeamBillingPaymentSetupMutationNode
    )
  const [commitDefault, settingDefault] =
    useMutation<TeamBillingPaymentMethodDefaultMutation>(
      TeamBillingPaymentMethodDefaultMutationNode
    )
  const [commitRemoveMethod, removingMethod] =
    useMutation<TeamBillingPaymentMethodRemoveMutation>(
      TeamBillingPaymentMethodRemoveMutationNode
    )
  const [commitBudget, savingBudget] = useMutation<TeamBudgetUpdateMutation>(
    TeamBudgetUpdateMutationNode
  )
  const [commitBudgetRemove, removingBudget] =
    useMutation<TeamBudgetRemoveMutation>(TeamBudgetRemoveMutationNode)

  const [profileOpen, setProfileOpen] = useState(false)
  const profileForm = useMutationForm<
    TeamBillingProfileUpdateMutation,
    {
      legalName: string
      email: string
      addressLine1: string
      addressLine2: string
      zipcode: string
      city: string
      state: string
      taxIdentificationNumber: string
    }
  >(TeamBillingProfileUpdateMutationNode, {
    defaultValues: {
      legalName: "",
      email: "",
      addressLine1: "",
      addressLine2: "",
      zipcode: "",
      city: "",
      state: "",
      taxIdentificationNumber: "",
    },
  })

  const [budgetAmount, setBudgetAmount] = useState("")
  const [budgetInit, setBudgetInit] = useState(false)

  if (!team) {
    return (
      <TeamPage width="small" title={t("Billing")}>
        <Alert variant="destructive">
          <AlertTitle>{t("Team not found")}</AlertTitle>
          <AlertDescription>
            {t("You do not have access to this team or it no longer exists.")}
          </AlertDescription>
        </Alert>
      </TeamPage>
    )
  }

  if (!budgetInit && team.budget) {
    setBudgetInit(true)
    setBudgetAmount(String(team.budget.amountCents / 100))
  }

  const manageAbility = team.actions.billingManage
  const budgetAbility = team.actions.budgetUpdate
  const account = team.billingAccount
  const customer = account?.customer
  const paymentMethods = account?.paymentMethods ?? []
  const entitlements = team.productEntitlements
  const subscriptions = team.teamSubscriptions ?? []
  const spend = team.billingSpend

  const startPaymentSetup = (makeDefault = paymentMethods.length === 0) => {
    commitSetup({
      variables: {
        input: {
          teamId: team.id,
          returnPath: teamBillingHref(team.slug),
          makeDefault,
        },
      },
      onCompleted(resp, errors) {
        if (errors?.length) {
          toast.error(errors[0]?.message ?? t("Could not start payment setup"))
          return
        }
        const url = resp.teamBillingPaymentSetup.url
        if (url) {
          window.location.assign(url)
        } else {
          toast.error(
            resp.teamBillingPaymentSetup.message ||
              t("Payment setup checkout URL unavailable")
          )
        }
      },
      onError: (e) => { toast.error(e.message) },
    })
  }

  const handlePlanChange = (planCode: string) => {
    commitPlanChange({
      variables: {
        teamId: team.id,
        product: product.slug,
        planCode,
      },
      onCompleted(_resp, errors) {
        if (errors?.length) {
          const first = errors[0] as
            | { message?: string; extensions?: { code?: string } }
            | undefined
          if (
            first?.extensions?.code === "PAYMENT_METHOD_REQUIRED" ||
            /payment method/i.test(first?.message ?? "")
          ) {
            toast.error(
              t("Add a payment method below before upgrading to a paid plan.")
            )
            paymentMethodsRef.current?.scrollIntoView({ behavior: "smooth" })
            return
          }
          toast.error(first?.message ?? t("Plan change failed"))
          return
        }
        toast.success(t("Switched {product} plan to {planCode}", {
            product: product.name,
            planCode,
          }))
        setFetchKey((k) => k + 1)
      },
      onError: (e) => { toast.error(e.message) },
    })
  }

  const openProfileDialog = () => {
    profileForm.reset({
      legalName: customer?.legalName ?? "",
      email: customer?.email ?? "",
      addressLine1: customer?.addressLine1 ?? "",
      addressLine2: customer?.addressLine2 ?? "",
      zipcode: customer?.zipcode ?? "",
      city: customer?.city ?? "",
      state: customer?.state ?? "",
      taxIdentificationNumber: customer?.taxIdentificationNumber ?? "",
    })
    setProfileOpen(true)
  }

  return (
    <TeamPage
      width="small"
      title={t("Billing")}
      actions={
        <ButtonLink
          variant="outline"
          size="sm"
          render={<Link prefetch={false} href={teamInvoicesHref(team.slug)} />}
        >
          <ReceiptIcon data-icon="inline-start" />
          {t("Invoices")}
        </ButtonLink>
      }
    >
      {planSlot}

      {showProductPlans && plans.length > 0 ? (
        <SettingsCard
          title={t("{name} plan", { name: product.name })}
          description={t("Self-service subscription plans billed to this team's shared Deployyy account.")}
          data-testid="product-plans-card"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            {plans.map((plan) => {
              const active = entitlements?.planCode === plan.code
              const needsPaymentMethod =
                plan.amountCents > 0 && paymentMethods.length === 0
              return (
                <div
                  key={plan.code}
                  data-testid={`plan-card-${plan.code}`}
                  className={cn(
                    "flex flex-col justify-between rounded-element border p-4 transition-colors",
                    active
                      ? "border-primary bg-primary/[0.03]"
                      : "border-border bg-card"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-foreground">
                        {plan.name}
                      </span>
                      {active ? (
                        <Badge variant="default">{t("Current")}</Badge>
                      ) : plan.isDefault ? (
                        <Badge variant="secondary">{t("Free")}</Badge>
                      ) : null}
                    </div>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-2xl font-semibold tracking-tight">
                        {formatMoney(plan.amountCents, plan.currency, locale)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        /{t.message(plan.interval)}
                      </span>
                    </div>
                    {plan.description ? (
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        {plan.description}
                      </p>
                    ) : null}
                    {plan.features.length > 0 ? (
                      <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                        {plan.features.map((f) => (
                          <li
                            key={f.code}
                            className="flex items-center gap-1.5"
                          >
                            <CheckIcon className="size-3.5 shrink-0 text-emerald-600" />
                            <span>
                              {t.message(f.code.replace(/[_-]/g, " "))}
                              {f.unlimited
                                ? `: ${t("unlimited")}`
                                : f.limit != null
                                  ? `: ${t("up to {limit}", { limit: f.limit })}`
                                  : f.enabled
                                    ? ""
                                    : ` (${t("disabled")})`}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>

                  <div className="mt-4 pt-2">
                    {active ? (
                      <Button
                        size="sm"
                        variant="secondary"
                        className="w-full"
                        disabled
                      >
                        {t("Active plan")}
                      </Button>
                    ) : needsPaymentMethod ? (
                      <Button
                        size="sm"
                        variant="default"
                        className="w-full"
                        loading={settingUpPayment}
                        disabled={!manageAbility.allowed}
                        title={manageAbility.message ?? undefined}
                        onClick={() => startPaymentSetup(true)}
                      >
                        <CreditCardIcon data-icon="inline-start" />
                        {t("Add payment method to upgrade")}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant={plan.amountCents > 0 ? "default" : "outline"}
                        className="w-full"
                        loading={changingPlan}
                        disabled={!manageAbility.allowed}
                        title={manageAbility.message ?? undefined}
                        onClick={() => handlePlanChange(plan.code)}
                      >
                        <SparklesIcon data-icon="inline-start" />
                        {plan.amountCents > 0
                          ? t("Upgrade to {name}", { name: plan.name })
                          : t("Switch to {name}", { name: plan.name })}
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </SettingsCard>
      ) : null}

      {subscriptions.length > 0 ? (
        <SettingsCard
          title={t("Active subscriptions")}
          description={t("All Deployyy platform and product subscriptions billed to this team.")}
          data-testid="team-subscriptions-card"
        >
          <ul className="divide-y divide-border-secondary">
            {subscriptions.map((sub) => (
              <li
                key={sub.externalId}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">
                      {sub.planName || sub.planCode}
                    </span>
                    <Badge variant="secondary">
                      {sub.productSlug || t.message(sub.kind.toLowerCase())}
                    </Badge>
                    <Badge
                      variant={
                        sub.status === "active" ? "secondary" : "warning"
                      }
                    >
                      {t.message(sub.status)}
                    </Badge>
                  </div>
                  <div className="font-mono text-xs text-muted-foreground">
                    {sub.planCode}
                  </div>
                </div>
                <div className="shrink-0 text-right text-sm font-medium">
                  {formatMoney(sub.amountCents, sub.currency, locale)}
                  <span className="text-xs font-normal text-muted-foreground">
                    /{t.message(sub.interval)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </SettingsCard>
      ) : null}

      <div ref={paymentMethodsRef}>
        <SettingsCard
          title={t("Payment methods")}
          description={t("Cards and bank accounts on file for automatic invoice collection.")}
          headerAction={
            paymentMethods.length > 0 ? (
              <Button
                size="sm"
                variant="outline"
                loading={settingUpPayment}
                disabled={!manageAbility.allowed}
                title={manageAbility.message ?? undefined}
                onClick={() => startPaymentSetup(false)}
                data-testid="payment-method-add"
              >
                <PlusIcon data-icon="inline-start" />
                {t("Add payment method")}
              </Button>
            ) : undefined
          }
          data-testid="billing-payment-methods"
        >
          {paymentMethods.length > 0 ? (
            <ul className="divide-y divide-border-secondary">
              {paymentMethods.map((method) => {
                const brand =
                  method.method === "creditcard"
                    ? (method.cardLabel ?? t("Card"))
                    : method.method === "directdebit"
                      ? t("Bank account")
                      : method.method === "paypal"
                        ? "PayPal"
                        : method.method
                const label = method.lastDigits
                  ? `${brand} •••• ${method.lastDigits}`
                  : brand
                return (
                  <li
                    key={method.id}
                    className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                    data-testid="payment-method"
                  >
                    <CardMark
                      method={method.method}
                      cardLabel={method.cardLabel}
                    />
                    <span className="font-medium">
                      {method.lastDigits ? `•••• ${method.lastDigits}` : brand}
                    </span>
                    {method.default ? (
                      <Badge variant="secondary">
                        <CheckIcon data-icon="inline-start" />
                        {t("Default")}
                      </Badge>
                    ) : null}
                    <span className="ml-auto text-xs text-muted-foreground">
                      {method.expiryDate ? (
                        <>
                          {t("Valid until {date}", {
                            date: (
                              <DateTimeFormat
                                date={method.expiryDate}
                                month="2-digit"
                                year="numeric"
                                timeZone="UTC"
                              />
                            ),
                          })}
                        </>
                      ) : null}
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        disabled={!manageAbility.allowed}
                        render={
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={t("{label} actions", { label })}
                          />
                        }
                      >
                        <MoreHorizontalIcon className="size-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          disabled={method.default || settingDefault}
                          onClick={() =>
                            commitDefault({
                              variables: {
                                input: {
                                  teamId: team.id,
                                  paymentMethodId: method.id,
                                },
                              },
                              onCompleted(_r, errors) {
                                if (errors?.length) {
                                  toast.error(
                                    errors[0]?.message ?? t("Could not set default")
                                  )
                                  return
                                }
                                toast.success(t("{label} set as default", { label }))
                              },
                              onError: (e) => { toast.error(e.message) },
                            })
                          }
                        >
                          <StarIcon />
                          {t("Set as default")}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          variant="destructive"
                          disabled={removingMethod}
                          onClick={() =>
                            commitRemoveMethod({
                              variables: {
                                input: {
                                  teamId: team.id,
                                  paymentMethodId: method.id,
                                },
                              },
                              onCompleted(_r, errors) {
                                if (errors?.length) {
                                  toast.error(
                                    errors[0]?.message ?? t("Could not remove method")
                                  )
                                  return
                                }
                                toast.success(t("Removed {label}", { label }))
                              },
                              onError: (e) => { toast.error(e.message) },
                            })
                          }
                        >
                          <Trash2Icon />
                          {t("Remove")}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </li>
                )
              })}
            </ul>
          ) : (
            <EmptyState
              graphic={<CreditCardIcon aria-hidden />}
              heading={t("No payment method")}
              subheading={t("Add a card or SEPA direct debit right here — invoices across all Deployyy products are charged automatically.")}
              primaryAction={
                <Button
                  size="sm"
                  loading={settingUpPayment}
                  disabled={!manageAbility.allowed}
                  title={manageAbility.message ?? undefined}
                  onClick={() => startPaymentSetup(true)}
                  data-testid="payment-method-add"
                >
                  <PlusIcon data-icon="inline-start" />
                  {t("Add payment method")}
                </Button>
              }
            />
          )}
        </SettingsCard>
      </div>

      <SettingsCard
        title={t("Billing details")}
        description={t("Legal entity, VAT number, and address printed on every invoice.")}
        headerAction={
          <Button
            size="sm"
            variant="outline"
            disabled={!manageAbility.allowed}
            title={manageAbility.message ?? undefined}
            onClick={openProfileDialog}
            data-testid="billing-details-edit"
          >
            <PencilIcon data-icon="inline-start" />
            {t("Edit details")}
          </Button>
        }
        data-testid="billing-details"
      >
        {customer ? (
          <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-4 gap-y-2 text-sm">
            <dt className="text-muted-foreground">{t("Legal name")}</dt>
            <dd>{customer.legalName || customer.name || "—"}</dd>
            <dt className="text-muted-foreground">{t("Billing email")}</dt>
            <dd>{customer.email || "—"}</dd>
            <dt className="text-muted-foreground">{t("Address")}</dt>
            <dd>
              {[
                customer.addressLine1,
                customer.addressLine2,
                [customer.zipcode, customer.city].filter(Boolean).join(" "),
                customer.country,
              ]
                .filter(Boolean)
                .join(", ") || "—"}
            </dd>
            <dt className="text-muted-foreground">{t("VAT / Tax ID")}</dt>
            <dd className="font-mono text-xs">
              {customer.taxIdentificationNumber || "—"}
            </dd>
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">
            {t("Billing profile will be created when you edit details or add a payment method.")}
          </p>
        )}
      </SettingsCard>

      <SettingsCard
        title={t("Monthly spend & budget")}
        description={t("Current billing period spend and optional monthly spend cap.")}
        note={
          spend?.currency
            ? t("Current period: {amount} (previous: {previous})", {
                amount: formatMoney(spend.amountCents, spend.currency, locale),
                previous: formatMoney(
                  spend.previousAmountCents,
                  spend.currency,
                  locale
                ),
              })
            : undefined
        }
        action={
          <div className="flex items-center gap-2">
            {team.budget ? (
              <Button
                size="sm"
                variant="outline"
                loading={removingBudget}
                disabled={!budgetAbility.allowed}
                onClick={() =>
                  commitBudgetRemove({
                    variables: { input: { teamId: team.id } },
                    onCompleted(_r, errors) {
                      if (errors?.length) {
                        toast.error(
                          errors[0]?.message ?? t("Could not remove budget")
                        )
                        return
                      }
                      setBudgetAmount("")
                      toast.success(t("Spend limit removed"))
                    },
                    onError: (e) => { toast.error(e.message) },
                  })
                }
              >
                {t("Remove limit")}
              </Button>
            ) : null}
            <Button
              size="sm"
              loading={savingBudget}
              disabled={!budgetAbility.allowed || !budgetAmount.trim()}
              title={budgetAbility.message ?? undefined}
              onClick={() => {
                const euros = Number(budgetAmount)
                if (!Number.isFinite(euros) || euros <= 0) {
                  toast.error(t("Enter a positive budget amount"))
                  return
                }
                commitBudget({
                  variables: {
                    input: {
                      teamId: team.id,
                      budget: {
                        amountCents: Math.round(euros * 100),
                        currency:
                          team.budget?.currency ?? spend?.currency ?? "EUR",
                        pauseProduction: team.budget?.pauseProduction ?? false,
                      },
                    },
                  },
                  onCompleted(_r, errors) {
                    if (errors?.length) {
                      toast.error(
                        errors[0]?.message ?? t("Could not update budget")
                      )
                      return
                    }
                    toast.success(t("Monthly spend limit updated"))
                  },
                  onError: (e) => { toast.error(e.message) },
                })
              }}
            >
              <WalletIcon data-icon="inline-start" />
              {t("Save limit")}
            </Button>
          </div>
        }
      >
        <Field>
          <FieldLabel htmlFor="billing-budget-amount">
            {t("Monthly spend limit ({currency})", {
                currency: team.budget?.currency ?? spend?.currency ?? "EUR",
              })}
          </FieldLabel>
          <Input
            id="billing-budget-amount"
            type="number"
            min="1"
            step="1"
            placeholder={t("No limit set")}
            value={budgetAmount}
            disabled={!budgetAbility.allowed}
            onChange={(e) => setBudgetAmount(e.target.value)}
          />
          <FieldDescription>
            {t("Receive alerts and optional enforcement when spend approaches this amount.")}
          </FieldDescription>
        </Field>
      </SettingsCard>

      {extraSections}

      <Dialog open={profileOpen} onOpenChange={setProfileOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle icon={CreditCardIcon}>{t("Billing details")}</DialogTitle>
          </DialogHeader>
          <FieldVariant value="pill">
            <form
              noValidate
              className="grid gap-2"
              onSubmit={profileForm.handleMutation(async (values, mutate) => {
                const result = await mutate({
                  variables: {
                    input: {
                      teamId: team.id,
                      profile: {
                        legalName: values.legalName.trim() || null,
                        email: values.email.trim() || null,
                        addressLine1: values.addressLine1.trim() || null,
                        addressLine2: values.addressLine2.trim() || null,
                        zipcode: values.zipcode.trim() || null,
                        city: values.city.trim() || null,
                        state: values.state.trim() || null,
                        taxIdentificationNumber:
                          values.taxIdentificationNumber.trim() || null,
                      },
                    },
                  },
                })
                if (!result) return
                setProfileOpen(false)
              })}
            >
              <TextField
                control={profileForm.control}
                name="legalName"
                label={t("Legal name")}
              />
              <EmailField
                control={profileForm.control}
                name="email"
                label={t("Billing email")}
              />
              <TextField
                control={profileForm.control}
                name="addressLine1"
                label={t("Address")}
              />
              <TextField
                control={profileForm.control}
                name="zipcode"
                label={t("Postal code")}
              />
              <TextField
                control={profileForm.control}
                name="city"
                label={t("City")}
              />
              <TextField
                control={profileForm.control}
                name="taxIdentificationNumber"
                label={t("VAT / Tax ID")}
              />
              <DialogFormFooter
                form={profileForm}
                submit={
                  <SubmitButton control={profileForm.control}>
                    {t("Save")}
                  </SubmitButton>
                }
              />
            </form>
          </FieldVariant>
        </DialogContent>
      </Dialog>

      <FormErrorSnackbar control={profileForm.control} />
      <FormSuccessSnackbar control={profileForm.control}>
        {t("Saved billing details")}
      </FormSuccessSnackbar>
    </TeamPage>
  )
}
