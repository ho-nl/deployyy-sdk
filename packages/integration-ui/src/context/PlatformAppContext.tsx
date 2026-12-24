"use client"

import { createContext, use, type ReactNode } from "react"

export interface PlatformProductMeta {
  /** Product slug matching Lago & DEPLOYYY_PRODUCTS (e.g. `"console"`, `"demo"`). */
  slug: string
  /** Display name shown in header/switcher (e.g. `"Deployyy"`, `"Deployyy Demo"`). */
  name: string
  /** Optional custom icon for the product; defaults to `<BrandMark />`. */
  icon?: ReactNode
}

export interface PlatformAppConfig {
  product: PlatformProductMeta
  /** Default team landing path (defaults to `/${team}`). */
  homeHref?: (teamSlug: string) => string
  /** Whether to show Lago self-service `ProductPlansCard` on `/[team]/~/billing` (defaults to true for non-console apps). */
  showProductPlans?: boolean
  /** Legal document base URL or links. */
  legalBaseUrl?: string
}

const DEFAULT_CONFIG: PlatformAppConfig = {
  product: { slug: "console", name: "Deployyy" },
  homeHref: (team) => `/${encodeURIComponent(team)}`,
  showProductPlans: true,
  legalBaseUrl: "https://deployyy.com",
}

const PlatformAppContext = createContext<PlatformAppConfig>(DEFAULT_CONFIG)

export function PlatformAppProvider({
  config,
  children,
}: {
  config: PlatformAppConfig
  children: ReactNode
}) {
  return (
    <PlatformAppContext
      value={{
        ...DEFAULT_CONFIG,
        ...config,
      }}
    >
      {children}
    </PlatformAppContext>
  )
}

export function usePlatformApp(): PlatformAppConfig {
  return use(PlatformAppContext)
}

/** Shared path helpers for all Deployyy ecosystem apps. */
export function teamHref(team: string): string {
  return `/${encodeURIComponent(team)}`
}
export function teamSettingsHref(team: string): string {
  return `${teamHref(team)}/~/settings`
}
export function teamMembersHref(team: string): string {
  return `${teamHref(team)}/~/team`
}
export function teamAuditHref(team: string): string {
  return `${teamHref(team)}/~/audit`
}
export function teamBillingHref(team: string): string {
  return `${teamHref(team)}/~/billing`
}
export function teamInvoicesHref(team: string): string {
  return `${teamHref(team)}/~/billing/invoices`
}
export function teamInvoiceHref(team: string, invoiceId: string): string {
  return `${teamInvoicesHref(team)}/${encodeURIComponent(invoiceId)}`
}
export const ACCOUNT_HREF = "/~/account"
export const ACCOUNT_AUTH_HREF = "/~/account/authentication"
export const ACCOUNT_NOTIFICATIONS_HREF = "/~/account/notifications"
export const TEAM_CREATE_HREF = "/teams/new"
export const GRAPHQL_EXPLORER_HREF = "/api-reference/graphql"
export const ADMIN_TEAMS_HREF = "/~/teams"
export const ADMIN_BILLING_HREF = "/~/billing"
export const DEBUG_COMPONENTS_HREF = "/debug/components"
export const DEBUG_SHELL_HREF = "/debug/shell"
