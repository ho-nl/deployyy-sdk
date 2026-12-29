"use client"

import Link from "@deployyy/ui/Link"
import { usePathname, useT } from "@deployyy/ui/I18n"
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
  SidebarFlyout,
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
import { cn } from "@deployyy/ui/lib/utils"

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
import { AppSwitcher } from "./AppSwitcher.tsx"
import { ConsolePanels } from "./ConsolePanels.tsx"
import { ConsoleTopbar } from "./ConsoleTopbar.tsx"
import { NavigationGuard } from "./NavigationGuard.tsx"
import { NavUser, type NavUserTeam } from "./NavUser.tsx"
import { ProductSwitcher, type SwitcherProduct } from "./ProductSwitcher.tsx"
import {
  SettingsSecondaryNav,
  type SecondaryNavGroup,
} from "./SettingsSecondaryNav.tsx"

const FLYOUT_LINK =
  "flex h-[30px] items-center gap-2 rounded-popover px-2.5 text-sm font-[450] text-sidebar-foreground transition-colors duration-150 hover:bg-sidebar-hover hover:text-sidebar-accent-foreground data-active:bg-sidebar-accent data-active:font-medium data-active:text-sidebar-accent-foreground data-active:shadow-nav-selected"

export interface PrimaryNavSubItem {
  id?: string
  label: string
  href: string
  active?: boolean
  /** Optional trailing action button (e.g. `...` view menu from `useSidebarViewActions`). */
  action?: React.ReactNode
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
  bar,
  extraDeveloperItems,
  extraAdminItems,
  children,
}: {
  teamSlug?: string
  navItems: readonly PrimaryNavItem[]
  /** Optional scope chip bar rendered in the left side of the dark top bar above the page panel. */
  bar?: React.ReactNode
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
          bar={bar}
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
  bar,
  extraDeveloperItems,
  extraAdminItems,
  children,
}: {
  teamSlug?: string
  navItems: readonly PrimaryNavItem[]
  bar?: React.ReactNode
  extraDeveloperItems?: SecondaryNavGroup["items"]
  extraAdminItems?: SecondaryNavGroup["items"]
  children: React.ReactNode
}) {
  const t = useT()
  const pathname = usePathname()
  const { product, homeHref } = usePlatformApp()
  const { isMobile, folded, setOpenMobile, setReady } = useSidebar()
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
    t("Account")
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
        subheading: t("Team"),
        items: [
          {
            label: t("General"),
            href: teamSettingsHref(resolvedTeamSlug),
            icon: <SettingsIcon />,
          },
          {
            label: t("Members"),
            href: teamMembersHref(resolvedTeamSlug),
            icon: <UsersIcon />,
          },
          {
            label: t("Audit"),
            href: teamAuditHref(resolvedTeamSlug),
            icon: <FileClockIcon />,
          },
          {
            label: t("Billing"),
            href: teamBillingHref(resolvedTeamSlug),
            icon: <CreditCardIcon />,
          },
          {
            label: t("Invoices"),
            href: teamInvoicesHref(resolvedTeamSlug),
            icon: <ReceiptIcon />,
          },
        ],
      })
    }
    groups.push({
      heading: displayName,
      subheading: t("Account"),
      items: [
        {
          label: t("General"),
          href: ACCOUNT_HREF,
          icon: <SettingsIcon />,
        },
        {
          label: t("Authentication"),
          href: ACCOUNT_AUTH_HREF,
          icon: <KeyRoundIcon />,
        },
        {
          label: t("Notifications"),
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
        heading: t("API & Reference"),
        items: [
          {
            label: t("GraphQL Explorer"),
            href: GRAPHQL_EXPLORER_HREF,
            icon: <TerminalIcon />,
          },
          ...(extraDeveloperItems ?? []),
        ],
      },
      {
        heading: t("Design System"),
        items: [
          {
            label: t("Components"),
            href: DEBUG_COMPONENTS_HREF,
            icon: <ComponentIcon />,
          },
          {
            label: t("Shell & Animations"),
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
        heading: t("Platform Admin"),
        subheading: t("Super admin"),
        items: [
          {
            label: t("Teams"),
            href: ADMIN_TEAMS_HREF,
            icon: <Building2Icon />,
          },
          {
            label: t("Billing"),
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
        title={t("Settings")}
        backHref={backHref}
        pathname={pathname}
        groups={settingsGroups}
      />
    ) : secondaryKind === "developers" ? (
      <SettingsSecondaryNav
        title={t("Developers")}
        backHref={backHref}
        pathname={pathname}
        groups={developersGroups}
      />
    ) : secondaryKind === "admin" && isSuperAdmin ? (
      <SettingsSecondaryNav
        title={t("Admin")}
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
              icon={product.icon}
              href={backHref}
            />
            <SidebarContent
              data-testid="sidebar-nav"
              data-sidebar-reveal={reveal}
              className="relative px-3 pt-1"
            >
              <SidebarGroup className="p-0">
                <SidebarGroupContent>
                  <SidebarMenu className="gap-0.5">
                    {navItems.map((item, itemIndex) => {
                      const hasChildren = Boolean(item.children?.length)
                      const childActive =
                        item.children?.some((sub) => sub.active) ?? false
                      const active =
                        !secondaryNode &&
                        (item.active ??
                          (pathname === item.href ||
                            pathname.startsWith(`${item.href}/`)))
                      const subOpen = !secondaryNode && (active || childActive)

                      const button = (
                        <SidebarMenuButton
                          size="sm"
                          isActive={active || (folded && childActive)}
                          aria-current={active ? "page" : undefined}
                          aria-expanded={hasChildren ? subOpen : undefined}
                          tooltip={
                            isMobile || (hasChildren && folded)
                              ? undefined
                              : item.label
                          }
                          render={
                            <Link
                              prefetch={false}
                              href={item.href}
                              onClick={() => setOpenMobile(false)}
                            />
                          }
                        >
                          {item.icon}
                          <span className="min-w-0 flex-1 truncate transition-opacity duration-150 ease-emphasized motion-reduce:transition-none sidebar-folded:opacity-0">
                            {item.label}
                          </span>
                        </SidebarMenuButton>
                      )

                      return (
                        <SidebarMenuItem key={item.href} index={itemIndex}>
                          {hasChildren && folded && !isMobile ? (
                            <SidebarFlyout nativeButton={false} trigger={button}>
                              {(close) => (
                                <>
                                  <Link
                                    prefetch={false}
                                    href={item.href}
                                    data-active={active || undefined}
                                    aria-current={active ? "page" : undefined}
                                    className={FLYOUT_LINK}
                                    onClick={() => {
                                      setOpenMobile(false)
                                      close()
                                    }}
                                  >
                                    <span className="truncate">{item.label}</span>
                                  </Link>
                                  {item.children?.map((sub) => (
                                    <Link
                                      key={sub.id ?? sub.href}
                                      prefetch={false}
                                      href={sub.href}
                                      data-active={sub.active || undefined}
                                      aria-current={
                                        sub.active ? "page" : undefined
                                      }
                                      className={cn(
                                        FLYOUT_LINK,
                                        "text-sidebar-muted-foreground"
                                      )}
                                      onClick={() => {
                                        setOpenMobile(false)
                                        close()
                                      }}
                                    >
                                      <span className="truncate">
                                        {sub.label}
                                      </span>
                                    </Link>
                                  ))}
                                </>
                              )}
                            </SidebarFlyout>
                          ) : (
                            button
                          )}
                          {hasChildren ? (
                            <SidebarMenuSub open={subOpen}>
                              {item.children?.map((sub, childIndex) => (
                                <SidebarMenuSubItem
                                  key={sub.id ?? sub.href}
                                  index={childIndex}
                                >
                                  <SidebarMenuSubButton
                                    isActive={sub.active}
                                    aria-current={
                                      sub.active ? "page" : undefined
                                    }
                                    className={sub.action ? "pr-8" : undefined}
                                    render={
                                      <Link
                                        prefetch={false}
                                        href={sub.href}
                                        onClick={() => setOpenMobile(false)}
                                      />
                                    }
                                  >
                                    <span className="truncate">
                                      {sub.label}
                                    </span>
                                  </SidebarMenuSubButton>
                                  {sub.action}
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
                    tooltip={t("Developers")}
                    render={
                      <Link
                        prefetch={false}
                        href={GRAPHQL_EXPLORER_HREF}
                        onClick={() => setOpenMobile(false)}
                      />
                    }
                  >
                    <Code2Icon />
                    <span data-slot="sidebar-label">{t("Developers")}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                {isSuperAdmin ? (
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      isActive={secondaryKind === "admin"}
                      tooltip={t("Admin")}
                      render={
                        <Link
                          prefetch={false}
                          href={ADMIN_TEAMS_HREF}
                          onClick={() => setOpenMobile(false)}
                        />
                      }
                    >
                      <ShieldIcon />
                      <span data-slot="sidebar-label">{t("Admin")}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ) : null}
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={secondaryKind === "settings"}
                    tooltip={t("Settings")}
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
                    <span data-slot="sidebar-label">{t("Settings")}</span>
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

      <ConsolePanels
        bar={bar}
        barEnd={
          <AppSwitcher
            currentSlug={product.slug}
            currentName={product.name}
            currentIcon={product.icon}
            products={products}
            activeTeamSlug={resolvedTeamSlug || undefined}
          />
        }
        header={<ConsoleTopbar />}
      >
        {children}
      </ConsolePanels>
    </>
  )
}
