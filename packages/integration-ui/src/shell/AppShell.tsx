"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BellIcon,
  Building2Icon,
  Code2Icon,
  ComponentIcon,
  CreditCardIcon,
  FileClockIcon,
  KeyRoundIcon,
  LayoutPanelLeftIcon,
  ReceiptIcon,
  SettingsIcon,
  ShieldIcon,
  TerminalIcon,
  UsersIcon,
} from "lucide-react"
import * as React from "react"
import { useLazyLoadQuery } from "react-relay"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarMode,
  SidebarProvider,
  SidebarSecondarySlot,
  useSidebar,
} from "@deployyy/ui/Sidebar"

import {
  ACCOUNT_AUTH_HREF,
  ACCOUNT_HREF,
  ACCOUNT_NOTIFICATIONS_HREF,
  ADMIN_BILLING_HREF,
  ADMIN_TEAMS_HREF,
  DEBUG_COMPONENTS_HREF,
  DEBUG_SHELL_HREF,
  GRAPHQL_EXPLORER_HREF,
  teamAuditHref,
  teamBillingHref,
  teamInvoicesHref,
  teamMembersHref,
  teamSettingsHref,
  usePlatformApp,
} from "../context/PlatformAppContext.tsx"
import ShellViewerQueryNode, {
  type ShellViewerQuery,
} from "../__generated__/ShellViewerQuery.graphql.ts"
import { ConsolePanels } from "./ConsolePanels.tsx"
import { ConsoleTopbar } from "./ConsoleTopbar.tsx"
import { NavigationGuard } from "./NavigationGuard.tsx"
import { NavUser, type NavUserTeam } from "./NavUser.tsx"
import { ProductSwitcher, type SwitcherProduct } from "./ProductSwitcher.tsx"
import {
  SettingsSecondaryNav,
  type SecondaryNavGroup,
} from "./SettingsSecondaryNav.tsx"

export interface PrimaryNavSubItem {
  label: string
  href: string
  active?: boolean
}

export interface PrimaryNavItem {
  label: string
  href: string
  icon: React.ReactNode
  active?: boolean
  children?: readonly PrimaryNavSubItem[]
}

type SecondaryKind = "settings" | "developers" | "admin" | null

function secondaryKindFor(pathname: string): SecondaryKind {
  if (
    pathname === "/~/teams" ||
    pathname.startsWith("/~/teams/") ||
    pathname === "/~/billing" ||
    pathname.startsWith("/~/billing/")
  ) {
    return "admin"
  }
  if (
    pathname.includes("/~/settings") ||
    pathname.includes("/~/team") ||
    pathname.includes("/~/audit") ||
    pathname.includes("/~/billing") ||
    pathname.startsWith("/~/account")
  ) {
    return "settings"
  }
  if (
    pathname.startsWith("/api-reference") ||
    pathname.startsWith("/debug")
  ) {
    return "developers"
  }
  return null
}

function teamSlugFromPath(pathname: string): string | undefined {
  const seg = pathname.split("/").filter(Boolean)[0]
  if (!seg) return undefined
  if (
    seg === "~" ||
    seg === "teams" ||
    seg === "api-reference" ||
    seg === "debug" ||
    seg === "auth" ||
    seg === "no-access"
  ) {
    return undefined
  }
  return decodeURIComponent(seg)
}

export function AppShell({
  teamSlug,
  navItems,
  extraDeveloperItems,
  extraAdminItems,
  children,
}: {
  teamSlug?: string
  navItems: readonly PrimaryNavItem[]
  extraDeveloperItems?: SecondaryNavGroup["items"]
  extraAdminItems?: SecondaryNavGroup["items"]
  children: React.ReactNode
}) {
  return (
    <NavigationGuard>
      <SidebarProvider className="h-dvh overflow-hidden bg-sidebar [--console-topbar-height:3.5rem]">
        <AppShellInner
          teamSlug={teamSlug}
          navItems={navItems}
          extraDeveloperItems={extraDeveloperItems}
          extraAdminItems={extraAdminItems}
        >
          {children}
        </AppShellInner>
      </SidebarProvider>
    </NavigationGuard>
  )
}

function AppShellInner({
  teamSlug: explicitTeamSlug,
  navItems,
  extraDeveloperItems,
  extraAdminItems,
  children,
}: {
  teamSlug?: string
  navItems: readonly PrimaryNavItem[]
  extraDeveloperItems?: SecondaryNavGroup["items"]
  extraAdminItems?: SecondaryNavGroup["items"]
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const { product, homeHref } = usePlatformApp()
  const { isMobile, setOpenMobile, setReady } = useSidebar()
  const [revealed, setRevealed] = React.useState(false)

  React.useEffect(() => {
    setReady()
  }, [setReady])

  React.useEffect(() => {
    const frame = requestAnimationFrame(() => setRevealed(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const data = useLazyLoadQuery<ShellViewerQuery>(
    ShellViewerQueryNode,
    {},
    { fetchPolicy: "store-and-network" }
  )

  const viewer = data.viewer
  const teams: NavUserTeam[] = (viewer?.teams?.nodes ?? []).map((t) => ({
    id: t.id,
    slug: t.slug,
    displayName: t.displayName,
    personal: t.personal,
    icon: t.icon ?? t.iconUrl ?? null,
  }))

  const pathTeamSlug = explicitTeamSlug ?? teamSlugFromPath(pathname)
  const [rememberedTeamSlug, setRememberedTeamSlug] = React.useState<string>()

  React.useEffect(() => {
    try {
      if (pathTeamSlug) {
        window.sessionStorage.setItem("deployyy_last_team", pathTeamSlug)
        setRememberedTeamSlug(pathTeamSlug)
      } else {
        const stored = window.sessionStorage.getItem("deployyy_last_team")
        if (stored) setRememberedTeamSlug(stored)
      }
    } catch {
      // sessionStorage unavailable
    }
  }, [pathTeamSlug])

  const preferredSlug = pathTeamSlug ?? rememberedTeamSlug
  const activeTeam =
    teams.find((t) => t.slug === preferredSlug) ??
    teams.find((t) => !t.personal) ??
    teams[0] ??
    null
  const resolvedTeamSlug = activeTeam?.slug ?? preferredSlug ?? ""

  const isSuperAdmin = Boolean(
    viewer?.actions?.pricingManage?.allowed ||
      viewer?.roleAssignments?.nodes?.some((ra) =>
        ra.roles?.some(
          (r) => r?.key === "super_admin" || r?.key === "platform_admin"
        )
      )
  )

  const displayName =
    viewer?.human?.profile?.displayName ||
    viewer?.machine?.name ||
    viewer?.username ||
    "Account"
  const email = viewer?.human?.email?.email ?? viewer?.preferredLoginName ?? ""
  const products: SwitcherProduct[] = (viewer?.products ?? []).map((p) => ({
    slug: p.slug,
    name: p.name,
    origin: p.origin,
    icon: p.icon,
    visibility: p.visibility,
  }))

  const secondaryKind = secondaryKindFor(pathname)
  const backHref = resolvedTeamSlug
    ? homeHref
      ? homeHref(resolvedTeamSlug)
      : `/${encodeURIComponent(resolvedTeamSlug)}`
    : "/"

  const settingsGroups: SecondaryNavGroup[] = React.useMemo(() => {
    const groups: SecondaryNavGroup[] = []
    if (resolvedTeamSlug) {
      groups.push({
        heading: activeTeam?.displayName || resolvedTeamSlug,
        subheading: "Team",
        items: [
          {
            label: "General",
            href: teamSettingsHref(resolvedTeamSlug),
            icon: <SettingsIcon />,
          },
          {
            label: "Members",
            href: teamMembersHref(resolvedTeamSlug),
            icon: <UsersIcon />,
          },
          {
            label: "Audit",
            href: teamAuditHref(resolvedTeamSlug),
            icon: <FileClockIcon />,
          },
          {
            label: "Billing",
            href: teamBillingHref(resolvedTeamSlug),
            icon: <CreditCardIcon />,
          },
          {
            label: "Invoices",
            href: teamInvoicesHref(resolvedTeamSlug),
            icon: <ReceiptIcon />,
          },
        ],
      })
    }
    groups.push({
      heading: displayName,
      subheading: "Account",
      items: [
        {
          label: "General",
          href: ACCOUNT_HREF,
          icon: <SettingsIcon />,
        },
        {
          label: "Authentication",
          href: ACCOUNT_AUTH_HREF,
          icon: <KeyRoundIcon />,
        },
        {
          label: "Notifications",
          href: ACCOUNT_NOTIFICATIONS_HREF,
          icon: <BellIcon />,
        },
      ],
    })
    return groups
  }, [activeTeam?.displayName, displayName, resolvedTeamSlug])

  const developersGroups: SecondaryNavGroup[] = React.useMemo(
    () => [
      {
        heading: "API & Reference",
        items: [
          {
            label: "GraphQL Explorer",
            href: GRAPHQL_EXPLORER_HREF,
            icon: <TerminalIcon />,
          },
          ...(extraDeveloperItems ?? []),
        ],
      },
      {
        heading: "Design System",
        items: [
          {
            label: "Components",
            href: DEBUG_COMPONENTS_HREF,
            icon: <ComponentIcon />,
          },
          {
            label: "Shell & Animations",
            href: DEBUG_SHELL_HREF,
            icon: <LayoutPanelLeftIcon />,
          },
        ],
      },
    ],
    [extraDeveloperItems]
  )

  const adminGroups: SecondaryNavGroup[] = React.useMemo(
    () => [
      {
        heading: "Platform Admin",
        subheading: "Super admin",
        items: [
          {
            label: "Teams",
            href: ADMIN_TEAMS_HREF,
            icon: <Building2Icon />,
          },
          {
            label: "Billing",
            href: ADMIN_BILLING_HREF,
            icon: <CreditCardIcon />,
          },
          ...(extraAdminItems ?? []),
        ],
      },
    ],
    [extraAdminItems]
  )

  const secondaryNode =
    secondaryKind === "settings" ? (
      <SettingsSecondaryNav
        title="Settings"
        backHref={backHref}
        pathname={pathname}
        groups={settingsGroups}
      />
    ) : secondaryKind === "developers" ? (
      <SettingsSecondaryNav
        title="Developers"
        backHref={backHref}
        pathname={pathname}
        groups={developersGroups}
      />
    ) : secondaryKind === "admin" && isSuperAdmin ? (
      <SettingsSecondaryNav
        title="Admin"
        backHref={backHref}
        pathname={pathname}
        groups={adminGroups}
      />
    ) : null

  const reveal = revealed ? "revealed" : "pending"

  return (
    <>
      <SidebarMode mode="prefer-open" />
      <Sidebar collapsible="icon">
        {isMobile && secondaryNode ? (
          secondaryNode
        ) : (
          <>
            <ProductSwitcher
              currentSlug={product.slug}
              currentName={product.name}
              products={products}
              activeTeamSlug={resolvedTeamSlug || undefined}
            />
            <SidebarContent
              data-testid="sidebar-nav"
              data-sidebar-reveal={reveal}
              className="relative px-3 pt-1"
            >
              <SidebarGroup className="p-0">
                <SidebarGroupContent>
                  <SidebarMenu>
                    {navItems.map((item) => {
                      const active =
                        item.active ??
                        (pathname === item.href ||
                          pathname.startsWith(`${item.href}/`))
                      return (
                        <SidebarMenuItem key={item.href}>
                          <SidebarMenuButton
                            isActive={active}
                            tooltip={item.label}
                            render={
                              <Link
                                prefetch={false}
                                href={item.href}
                                onClick={() => setOpenMobile(false)}
                              />
                            }
                          >
                            {item.icon}
                            <span data-slot="sidebar-label">{item.label}</span>
                          </SidebarMenuButton>
                          {item.children && item.children.length > 0 ? (
                            <SidebarMenuSub>
                              {item.children.map((sub) => (
                                <SidebarMenuSubItem key={sub.href}>
                                  <SidebarMenuSubButton
                                    isActive={sub.active}
                                    render={
                                      <Link
                                        prefetch={false}
                                        href={sub.href}
                                        onClick={() => setOpenMobile(false)}
                                      />
                                    }
                                  >
                                    <span>{sub.label}</span>
                                  </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                              ))}
                            </SidebarMenuSub>
                          ) : null}
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            </SidebarContent>

            <SidebarFooter data-sidebar-reveal={reveal} className="gap-1 px-3 pb-3">
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={secondaryKind === "developers"}
                    tooltip="Developers"
                    render={
                      <Link
                        prefetch={false}
                        href={GRAPHQL_EXPLORER_HREF}
                        onClick={() => setOpenMobile(false)}
                      />
                    }
                  >
                    <Code2Icon />
                    <span data-slot="sidebar-label">Developers</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {isSuperAdmin ? (
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      isActive={secondaryKind === "admin"}
                      tooltip="Admin"
                      render={
                        <Link
                          prefetch={false}
                          href={ADMIN_TEAMS_HREF}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                    >
                      <ShieldIcon />
                      <span data-slot="sidebar-label">Admin</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ) : null}
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={secondaryKind === "settings"}
                    tooltip="Settings"
                    render={
                      <Link
                        prefetch={false}
                        href={
                          resolvedTeamSlug
                            ? teamSettingsHref(resolvedTeamSlug)
                            : ACCOUNT_HREF
                        }
                        onClick={() => setOpenMobile(false)}
                      />
                    }
                  >
                    <SettingsIcon />
                    <span data-slot="sidebar-label">Settings</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>

              <NavUser
                displayName={displayName}
                email={email}
                activeTeam={activeTeam}
                teams={teams}
                unreadNotifications={viewer?.notificationCounts?.unread ?? 0}
                canCreateTeam={viewer?.teamCreation?.allowed ?? true}
                admin={isSuperAdmin}
              />
            </SidebarFooter>
          </>
        )}
      </Sidebar>
      <SidebarSecondarySlot open={Boolean(secondaryNode)}>
        {secondaryNode}
      </SidebarSecondarySlot>

      <ConsolePanels header={<ConsoleTopbar />}>{children}</ConsolePanels>
    </>
  )
}
