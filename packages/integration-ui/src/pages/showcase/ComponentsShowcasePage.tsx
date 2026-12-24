"use client"

import Link from "next/link"
import {
  ArrowLeftIcon,
  BellIcon,
  BoxesIcon,
  CreditCardIcon,
  DownloadIcon,
  FileClockIcon,
  HashIcon,
  ImageIcon,
  InfoIcon,
  KeyRoundIcon,
  LayersIcon,
  LayoutGridIcon,
  LoaderCircleIcon,
  MousePointerClickIcon,
  PanelLeftIcon,
  PlusIcon,
  ReceiptIcon,
  SettingsIcon,
  SparklesIcon,
  TableIcon,
  TextCursorInputIcon,
  Trash2Icon,
  UsersIcon,
} from "lucide-react"
import {
  createContext,
  use,
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from "react"

import { ActionList, ActionListRow } from "@deployyy/ui/ActionList"
import {
  Alert,
  AlertContent,
  AlertDescription,
  AlertTitle,
} from "@deployyy/ui/Alert"
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@deployyy/ui/Avatar"
import { Badge } from "@deployyy/ui/Badge"
import { BrandMark } from "@deployyy/ui/BrandMark"
import { Button } from "@deployyy/ui/Button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@deployyy/ui/Card"
import { Checkbox } from "@deployyy/ui/Checkbox"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@deployyy/ui/Collapsible"
import { CopyButton } from "@deployyy/ui/CopyButton"
import { DataTable, type DataTableColumn } from "@deployyy/ui/DataTable"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@deployyy/ui/Dialog"
import { Dotm3x3_16 } from "@deployyy/ui/Dotm3x3_16"
import { DotmHex1 } from "@deployyy/ui/DotmHex1"
import { DotmHex2 } from "@deployyy/ui/DotmHex2"
import { DotmHex3 } from "@deployyy/ui/DotmHex3"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@deployyy/ui/DropdownMenu"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { Field, FieldDescription, FieldLabel } from "@deployyy/ui/Field"
import { Input } from "@deployyy/ui/Input"
import { Loader, LoaderPanel } from "@deployyy/ui/Loader"
import {
  MESSAGE_ACTION_CLASS,
  MessageStack,
  type MessageStackItem,
} from "@deployyy/ui/MessageStack"
import { Metric, MetricsBar } from "@deployyy/ui/MetricsBar"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@deployyy/ui/Popover"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@deployyy/ui/Resizable"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@deployyy/ui/Select"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@deployyy/ui/Sheet"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSecondarySlot,
  SidebarTrigger,
  useSidebar,
} from "@deployyy/ui/Sidebar"
import { Skeleton } from "@deployyy/ui/Skeleton"
import { Spinner } from "@deployyy/ui/Spinner"
import { StatusDot } from "@deployyy/ui/StatusDot"
import { StatusPill } from "@deployyy/ui/StatusPill"
import { StepMarker } from "@deployyy/ui/StepMarker"
import { SuperAdminBadge } from "@deployyy/ui/SuperAdminBadge"
import { Switch } from "@deployyy/ui/Switch"
import { Tabs, TabsContent, TabsList, TabsTab } from "@deployyy/ui/Tabs"
import { Textarea } from "@deployyy/ui/Textarea"
import { Toggle } from "@deployyy/ui/Toggle"
import { Tooltip, TooltipContent, TooltipTrigger } from "@deployyy/ui/Tooltip"
import { PanelCollapseIcon, PanelExpandIcon } from "@deployyy/ui/panelIcons"
import { toast } from "@deployyy/ui/lib/toast"

import { DateFormat, DateTimeFormat } from "../../intl/DateTimeFormat.tsx"
import { DisplayNames, ListFormat } from "../../intl/ListFormat.tsx"
import {
  CurrencyFormat,
  CurrencySymbol,
  NumberFormat,
  PercentFormat,
  UnitFormat,
} from "../../intl/NumberFormat.tsx"
import { ConsolePage } from "../../shell/ConsolePage.tsx"
import { ConsolePanels } from "../../shell/ConsolePanels.tsx"
import { ConsoleTopbar } from "../../shell/ConsoleTopbar.tsx"
import {
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerSections,
  Fact,
  Facts,
  Section,
  type DrawerSize,
} from "../../shell/Drawer.tsx"
import { NavUserMenu } from "../../shell/NavUser.tsx"
import { NotificationBellPopover } from "../../shell/NotificationBell.tsx"
import {
  SettingsSecondaryNav,
  type SecondaryNavGroup,
} from "../../shell/SettingsSecondaryNav.tsx"

const GROUPS = {
  feedback: "Feedback",
  actions: "Actions",
  fields: "Fields",
  loading: "Loading",
  overlays: "Overlays",
  cards: "Cards",
  tables: "Tables",
  layout: "Page and layout",
  images: "Images and icons",
  formats: "Formats",
} as const

type GroupId = keyof typeof GROUPS

const GROUP_IDS: readonly GroupId[] = [
  "feedback",
  "actions",
  "fields",
  "loading",
  "overlays",
  "cards",
  "tables",
  "layout",
  "images",
  "formats",
]

const GROUP_ICONS: Record<GroupId, ComponentType<{ className?: string }>> = {
  feedback: BellIcon,
  actions: MousePointerClickIcon,
  fields: TextCursorInputIcon,
  loading: LoaderCircleIcon,
  overlays: LayersIcon,
  cards: LayoutGridIcon,
  tables: TableIcon,
  layout: PanelLeftIcon,
  images: ImageIcon,
  formats: HashIcon,
}

const BADGES = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "info",
  "success",
  "warning",
  "waiting",
  "destructive",
  "link",
] as const

const BUTTON_VARIANTS = [
  "default",
  "secondary",
  "outline",
  "ghost",
  "link",
] as const

const BUTTON_SIZES = ["xs", "sm", "default", "lg"] as const

const DEMO_MESSAGES: readonly MessageStackItem[] = [
  {
    id: "stack-info",
    severity: "info",
    content: "Plan: Free",
    action: (
      <span className="shrink-0 text-(--message-muted)">
        Billing: team owners only
      </span>
    ),
  },
  {
    id: "stack-warning",
    severity: "warning",
    content: "Viewing Reach Digital as a platform admin",
  },
  {
    id: "stack-critical",
    severity: "critical",
    content: "Team suspended for an unpaid invoice",
    action: (
      <a href="#feedback" className={MESSAGE_ACTION_CLASS}>
        Open invoices
      </a>
    ),
  },
]

const DEMO_TEAMS = [
  { id: "t-personal", slug: "personal", label: "Personal", initials: "PE", personal: true },
  { id: "t-reach", slug: "reachdigital", label: "Reach Digital", initials: "RD", personal: false },
  { id: "t-templates", slug: "templates", label: "Deployyy Templates", initials: "DT", personal: false },
] as const

const DEMO_SECONDARY_GROUPS: SecondaryNavGroup[] = [
  {
    heading: "Reach Digital",
    subheading: "Team",
    items: [
      { label: "General", href: "#settings-general", icon: <SettingsIcon /> },
      { label: "Members", href: "#settings-members", icon: <UsersIcon /> },
      { label: "Audit", href: "#settings-audit", icon: <FileClockIcon /> },
      { label: "Billing", href: "#settings-billing", icon: <CreditCardIcon /> },
      { label: "Invoices", href: "#settings-invoices", icon: <ReceiptIcon /> },
    ],
  },
  {
    heading: "Account",
    subheading: "Account",
    items: [
      { label: "General", href: "#account-general", icon: <SettingsIcon /> },
      { label: "Authentication", href: "#account-auth", icon: <KeyRoundIcon /> },
      { label: "Notifications", href: "#account-notifications", icon: <BellIcon /> },
    ],
  },
]

const SAMPLE_APPS = [
  { name: "web", status: "Live", variant: "info" as const, builds: 128, updated: "2026-12-23T14:20:00Z" },
  { name: "worker", status: "Stopped", variant: "secondary" as const, builds: 32, updated: "2026-12-22T16:40:00Z" },
  { name: "api", status: "Release failed", variant: "destructive" as const, builds: 7, updated: "2026-12-21T08:05:00Z" },
]

const APP_COLUMNS: DataTableColumn<(typeof SAMPLE_APPS)[number]>[] = [
  {
    id: "icon",
    header: "",
    enableSorting: false,
    meta: { className: "w-0 pr-0" },
    cell: () => <BoxesIcon className="size-4 text-icon-secondary" />,
  },
  {
    accessorKey: "name",
    header: "App",
    meta: { primary: true, filter: "text", filterLabel: "Filter apps" },
  },
  {
    accessorKey: "status",
    header: "Status",
    meta: {
      filter: "select",
      param: "status",
      filterOptions: SAMPLE_APPS.map((a) => ({ value: a.status, label: a.status })),
    },
    cell: ({ row }) => (
      <Badge variant={row.original.variant}>{row.original.status}</Badge>
    ),
  },
  {
    accessorKey: "builds",
    header: "Builds",
    meta: { numeric: true },
  },
  {
    accessorKey: "updated",
    header: "Updated",
    cell: ({ row }) => (
      <span className="text-xs text-muted-foreground">
        <DateFormat date={row.original.updated} />
      </span>
    ),
  },
]

const METRICS = [
  { label: "Orders", value: "128", values: [4, 9, 6, 12, 8, 14, 11] },
  { label: "Avg response", definition: "Mean request duration", value: "145ms", values: [140, 162, 151, 138, 149, 145, 150] },
  { label: "Error rate", value: "0.4%", values: [0, 0, 0.01, 0, 0, 0.004, 0] },
  { label: "Fulfilled", value: "117", values: [3, 8, 6, 11, 8, 13, 10] },
]

const ActiveGroupContext = createContext<GroupId>("feedback")

function PreviewGroup({ id, children }: { id: GroupId; children: ReactNode }) {
  const active = use(ActiveGroupContext)
  if (active !== id) return null
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="flex flex-col gap-6"
    >
      <h2 id={`${id}-heading`} className="sr-only">
        {GROUPS[id]}
      </h2>
      {children}
    </section>
  )
}

function Part({
  name,
  use: usage,
  children,
}: {
  name: string
  use?: string
  children: ReactNode
}) {
  return (
    <SettingsCard title={name} description={usage}>
      {children}
    </SettingsCard>
  )
}

function TeamAvatarBadge({ initials }: { initials: string }) {
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-white/10 text-[11px] font-semibold text-sidebar-accent-foreground">
      {initials}
    </span>
  )
}

function ComponentsSidebarNav({
  active,
  onSelect,
}: {
  active: GroupId
  onSelect: (id: GroupId) => void
}) {
  const { setReady, setOpenMobile } = useSidebar()
  useEffect(() => {
    setReady()
  }, [setReady])

  return (
    <SidebarGroup className="py-1">
      <SidebarMenu className="gap-0.5">
        {GROUP_IDS.map((id) => {
          const Icon = GROUP_ICONS[id]
          return (
            <SidebarMenuItem key={id}>
              <SidebarMenuButton
                isActive={active === id}
                tooltip={GROUPS[id]}
                onClick={() => {
                  onSelect(id)
                  setOpenMobile(false)
                  if (typeof window !== "undefined") {
                    window.history.replaceState(null, "", `#${id}`)
                  }
                }}
              >
                <Icon className="size-4 shrink-0" />
                <span data-slot="sidebar-label">{GROUPS[id]}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}

function SelectionDemoTable() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    new Set([SAMPLE_APPS[0]!.name])
  )
  return (
    <DataTable
      columns={APP_COLUMNS}
      data={SAMPLE_APPS}
      getRowId={(row) => row.name}
      emptyLabel="No apps"
      ariaLabel="Apps with selection"
      columnMenu={false}
      selection={{
        selected,
        onChange: setSelected,
        label: (row) => row.name,
        actions: (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => toast.info(`Selected ${selected.size} app(s)`)}
          >
            Stop
          </Button>
        ),
      }}
    />
  )
}

/**
 * Full Console-exact Components showcase with category sidebar navigation,
 * live interactive shell controls (MessageStack, SaveBar, Split/Stacking Drawers,
 * SettingsSecondaryNav, NavUserMenu, NotificationBellPopover) and every
 * `@deployyy/ui` primitive.
 */
export function ComponentsShowcasePage({
  backHref = "/",
  extraSections,
}: {
  backHref?: string
  extraSections?: ReactNode
}) {
  const [activeGroup, setActiveGroup] = useState<GroupId>("feedback")
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [activeTeamSlug, setActiveTeamSlug] = useState<string>("reachdigital")
  const [messageCount, setMessageCount] = useState<0 | 1 | 2 | 3>(0)
  const [dismissedIds, setDismissedIds] = useState<string[]>([])
  const [saveBarOpen, setSaveBarOpen] = useState(false)
  const [drawerSize, setDrawerSize] = useState<DrawerSize | null>(null)
  const [nestedDrawerOpen, setNestedDrawerOpen] = useState(false)
  const [switchOn, setSwitchOn] = useState(true)
  const [checked, setChecked] = useState(true)
  const [region, setRegion] = useState("eu-west")

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "") as GroupId
    if (hash in GROUPS) setActiveGroup(hash)
  }, [])

  const activeTeam =
    DEMO_TEAMS.find((t) => t.slug === activeTeamSlug) ?? DEMO_TEAMS[0]

  const activeMessages = DEMO_MESSAGES.slice(0, messageCount)
    .filter((item) => !dismissedIds.includes(item.id))
    .map((item) =>
      item.severity === "critical"
        ? item
        : {
            ...item,
            onDismiss: () => setDismissedIds((prev) => [...prev, item.id]),
          }
    )

  const pageWidth =
    activeGroup === "tables" || activeGroup === "layout" ? "large" : "base"

  const saveBar = saveBarOpen ? (
    <div
      role="region"
      aria-label="Unsaved changes"
      className="dark flex items-center gap-2 rounded-container bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-lg ring-1 ring-white/10"
    >
      <span className="pr-2 font-medium whitespace-nowrap">
        Unsaved changes
      </span>
      <Button size="sm" variant="secondary" onClick={() => setSaveBarOpen(false)}>
        Discard
      </Button>
      <Button
        size="sm"
        onClick={() => {
          setSaveBarOpen(false)
          toast.success("Saved changes")
        }}
      >
        Save
      </Button>
    </div>
  ) : null

  return (
    <SidebarProvider className="h-dvh overflow-hidden bg-sidebar [--console-topbar-height:3.5rem]">
      <Sidebar collapsible="icon">
        <div
          data-testid="topbar-brand-cell"
          className="flex h-12 shrink-0 items-center justify-between gap-2 overflow-hidden px-3"
        >
          <div className="group/brand relative flex min-w-0 items-center gap-1.5">
            <div className="relative flex size-9 shrink-0 items-center justify-center">
              <Link
                prefetch={false}
                href={backHref}
                aria-label="Back to app"
                className="flex size-9 items-center justify-center rounded-popover transition-[opacity,scale,filter] duration-250 ease-emphasized motion-reduce:transition-none sidebar-folded:group-hover/brand:scale-75 sidebar-folded:group-hover/brand:opacity-0 sidebar-folded:group-hover/brand:blur-[2px]"
              >
                <BrandMark className="h-6 w-auto" />
              </Link>
              <SidebarTrigger
                direction="expand"
                tooltip="Expand navigation"
                shortcut={["⌘", "B"]}
                className="pointer-events-none absolute inset-0 m-auto hidden scale-75 opacity-0 blur-[2px] md:inline-flex sidebar-folded:pointer-events-auto sidebar-folded:group-hover/brand:scale-100 sidebar-folded:group-hover/brand:opacity-100 sidebar-folded:group-hover/brand:blur-none"
              />
            </div>
            <Link
              prefetch={false}
              href={backHref}
              className="flex min-w-0 items-center gap-1.5 rounded-popover px-1.5 py-1 text-sm font-semibold tracking-tight text-sidebar-accent-foreground transition-opacity hover:bg-sidebar-hover sidebar-folded:pointer-events-none sidebar-folded:invisible sidebar-folded:opacity-0"
            >
              <ArrowLeftIcon className="size-3.5 shrink-0 text-sidebar-muted-foreground" />
              <span className="truncate">Components</span>
            </Link>
          </div>
          <SidebarTrigger
            direction="collapse"
            tooltip="Collapse navigation"
            shortcut={["⌘", "B"]}
            className="hidden shrink-0 md:inline-flex sidebar-folded:pointer-events-none sidebar-folded:invisible sidebar-folded:scale-75 sidebar-folded:opacity-0 sidebar-folded:blur-[2px]"
          />
        </div>

        <SidebarContent className="relative px-3 pt-1">
          <ComponentsSidebarNav active={activeGroup} onSelect={setActiveGroup} />
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu className="gap-0.5">
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={settingsOpen}
                tooltip="Settings preview"
                onClick={() => setSettingsOpen((open) => !open)}
              >
                <SettingsIcon />
                <span data-slot="sidebar-label">Settings</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <NavUserMenu
            teams={DEMO_TEAMS.map((t) => ({
              id: t.id,
              slug: t.slug,
              label: t.label,
              personal: t.personal,
              icon: <TeamAvatarBadge initials={t.initials} />,
            }))}
            activeTeamSlug={activeTeam.slug}
            activeLabel={activeTeam.label}
            onPickTeam={(slug) => {
              setActiveTeamSlug(slug)
              toast.info(`Switched preview team to ${slug}`)
            }}
            createTeam={{ onClick: () => toast.info("Create new team (preview)") }}
            allTeams={{ onClick: () => toast.info("All platform teams (preview)") }}
            account={{ onClick: () => toast.info("Account settings (preview)") }}
            signOut={{ onClick: () => toast.info("Sign out (preview)") }}
            trigger={
              <>
                <TeamAvatarBadge initials={activeTeam.initials} />
                <span
                  data-testid="sidebar-user-name"
                  className="min-w-0 flex-1 truncate font-[450] sidebar-folded:hidden"
                >
                  {activeTeam.label}
                </span>
              </>
            }
            trailing={
              <NotificationBellPopover
                unread={2}
                open={notificationsOpen}
                onOpenChange={setNotificationsOpen}
              >
                <EmptyState
                  className="py-8"
                  graphic={<BellIcon aria-hidden />}
                  heading="Notification inbox preview"
                  subheading="Live notifications stream via Relay GraphQL SSE in the signed-in shell."
                />
              </NotificationBellPopover>
            }
          />
        </SidebarFooter>
      </Sidebar>

      <SidebarSecondarySlot open={settingsOpen}>
        {settingsOpen ? (
          <SettingsSecondaryNav
            title="Settings"
            backHref={`#${activeGroup}`}
            pathname="#settings-general"
            groups={DEMO_SECONDARY_GROUPS}
            onNavigate={() => setSettingsOpen(false)}
          />
        ) : null}
      </SidebarSecondarySlot>

      <ConsolePanels
        bar={activeMessages.length ? <MessageStack messages={activeMessages} /> : undefined}
        header={<ConsoleTopbar />}
      >
        <ActiveGroupContext value={activeGroup}>
          <ConsolePage
            width={pageWidth}
            title={
              <span className="flex items-center gap-2" data-testid="cmp-page-title">
                <span>{GROUPS[activeGroup]}</span>
                <Badge variant="info">Live</Badge>
              </span>
            }
            saveBar={saveBar}
          >
            <PreviewGroup id="feedback">
              <Part name="Alerts" use="Inline banners for info, warning, success, and critical messages.">
                <div className="grid gap-3">
                  <Alert>
                    <InfoIcon />
                    <AlertContent>
                      <AlertTitle>Shared Polaris design system</AlertTitle>
                      <AlertDescription>
                        All Deployyy SaaS apps render the exact same `@deployyy/ui` tokens and primitives.
                      </AlertDescription>
                    </AlertContent>
                  </Alert>
                  <Alert variant="warning">
                    <AlertContent>
                      <AlertTitle>Approaching plan quota</AlertTitle>
                      <AlertDescription>
                        You are using 4 of 5 items on the Free plan.
                      </AlertDescription>
                    </AlertContent>
                  </Alert>
                  <Alert variant="destructive">
                    <AlertContent>
                      <AlertTitle>Deployment failed</AlertTitle>
                      <AlertDescription>
                        Check build logs for exit code 1 before retrying.
                      </AlertDescription>
                    </AlertContent>
                  </Alert>
                </div>
              </Part>

              <Part name="Badges, StatusDot & StatusPill" use="All semantic tones and status indicators.">
                <div className="grid gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {BADGES.map((variant) => (
                      <Badge key={variant} variant={variant}>
                        {variant}
                      </Badge>
                    ))}
                    <SuperAdminBadge />
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-sm">
                    <span className="flex items-center gap-1.5">
                      <StatusDot tone="success" /> Ready
                    </span>
                    <span className="flex items-center gap-1.5">
                      <StatusDot tone="warning" /> Degraded
                    </span>
                    <span className="flex items-center gap-1.5">
                      <StatusDot tone="critical" /> Failed
                    </span>
                    <span className="flex items-center gap-1.5">
                      <StatusPill tone="info" aria-label="Building">
                        <LoaderCircleIcon />
                      </StatusPill>
                      Building
                    </span>
                    <span className="flex items-center gap-1.5">
                      <StatusPill tone="success" aria-label="Live">
                        <SparklesIcon />
                      </StatusPill>
                      Live
                    </span>
                    <span className="flex items-center gap-1.5">
                      <StatusPill tone="neutral" aria-label="Stopped">
                        <BoxesIcon />
                      </StatusPill>
                      Stopped
                    </span>
                  </div>
                </div>
              </Part>

              <Part name="Global MessageStack & Toasts" use="Banner bar above the rounded page panel and Sonner toasts.">
                <div className="flex flex-wrap items-center gap-2">
                  {([0, 1, 2, 3] as const).map((count) => (
                    <Button
                      key={count}
                      size="sm"
                      variant={messageCount === count ? "default" : "outline"}
                      onClick={() => {
                        setDismissedIds([])
                        setMessageCount(count)
                      }}
                    >
                      {count === 0 ? "No banners" : `${count} banner${count > 1 ? "s" : ""}`}
                    </Button>
                  ))}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => toast.success("Changes saved")}
                  >
                    Success toast
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => toast.error("Something went wrong")}
                  >
                    Error toast
                  </Button>
                </div>
              </Part>
            </PreviewGroup>

            <PreviewGroup id="actions">
              <Part name="Buttons" use="Variants, tones, sizes, disabled and loading states.">
                <div className="grid gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {BUTTON_VARIANTS.map((variant) => (
                      <Button key={variant} variant={variant}>
                        {variant}
                      </Button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {BUTTON_VARIANTS.map((variant) => (
                      <Button key={variant} variant={variant} tone="critical">
                        critical {variant}
                      </Button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {BUTTON_SIZES.map((size) => (
                      <Button key={size} size={size} variant="outline">
                        size {size}
                      </Button>
                    ))}
                    <Button disabled>Disabled</Button>
                    <Button loading>Saving</Button>
                    <Button>
                      <PlusIcon data-icon="inline-start" />
                      With icon
                    </Button>
                  </div>
                </div>
              </Part>

              <Part name="CopyButton & Toggle" use="Inline copy-to-clipboard and toggle button.">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2 rounded-element border border-border px-3 py-1.5 font-mono text-xs">
                    <span>https://demo.deployyy.com/api/graphql</span>
                    <CopyButton text="https://demo.deployyy.com/api/graphql" label="endpoint" />
                  </div>
                  <Toggle aria-label="Toggle pin" variant="outline">
                    Pinned
                  </Toggle>
                </div>
              </Part>

              <ActionList title="ActionList">
                <ActionListRow
                  icon={<DownloadIcon />}
                  description="Full-row interactive settings actions"
                  onClick={() => toast.success("Export triggered")}
                >
                  Export configuration
                </ActionListRow>
                <ActionListRow
                  icon={<Trash2Icon />}
                  tone="critical"
                  description="Critical tone for destructive settings actions"
                  onClick={() => toast.error("Destructive preview clicked")}
                >
                  Delete workspace
                </ActionListRow>
              </ActionList>
            </PreviewGroup>

            <PreviewGroup id="fields">
              <Part name="Inputs, Select, Textarea, Switch & Checkbox" use="Polaris form controls with accessible field labelling.">
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="cmp-name">Workspace name</FieldLabel>
                    <Input id="cmp-name" defaultValue="Deployyy Demo" />
                    <FieldDescription>Shown in breadcrumbs and team switchers.</FieldDescription>
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="cmp-region">Region</FieldLabel>
                    <Select value={region} onValueChange={(v) => v && setRegion(v)}>
                      <SelectTrigger id="cmp-region">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="eu-west">EU West (Amsterdam)</SelectItem>
                        <SelectItem value="eu-central">EU Central (Frankfurt)</SelectItem>
                        <SelectItem value="us-east">US East (Virginia)</SelectItem>
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field className="sm:col-span-2">
                    <FieldLabel htmlFor="cmp-notes">Description</FieldLabel>
                    <Textarea id="cmp-notes" rows={3} placeholder="Release notes or configuration context…" />
                  </Field>
                  <div className="flex items-center justify-between rounded-element border border-border px-3 py-2.5 text-sm">
                    <label htmlFor="cmp-failover" className="cursor-pointer">
                      Automatic failover
                    </label>
                    <Switch id="cmp-failover" checked={switchOn} onCheckedChange={setSwitchOn} />
                  </div>
                  <div className="flex items-center gap-2.5 rounded-element border border-border px-3 py-2.5 text-sm">
                    <Checkbox
                      id="cmp-digest"
                      checked={checked}
                      onCheckedChange={(v) => setChecked(Boolean(v))}
                    />
                    <label htmlFor="cmp-digest" className="cursor-pointer">
                      Send weekly digest email
                    </label>
                  </div>
                </div>
              </Part>
            </PreviewGroup>

            <PreviewGroup id="loading">
              <Part name="Dot-matrix Loaders" use="CSS-keyframe hex loaders and 3×3 inline loaders.">
                <div className="flex flex-wrap items-center gap-8">
                  <DotmHex1 size={56} dotSize={8} className="text-primary" />
                  <DotmHex2 size={56} dotSize={8} className="text-primary" />
                  <DotmHex3 size={56} dotSize={8} className="text-primary" />
                  <Dotm3x3_16 size={18} dotSize={4} className="text-muted-foreground" />
                  <Loader size="inline" />
                </div>
              </Part>
              <Part name="LoaderPanel, Spinner & Skeleton" use="Suspense fallbacks and skeleton placeholders.">
                <div className="grid gap-4">
                  <div className="flex items-center gap-4">
                    <Spinner />
                    <Skeleton className="h-5 w-48" />
                    <Skeleton className="h-5 w-24" />
                  </div>
                  <div className="rounded-element border border-border">
                    <LoaderPanel label="Loading preview" />
                  </div>
                </div>
              </Part>
            </PreviewGroup>

            <PreviewGroup id="overlays">
              <Part name="Dialog, Sheet, Popover, DropdownMenu & Tooltip" use="Base UI overlays styled with Polaris elevation and borders.">
                <div className="flex flex-wrap items-center gap-2">
                  <Dialog>
                    <DialogTrigger render={<Button variant="outline" size="sm" />}>
                      Open Dialog
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Confirm deployment</DialogTitle>
                        <DialogDescription>
                          Promotes build bc67fa1 to production.
                        </DialogDescription>
                      </DialogHeader>
                      <DialogFooter>
                        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
                        <DialogClose render={<Button />}>Promote</DialogClose>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <Sheet>
                    <SheetTrigger render={<Button variant="outline" size="sm" />}>
                      Open Sheet
                    </SheetTrigger>
                    <SheetContent>
                      <SheetHeader>
                        <SheetTitle>Inspector sheet</SheetTitle>
                        <SheetDescription>Slide-over panel for secondary inspection.</SheetDescription>
                      </SheetHeader>
                    </SheetContent>
                  </Sheet>

                  <Popover>
                    <PopoverTrigger render={<Button variant="outline" size="sm" />}>
                      Open Popover
                    </PopoverTrigger>
                    <PopoverContent>
                      <PopoverHeader>
                        <PopoverTitle>Environment details</PopoverTitle>
                        <PopoverDescription>Amsterdam · EU-West</PopoverDescription>
                      </PopoverHeader>
                    </PopoverContent>
                  </Popover>

                  <DropdownMenu>
                    <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
                      Dropdown Menu
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      <DropdownMenuItem onClick={() => toast.info("Restarted")}>Restart</DropdownMenuItem>
                      <DropdownMenuItem onClick={() => toast.info("Logs opened")}>View logs</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Tooltip>
                    <TooltipTrigger render={<Button variant="ghost" size="sm" />}>
                      Hover for Tooltip
                    </TooltipTrigger>
                    <TooltipContent>Press ⌘B to toggle the sidebar</TooltipContent>
                  </Tooltip>
                </div>
              </Part>

              <Part name="Split & Stacking Console Drawers" use="Small drawers split beside the page on wide viewports; medium/large overlay with nested depth.">
                <div className="flex flex-wrap gap-2">
                  {(["small", "medium", "large"] as const).map((size) => (
                    <Button
                      key={size}
                      size="sm"
                      variant={drawerSize === size ? "default" : "outline"}
                      onClick={() => setDrawerSize(size)}
                    >
                      Open {size} drawer
                    </Button>
                  ))}
                </div>
              </Part>
            </PreviewGroup>

            <PreviewGroup id="cards">
              <Part name="Card & Tabs" use="Structured content cards, tabs, collapsible sections, and empty states.">
                <div className="grid gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle>Production cluster</CardTitle>
                      <CardDescription>Running 3 healthy replicas across eu-west.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Tabs defaultValue="metrics">
                        <TabsList>
                          <TabsTab value="metrics">Metrics</TabsTab>
                          <TabsTab value="empty">Empty state</TabsTab>
                        </TabsList>
                        <TabsContent value="metrics" className="pt-3">
                          <MetricsBar label="Cluster metrics">
                            {METRICS.map((m) => (
                              <Metric key={m.label} {...m} />
                            ))}
                          </MetricsBar>
                        </TabsContent>
                        <TabsContent value="empty" className="pt-3">
                          <EmptyState
                            graphic={<SparklesIcon aria-hidden />}
                            heading="No incidents recorded"
                            subheading="All services passed health checks in the last 30 days."
                          />
                        </TabsContent>
                      </Tabs>
                    </CardContent>
                    <CardFooter>
                      <Collapsible>
                        <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
                          Toggle advanced details
                        </CollapsibleTrigger>
                        <CollapsibleContent className="pt-2 text-xs text-muted-foreground">
                          Managed by Deployyy Operator · Kubernetes 1.32
                        </CollapsibleContent>
                      </Collapsible>
                    </CardFooter>
                  </Card>
                </div>
              </Part>
            </PreviewGroup>

            <PreviewGroup id="tables">
              <Part name="DataTable with search, filters & selection" use="Gold-standard Polaris table with multi-select bulk actions.">
                <SelectionDemoTable />
              </Part>
            </PreviewGroup>

            <PreviewGroup id="layout">
              <Part name="Shell controls (SaveBar, Secondary Sidebar, Resizable Panels)" use="Toggle live shell elements and inspect the standalone /debug/shell frame.">
                <div className="grid gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant={saveBarOpen ? "default" : "outline"}
                      onClick={() => setSaveBarOpen((o) => !o)}
                    >
                      {saveBarOpen ? "Hide SaveBar" : "Show SaveBar"}
                    </Button>
                    <Button
                      size="sm"
                      variant={settingsOpen ? "default" : "outline"}
                      onClick={() => setSettingsOpen((o) => !o)}
                    >
                      {settingsOpen ? "Close secondary nav" : "Open secondary nav"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      render={<Link prefetch={false} href="/debug/shell" />}
                    >
                      Open standalone /debug/shell
                    </Button>
                  </div>
                  <div className="h-44 overflow-hidden rounded-element border border-border">
                    <ResizablePanelGroup orientation="horizontal">
                      <ResizablePanel defaultSize={40} className="flex items-center justify-center bg-muted/30 p-4 text-sm text-muted-foreground">
                        Left pane
                      </ResizablePanel>
                      <ResizableHandle withHandle />
                      <ResizablePanel defaultSize={60} className="flex items-center justify-center p-4 text-sm text-muted-foreground">
                        Right pane
                      </ResizablePanel>
                    </ResizablePanelGroup>
                  </div>
                </div>
              </Part>
            </PreviewGroup>

            <PreviewGroup id="images">
              <Part name="BrandMark, Avatar, AvatarGroup & Panel icons" use="Inline SVG brand identity and user avatar groups.">
                <div className="flex flex-wrap items-center gap-6">
                  <BrandMark className="h-7" />
                  <Avatar>
                    <AvatarFallback>PH</AvatarFallback>
                  </Avatar>
                  <AvatarGroup>
                    <Avatar><AvatarFallback>AB</AvatarFallback></Avatar>
                    <Avatar><AvatarFallback>CD</AvatarFallback></Avatar>
                    <AvatarGroupCount>+3</AvatarGroupCount>
                  </AvatarGroup>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <PanelCollapseIcon className="size-4" />
                    <PanelExpandIcon className="size-4" />
                  </div>
                </div>
              </Part>
            </PreviewGroup>

            <PreviewGroup id="formats">
              <Part name="Internationalization & StepMarker" use="Consistent number, currency, date, list, region, and step formatting.">
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2.5 text-sm">
                  <dt className="font-mono text-muted-foreground">NumberFormat</dt>
                  <dd><NumberFormat value={1234567.891} /></dd>
                  <dt className="font-mono text-muted-foreground">CurrencyFormat</dt>
                  <dd><CurrencyFormat value={1234.5} currency="EUR" /></dd>
                  <dt className="font-mono text-muted-foreground">PercentFormat</dt>
                  <dd><PercentFormat value={0.256} /></dd>
                  <dt className="font-mono text-muted-foreground">UnitFormat</dt>
                  <dd><UnitFormat value={12} unit="gigabyte" /></dd>
                  <dt className="font-mono text-muted-foreground">CurrencySymbol</dt>
                  <dd><CurrencySymbol currency="EUR" variant="full" /></dd>
                  <dt className="font-mono text-muted-foreground">DateTimeFormat</dt>
                  <dd><DateTimeFormat date="2026-12-24T09:30:00Z" /></dd>
                  <dt className="font-mono text-muted-foreground">DateFormat</dt>
                  <dd><DateFormat date="2026-12-24T09:30:00Z" /></dd>
                  <dt className="font-mono text-muted-foreground">ListFormat</dt>
                  <dd>
                    <ListFormat type="conjunction">
                      <b>web</b>
                      <b>api</b>
                      <b>worker</b>
                    </ListFormat>
                  </dd>
                  <dt className="font-mono text-muted-foreground">DisplayNames</dt>
                  <dd><DisplayNames type="region" code="NL" /></dd>
                  <dt className="font-mono text-muted-foreground">StepMarker</dt>
                  <dd className="flex items-center gap-3">
                    <StepMarker state="done" />
                    <StepMarker state="current" />
                    <StepMarker state="failed" />
                    <StepMarker state="stopped" />
                    <StepMarker state="ahead" />
                  </dd>
                </dl>
              </Part>
            </PreviewGroup>

            {extraSections}

            <Drawer
              open={drawerSize !== null}
              onOpenChange={(open) => {
                if (!open) {
                  setNestedDrawerOpen(false)
                  setDrawerSize(null)
                }
              }}
              label="Component preview drawer"
              size={drawerSize ?? "small"}
            >
              <DrawerHeader>
                <span className="truncate">Preview drawer ({drawerSize})</span>
                {drawerSize ? <Badge variant="secondary">{drawerSize}</Badge> : null}
              </DrawerHeader>
              <DrawerBody>
                <DrawerSections>
                  <Section
                    title="Geometry"
                    description="Small splits beside the page when viewport fits; medium/large overlay."
                  >
                    <Facts>
                      <Fact term="Size">{drawerSize}</Fact>
                      <Fact term="Stacking">Nested drawer dims parent & narrows by 10cqw</Fact>
                    </Facts>
                  </Section>
                  <Section title="Nested depth">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setNestedDrawerOpen(true)}
                    >
                      Open nested drawer
                    </Button>
                  </Section>
                </DrawerSections>
              </DrawerBody>
              <Drawer
                open={nestedDrawerOpen}
                onOpenChange={setNestedDrawerOpen}
                label="Nested preview drawer"
                size="small"
              >
                <DrawerHeader>Nested drawer</DrawerHeader>
                <DrawerBody>
                  <p className="text-sm text-muted-foreground">
                    Stacked beside/over the parent drawer with Console-exact transitions.
                  </p>
                </DrawerBody>
              </Drawer>
            </Drawer>
          </ConsolePage>
        </ActiveGroupContext>
      </ConsolePanels>
    </SidebarProvider>
  )
}
