"use client"

import Link from "@deployyy/ui/Link"
import { useRouter } from "@deployyy/ui/I18n"
import { useSearchParams } from "next/navigation"
import {
  ArrowLeftIcon,
  BellIcon,
  BoxesIcon,
  CreditCardIcon,
  FileClockIcon,
  FolderIcon,
  KeyRoundIcon,
  LayersIcon,
  ReceiptIcon,
  SettingsIcon,
  StoreIcon,
  UsersIcon,
} from "lucide-react"
import { Suspense, useEffect } from "react"

import { Badge } from "@deployyy/ui/Badge"
import { BrandMark } from "@deployyy/ui/BrandMark"
import { Button } from "@deployyy/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "@deployyy/ui/Card"
import { DataTable, type DataTableColumn } from "@deployyy/ui/DataTable"
import {
  MESSAGE_ACTION_CLASS,
  MessageStack,
} from "@deployyy/ui/MessageStack"
import { OptionSelect } from "@deployyy/ui/Select"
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
import { toast } from "@deployyy/ui/lib/toast"

import { ConsolePage } from "../../shell/ConsolePage.tsx"
import { ConsolePanels } from "../../shell/ConsolePanels.tsx"
import { ConsoleTopbar, type HeaderPlace } from "../../shell/ConsoleTopbar.tsx"
import {
  Drawer,
  DrawerBody,
  DrawerHeader,
  type DrawerSize,
} from "../../shell/Drawer.tsx"
import { ScopeChip, ScopeChipRow } from "../../shell/ScopeChip.tsx"
import {
  SettingsSecondaryNav,
  type SecondaryNavGroup,
} from "../../shell/SettingsSecondaryNav.tsx"

const HERE = "/debug/shell"
const UP = "/debug/components"

const VARIANTS: Record<string, { place: HeaderPlace; title: string }> = {
  list: {
    place: {
      row: {
        href: UP,
        icon: <BoxesIcon className="size-4" />,
        label: "Environments",
      },
    },
    title: "Environments",
  },
  settings: { place: {}, title: "Settings" },
  detail: {
    place: {
      back: UP,
      row: {
        href: UP,
        icon: <LayersIcon className="size-4" />,
        label: "Workspace",
      },
    },
    title: "Production",
  },
}

const LEVELS = ["drawer1", "drawer2", "drawer3"]
const SIZES: DrawerSize[] = ["small", "medium", "large"]

const DEMO_SECONDARY_GROUPS: SecondaryNavGroup[] = [
  {
    heading: "Reach Digital",
    subheading: "Team",
    items: [
      { label: "General", href: `${HERE}?variant=settings`, icon: <SettingsIcon /> },
      { label: "Members", href: `${HERE}?variant=settings#members`, icon: <UsersIcon /> },
      { label: "Audit", href: `${HERE}?variant=settings#audit`, icon: <FileClockIcon /> },
      { label: "Billing", href: `${HERE}?variant=settings#billing`, icon: <CreditCardIcon /> },
      { label: "Invoices", href: `${HERE}?variant=settings#invoices`, icon: <ReceiptIcon /> },
    ],
  },
  {
    heading: "Account",
    subheading: "Account",
    items: [
      { label: "General", href: `${HERE}?variant=settings#account`, icon: <SettingsIcon /> },
      { label: "Authentication", href: `${HERE}?variant=settings#auth`, icon: <KeyRoundIcon /> },
      { label: "Notifications", href: `${HERE}?variant=settings#notifications`, icon: <BellIcon /> },
    ],
  },
]

const ENVIRONMENTS = Array.from({ length: 40 }, (_, index) => ({
  name: `feature-${index + 1}`,
  app: ["web", "worker", "api"][index % 3] ?? "web",
  status: index % 7 ? "Live" : "Degraded",
  commit: (0x9ebc0148 + index * 7919).toString(16),
  domain: `feature-${index + 1}.example.deployyy.app`,
  region: index % 2 ? "Amsterdam" : "Frankfurt",
  size: `${(index % 4) + 1} GB`,
  builds: 128 - index,
}))

const ENVIRONMENT_COLUMNS: DataTableColumn<(typeof ENVIRONMENTS)[number]>[] = [
  {
    accessorKey: "name",
    header: "Environment",
    meta: { primary: true, filter: "text", filterLabel: "Search environments" },
  },
  { accessorKey: "app", header: "App" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={row.original.status === "Live" ? "info" : "destructive"}>
        {row.original.status}
      </Badge>
    ),
  },
  { accessorKey: "commit", header: "Commit" },
  { accessorKey: "domain", header: "Domain", meta: { maxWidth: "none" } },
  { accessorKey: "region", header: "Region" },
  { accessorKey: "size", header: "Size", meta: { numeric: true } },
  { accessorKey: "builds", header: "Builds", meta: { numeric: true } },
]

function LevelDrawer({ level }: { level: number }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const name = LEVELS[level] ?? ""
  const value = searchParams.get(name) ?? ""
  const size = SIZES.find((one) => one === value)
  const next = LEVELS[level + 1]
  const updateParam = (key: string, val: string | null) => {
    const params = new URLSearchParams(searchParams.toString())
    if (val) params.set(key, val)
    else params.delete(key)
    const qs = params.toString()
    router.replace(qs ? `${HERE}?${qs}` : HERE, { scroll: false })
  }
  return (
    <Drawer
      open={!!size}
      label={`Drawer ${level + 1}`}
      size={size}
      onOpenChange={(open) => open || updateParam(name, null)}
    >
      <DrawerHeader>
        <h2 className="truncate">Drawer {level + 1}</h2>
        <Badge variant="secondary">{size}</Badge>
      </DrawerHeader>
      <DrawerBody>
        {next ? (
          <div className="flex flex-wrap gap-2">
            {SIZES.map((one) => (
              <Button
                key={one}
                variant="secondary"
                data-testid={`shell-open-${next}-${one}`}
                onClick={() => updateParam(next, one)}
              >
                Open {one} drawer
              </Button>
            ))}
          </div>
        ) : null}
        {Array.from({ length: 12 }, (_, index) => (
          <p key={index} className="text-muted-foreground">
            web, worker and api build from main and release to production after
            each push
          </p>
        ))}
        {next ? <LevelDrawer level={level + 1} /> : null}
      </DrawerBody>
    </Drawer>
  )
}

function useVariant() {
  const params = useSearchParams()
  const headerOnly = params.has("header")
  const name = params.get("variant") ?? (headerOnly ? "detail" : "settings")
  return {
    name,
    headerOnly,
    ...(VARIANTS[name] ?? { place: {}, title: "Settings" }),
  }
}

function StaticNav({ active }: { active: string }) {
  const { setReady } = useSidebar()
  useEffect(() => {
    setReady()
  }, [setReady])

  return (
    <SidebarGroup className="py-1">
      <SidebarMenu className="gap-0.5">
        <SidebarMenuItem>
          <SidebarMenuButton
            isActive={active === "list"}
            tooltip="Environments"
            render={<Link prefetch={false} href={`${HERE}?variant=list`} />}
          >
            <BoxesIcon className="size-4 shrink-0" />
            <span data-slot="sidebar-label">Environments</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton
            isActive={active === "detail"}
            tooltip="Workspace"
            render={<Link prefetch={false} href={`${HERE}?variant=detail`} />}
          >
            <FolderIcon className="size-4 shrink-0" />
            <span data-slot="sidebar-label">Workspace</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
        <SidebarMenuItem>
          <SidebarMenuButton
            tooltip="Components"
            render={<Link prefetch={false} href={UP} />}
          >
            <LayersIcon className="size-4 shrink-0" />
            <span data-slot="sidebar-label">Components</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  )
}

function StaticBar() {
  return (
    <>
      <ScopeChipRow className="flex items-center gap-2">
        <ScopeChip
          noun="Team"
          value="reach-digital"
          chosen={
            <>
              <StoreIcon className="size-4" />
              <span className="truncate">Reach Digital</span>
            </>
          }
          options={[]}
          onPick={() => {}}
        />
        <ScopeChip noun="Project" options={[]} onPick={() => {}} />
      </ScopeChipRow>
      <MessageStack
        messages={[
          {
            id: "admin",
            severity: "warning",
            content: "Viewing Reach Digital as a platform admin",
          },
          {
            id: "plan",
            severity: "info",
            content: "Plan: Free",
            action: (
              <span className="shrink-0 text-(--message-muted)">
                Billing: team owners only
              </span>
            ),
          },
          {
            id: "suspended",
            severity: "critical",
            content: "Payment failed",
            action: (
              <a href="#billing" className={MESSAGE_ACTION_CLASS}>
                Pay invoice
              </a>
            ),
          },
        ]}
      />
    </>
  )
}

function ShellShowcaseContent({ backHref }: { backHref: string }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const variant = useVariant()
  const openFirstDrawer = () => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("drawer1", "small")
    router.replace(`${HERE}?${params.toString()}`, { scroll: false })
  }

  return (
    <SidebarProvider className="h-dvh overflow-hidden bg-sidebar [--console-topbar-height:3.5rem]">
      {!variant.headerOnly ? (
        <>
          <Sidebar collapsible="icon">
            <div className="flex h-12 shrink-0 items-center justify-between gap-2 overflow-hidden px-3">
              <div className="group/brand relative flex min-w-0 items-center gap-1.5">
                <div className="relative flex size-9 shrink-0 items-center justify-center">
                  <Link
                    prefetch={false}
                    href={backHref}
                    aria-label="Back to Components"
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
                  <span className="truncate">Shell</span>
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
              <StaticNav active={variant.name} />
            </SidebarContent>
            <SidebarFooter>
              <SidebarMenu className="gap-0.5">
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={variant.name === "settings"}
                    tooltip="Settings"
                    render={
                      <Link prefetch={false} href={`${HERE}?variant=settings`} />
                    }
                  >
                    <SettingsIcon className="size-4 shrink-0" />
                    <span data-slot="sidebar-label">Settings</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
          </Sidebar>
          <SidebarSecondarySlot open={variant.name === "settings"}>
            {variant.name === "settings" ? (
              <SettingsSecondaryNav
                title="Settings"
                backHref={`${HERE}?variant=list`}
                pathname={`${HERE}?variant=settings`}
                groups={DEMO_SECONDARY_GROUPS}
              />
            ) : null}
          </SidebarSecondarySlot>
        </>
      ) : null}

      <ConsolePanels
        bar={variant.headerOnly ? undefined : <StaticBar />}
        header={<ConsoleTopbar place={variant.place} />}
      >
        <ConsolePage
          width="base"
          title={
            <span className="flex items-center gap-2">
              <span>{variant.title}</span>
              <Badge variant="info" data-testid="shell-title-badge">
                Live
              </Badge>
            </span>
          }
          filters={
            <OptionSelect
              variant="header"
              aria-label="Location"
              defaultValue="all"
            >
              <option value="all">All locations</option>
              <option value="ams">Amsterdam</option>
              <option value="fra">Frankfurt</option>
            </OptionSelect>
          }
          actions={
            <>
              {["Duplicate", "Archive", "Export", "Share", "Print"].map(
                (label) => (
                  <Button
                    key={label}
                    variant="outline"
                    onClick={() => toast.success(`${label} requested`)}
                  >
                    {label}
                  </Button>
                )
              )}
              <Button
                variant="outline"
                data-testid="shell-open-drawer"
                onClick={openFirstDrawer}
              >
                Open drawer
              </Button>
            </>
          }
        >
          <LevelDrawer level={0} />
          <div className="grid gap-4">
            {!variant.headerOnly ? (
              <nav className="flex gap-3 text-sm" data-testid="shell-variants">
                {Object.keys(VARIANTS).map((key) => (
                  <Link
                    key={key}
                    prefetch={false}
                    href={`${HERE}?variant=${key}`}
                    aria-current={key === variant.name ? "page" : undefined}
                    className="underline aria-[current=page]:font-semibold aria-[current=page]:no-underline"
                  >
                    {key}
                  </Link>
                ))}
              </nav>
            ) : null}
            {variant.name === "list" ? (
              <DataTable
                columns={ENVIRONMENT_COLUMNS}
                data={ENVIRONMENTS}
                getRowId={(row) => row.name}
                emptyLabel="No environments"
                ariaLabel="Environments"
                sort={{ id: "name", desc: false }}
              />
            ) : (
              Array.from({ length: variant.headerOnly ? 2 : 8 }, (_, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle>Section {index + 1}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p>
                      web, worker and api build from main and release to
                      production after each push
                    </p>
                    <p className="text-muted-foreground">
                      12 deployments this week
                    </p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </ConsolePage>
      </ConsolePanels>
    </SidebarProvider>
  )
}

export function ShellShowcasePage({
  backHref = UP,
}: {
  backHref?: string
}) {
  return (
    <Suspense>
      <ShellShowcaseContent backHref={backHref} />
    </Suspense>
  )
}
