export {
  ACCOUNT_AUTH_HREF,
  ACCOUNT_HREF,
  ACCOUNT_NOTIFICATIONS_HREF,
  ADMIN_BILLING_HREF,
  ADMIN_TEAMS_HREF,
  DEBUG_COMPONENTS_HREF,
  DEBUG_SHELL_HREF,
  GRAPHQL_EXPLORER_HREF,
  PlatformAppProvider,
  TEAM_CREATE_HREF,
  teamAuditHref,
  teamBillingHref,
  teamHref,
  teamInvoiceHref,
  teamInvoicesHref,
  teamMembersHref,
  teamSettingsHref,
  usePlatformApp,
  type PlatformAppConfig,
  type PlatformProductMeta,
} from "./context/PlatformAppContext.tsx"
export {
  DeployyyRootProviders,
  SCROLLBARS_SCRIPT,
} from "./providers/DeployyyRootProviders.tsx"
export { AppSwitcher } from "./shell/AppSwitcher.tsx"
export {
  AppShell,
  type PrimaryNavItem,
  type PrimaryNavSubItem,
} from "./shell/AppShell.tsx"
export {
  AccountPage,
  ConsolePage,
  ConsolePageLoading,
  TeamPage,
} from "./shell/ConsolePage.tsx"
export {
  ConsolePanels,
  useHeaderSlots,
  useHeaderTargets,
} from "./shell/ConsolePanels.tsx"
export { ConsoleTopbar, PageHeader } from "./shell/ConsoleTopbar.tsx"
export { DetailLayout } from "./shell/DetailLayout.tsx"
export {
  LocationPart,
  LocationPath,
  PendingLabel,
} from "./shell/LocationPath.tsx"
export {
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerSections,
  Fact,
  Facts,
  Section,
  type DrawerSize,
} from "./shell/Drawer.tsx"
export { NavigationGuard } from "./shell/NavigationGuard.tsx"
export { NavUser, type NavUserTeam } from "./shell/NavUser.tsx"
export { NotificationBell, NotificationBellPopover } from "./shell/NotificationBell.tsx"
export { ProductSwitcher, type SwitcherProduct } from "./shell/ProductSwitcher.tsx"
export { SaveBar } from "./shell/SaveBar.tsx"
export {
  ScopeBarView,
  ScopeChip,
  ScopeChipRow,
  type ScopeCreate,
  type ScopeLevel,
  type ScopeOption,
} from "./shell/ScopeChip.tsx"
export {
  SettingsSecondaryNav,
  type SecondaryNavGroup,
  type SecondaryNavItem,
} from "./shell/SettingsSecondaryNav.tsx"
export {
  useSidebarViewActions,
  type SidebarViewActionTarget,
} from "./shell/useSidebarViewActions.tsx"
export { useTableViews, type SavedTableView } from "./hooks/useTableViews.ts"
export {
  useResolvedTableView,
  useSidebarTableViews,
} from "./hooks/useSidebarTableViews.ts"
export { useSearchParamsSet } from "./hooks/useSearchParamsSet.ts"
export { TeamSettingsPage } from "./pages/settings/index.ts"
export { TeamMembersPage } from "./pages/team/index.ts"
export { TeamAuditPage } from "./pages/audit/index.ts"
export {
  TeamBillingPage,
  TeamInvoiceDetailPage,
  TeamInvoicesPage,
} from "./pages/billing/index.ts"
export {
  AccountAuthenticationPage,
  AccountGeneralPage,
  AccountNotificationsPage,
} from "./pages/account/index.ts"
export { TeamCreatePage } from "./pages/teams/index.ts"
export { AdminBillingPage, AdminTeamsPage } from "./pages/admin/index.ts"
export {
  ComponentsShowcasePage,
  ShellShowcasePage,
} from "./pages/showcase/index.ts"
