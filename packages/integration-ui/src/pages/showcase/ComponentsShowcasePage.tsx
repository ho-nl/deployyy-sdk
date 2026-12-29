"use client"

import Link from "@deployyy/ui/Link"
import {
  ActivityIcon,
  ArrowLeftIcon,
  ArrowRightLeftIcon,
  AtSignIcon,
  BanIcon,
  BellIcon,
  BoxesIcon,
  CalendarIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CircleAlertIcon,
  CircleCheckIcon,
  ClockIcon,
  CloudUploadIcon,
  CreditCardIcon,
  DatabaseBackupIcon,
  DatabaseIcon,
  DownloadIcon,
  EllipsisIcon,
  FileClockIcon,
  FileIcon,
  FolderIcon,
  FoldersIcon,
  HammerIcon,
  HandIcon,
  HashIcon,
  ImageIcon,
  InfoIcon,
  KeyRoundIcon,
  LayersIcon,
  LayoutGridIcon,
  LoaderCircleIcon,
  MinusIcon,
  MoonIcon,
  MousePointerClickIcon,
  PanelLeftIcon,
  PanelRightIcon,
  PaperclipIcon,
  PauseIcon,
  PlusIcon,
  ReceiptIcon,
  RotateCcwIcon,
  SettingsIcon,
  SmileIcon,
  SquareIcon,
  StoreIcon,
  TableIcon,
  TextCursorInputIcon,
  Trash2Icon,
  TriangleAlertIcon,
  UnplugIcon,
  UsersIcon,
  XIcon,
} from "lucide-react"
import {
  Fragment,
  createContext,
  use,
  useEffect,
  useState,
  type ComponentProps,
  type ComponentType,
  type ReactNode,
} from "react"
import { useForm } from "react-hook-form"

import { ActionList, ActionListRow } from "@deployyy/ui/ActionList"
import {
  Alert,
  AlertAction,
  AlertContent,
  AlertDescription,
  AlertDismiss,
  AlertTitle,
} from "@deployyy/ui/Alert"
import {
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from "@deployyy/ui/Avatar"
import { Badge } from "@deployyy/ui/Badge"
import { BrandMark } from "@deployyy/ui/BrandMark"
import { Button } from "@deployyy/ui/Button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardIcon,
  CardNote,
  CardRow,
  CardTitle,
} from "@deployyy/ui/Card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@deployyy/ui/Collapsible"
import { CopyButton } from "@deployyy/ui/CopyButton"
import {
  DataTable,
  TablePagination,
  TableRowsLoading,
  UrlFilterContext,
  type DataTableColumn,
  type TeamViews,
} from "@deployyy/ui/DataTable"
import { DatePicker } from "@deployyy/ui/DatePicker"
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
  Drawer as BottomDrawer,
  DrawerContent as BottomDrawerContent,
  DrawerDescription as BottomDrawerDescription,
  DrawerHeader as BottomDrawerHeader,
  DrawerTitle as BottomDrawerTitle,
  DrawerTrigger as BottomDrawerTrigger,
} from "@deployyy/ui/Drawer"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@deployyy/ui/DropdownMenu"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { ExternalLink } from "@deployyy/ui/ExternalLink"
import { Field, FieldLabel } from "@deployyy/ui/Field"
import { Label } from "@deployyy/ui/Label"
import { Loader } from "@deployyy/ui/Loader"
import {
  FloatingMessagePill,
  MESSAGE_ACTION_CLASS,
  MessageStack,
  type MessageStackItem,
} from "@deployyy/ui/MessageStack"
import { Metric, MetricsBar, Sparkline } from "@deployyy/ui/MetricsBar"
import { PanelCollapseIcon, PanelExpandIcon } from "@deployyy/ui/panelIcons"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@deployyy/ui/Popover"
import { PopoverOrSheet } from "@deployyy/ui/PopoverOrSheet"
import { RangePicker, type RangeValue } from "@deployyy/ui/RangePicker"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@deployyy/ui/Resizable"
import { ScrollArea } from "@deployyy/ui/ScrollArea"
import { SectionError } from "@deployyy/ui/SectionBoundary"
import { FILTER_PILL, OptionSelect } from "@deployyy/ui/Select"
import { Separator } from "@deployyy/ui/Separator"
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
import { StatusDot } from "@deployyy/ui/StatusDot"
import { StatusPill } from "@deployyy/ui/StatusPill"
import { StepMarker } from "@deployyy/ui/StepMarker"
import { SuperAdminBadge } from "@deployyy/ui/SuperAdminBadge"
import { Switch } from "@deployyy/ui/Switch"
import { Tabs, TabsList, TabsTab } from "@deployyy/ui/Tabs"
import { Textarea } from "@deployyy/ui/Textarea"
import { Toggle } from "@deployyy/ui/Toggle"
import { Tooltip, TooltipContent, TooltipTrigger } from "@deployyy/ui/Tooltip"
import {
  FormErrorSnackbar,
  FormSuccessSnackbar,
  SubmitButton,
} from "@deployyy/ui/form/formStatus"
import { TextareaField, TextField } from "@deployyy/ui/form/textFields"
import { RANGE_DAY, RANGE_PRESETS } from "@deployyy/ui/lib/range"
import { replaceParams, type TableView } from "@deployyy/ui/lib/tableViews"
import { toast } from "@deployyy/ui/lib/toast"
import { cn } from "@deployyy/ui/lib/utils"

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
  Drawer as ConsoleDrawer,
  DrawerBody as ConsoleDrawerBody,
  DrawerHeader as ConsoleDrawerHeader,
  type DrawerSize,
} from "../../shell/Drawer.tsx"
import { LocationPart, LocationPath } from "../../shell/LocationPath.tsx"
import { NavUserMenu } from "../../shell/NavUser.tsx"
import { NotificationBellPopover } from "../../shell/NotificationBell.tsx"
import { SaveBar } from "../../shell/SaveBar.tsx"
import { ScopeChip, ScopeChipRow } from "../../shell/ScopeChip.tsx"
import {
  SettingsSecondaryNav,
  type SecondaryNavGroup,
} from "../../shell/SettingsSecondaryNav.tsx"

import { FieldSectionsPreview } from "./FieldSectionsPreview.tsx"
import { InputVariantsPreview } from "./InputVariantsPreview.tsx"
import { Part } from "./Part.tsx"
import { PatternsPreview } from "./PatternsPreview.tsx"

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
  patterns: "Patterns",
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
  "patterns",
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
  patterns: BoxesIcon,
}

const PREVIEW_PHOTO = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#7c9cbf"/><circle cx="32" cy="25" r="12" fill="#e8d5c4"/><path d="M10 64c2-14 12-22 22-22s20 8 22 22z" fill="#3d5a80"/></svg>'
)}`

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

const VARIANTS = ["default", "secondary", "outline", "ghost", "link"] as const
const TONES = [undefined, "critical"] as const
const STATES = [
  {},
  { disabled: true },
  { disabled: true, title: "Owner role required" },
  { loading: true },
] as const
const SIZES = ["xs", "sm", "default", "lg"] as const
const ICON_SIZES = ["icon-xs", "icon-sm", "icon", "icon-lg"] as const

const LEVELS = ["Production", "Staging", "Preview", "Workspace"] as const
const degraded = (level: (typeof LEVELS)[number]) =>
  level === "Production"
    ? ("critical" as const)
    : level === "Staging"
      ? ("warning" as const)
      : ("caution" as const)

const ENVIRONMENT_STATES = [
  { state: "Ready", icon: ActivityIcon, tone: () => "success" as const },
  { state: "Degraded", icon: TriangleAlertIcon, tone: degraded },
  {
    state: "Setup failed",
    icon: UnplugIcon,
    tone: (level: (typeof LEVELS)[number]) =>
      level === "Production" ? ("warning" as const) : degraded(level),
  },
  { state: "Building", icon: HammerIcon, tone: () => "info" as const },
  { state: "Sleeping", icon: MoonIcon, tone: () => "off" as const },
  { state: "Stopped", icon: SquareIcon, tone: () => "neutral" as const },
] as const

const METRICS = [
  { label: "Orders", value: "128", values: [4, 9, 6, 12, 8, 14, 11] },
  {
    label: "Average response time",
    definition: "The response time of one request on average",
    value: "145ms",
    values: [140, 162, 151, 138, 149, 145, 150],
  },
  {
    label: "Error rate",
    definition: "The share of the requests with a status of 500 or higher",
    value: "0.4%",
    values: [0, 0, 0.01, 0, 0, 0.004, 0],
  },
  { label: "Returns", value: "3", values: [0, 1, 0, 0, 1, 0, 1] },
  {
    label: "Fulfilled orders",
    value: "117",
    values: [3, 8, 6, 11, 8, 13, 10],
  },
] as const

const INVOICE = [
  ["Subtotal", "26 items", "€ 371.20"],
  ["Discount", "Free shipping", "-€ 25.00"],
  ["Shipping", "Delivery on Friday", "€ 25.00"],
  ["Taxes", "VAT 21%", "€ 77.95"],
] as const

const PRODUCTS = [
  {
    name: "web",
    status: "Live",
    variant: "info" as const,
    builds: 128,
    updated: "2026-11-10T09:12:00Z",
  },
  {
    name: "worker",
    status: "Stopped",
    variant: "secondary" as const,
    builds: 32,
    updated: "2026-11-02T16:40:00Z",
  },
  {
    name: "api",
    status: "Release failed",
    variant: "destructive" as const,
    builds: 7,
    updated: "2026-10-21T08:05:00Z",
  },
] as const

const PRODUCT_COLUMNS: DataTableColumn<(typeof PRODUCTS)[number]>[] = [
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
    meta: { primary: true },
    cell: ({ row }) => (
      <a
        href={`#${row.original.name}`}
        className="after:absolute after:inset-0 after:content-['']"
      >
        {row.original.name}
      </a>
    ),
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => (
      <Badge variant={row.original.variant}>{row.original.status}</Badge>
    ),
  },
  {
    accessorKey: "builds",
    header: "Builds",
    meta: { numeric: true },
  },
]

const LIST_COLUMNS: DataTableColumn<(typeof PRODUCTS)[number]>[] = [
  PRODUCT_COLUMNS[0]!,
  {
    ...PRODUCT_COLUMNS[1]!,
    id: "name",
    meta: {
      primary: true,
      filter: "text",
      param: "search",
      filterLabel: "Search and filter apps",
    },
  },
  {
    ...PRODUCT_COLUMNS[2]!,
    id: "status",
    enableSorting: false,
    meta: {
      filter: "select",
      param: "status",
      negatable: true,
      filterOptions: PRODUCTS.map(({ status }) => ({
        value: status,
        label: status,
      })),
    },
  },
  {
    id: "variant",
    header: "Badge",
    accessorKey: "variant",
    enableSorting: false,
    meta: { filter: "select" },
  },
  {
    id: "updated",
    header: "Updated",
    accessorKey: "updated",
    cell: ({ row }) => row.original.updated.slice(0, 10),
    meta: { filter: "dateRange", param: { from: "from", to: "to" } },
  },
  { ...PRODUCT_COLUMNS[3]!, id: "builds" },
]

const BUBBLE_STATES = [
  "queued",
  "waiting",
  "running",
  "stopped",
  "succeeded",
  "live",
  "done",
  "failed",
  "refused",
  "cancelled",
  "replaced",
] as const

type BubbleState = (typeof BUBBLE_STATES)[number]

const BUBBLES: Record<
  BubbleState,
  { tone: ComponentProps<typeof StatusPill>["tone"]; icon: ReactNode }
> = {
  queued: {
    tone: "off",
    icon: <span className="size-1 rounded-full bg-icon-secondary" />,
  },
  waiting: { tone: "waiting", icon: <HandIcon /> },
  running: { tone: "info", icon: <LoaderCircleIcon /> },
  stopped: { tone: "warning", icon: <SquareIcon /> },
  succeeded: { tone: "success", icon: <CheckIcon /> },
  done: { tone: "neutral", icon: <CheckIcon /> },
  live: { tone: "success", icon: <ActivityIcon /> },
  failed: { tone: "critical", icon: <XIcon /> },
  refused: { tone: "critical", icon: <BanIcon /> },
  cancelled: { tone: "subdued", icon: <MinusIcon /> },
  replaced: { tone: "subdued", icon: <MinusIcon /> },
}

function ChangeStateBubble({ state }: { state: BubbleState }) {
  const { tone, icon } = BUBBLES[state]
  return (
    <StatusPill
      size="large"
      tone={tone}
      aria-hidden
      className={cn(
        state === "running" &&
          "[&_svg]:animate-spin motion-reduce:[&_svg]:animate-none"
      )}
    >
      {icon}
    </StatusPill>
  )
}

function Snippet({ text, label }: { text: string; label: string }) {
  return (
    <div className="flex items-start gap-2">
      <pre className="min-w-0 flex-1 rounded-element bg-muted/40 p-2 font-mono text-sm break-all whitespace-pre-wrap">
        {text}
      </pre>
      <CopyButton text={text} label={label} />
    </div>
  )
}

function Address({
  children,
  className,
}: {
  children: string
  className?: string
}) {
  return (
    <span className={cn("break-normal", className)}>
      {children.split(/(?<=[./])/).map((part, index) => (
        <Fragment key={index}>
          <span className="whitespace-nowrap">{part}</span>
          <wbr />
        </Fragment>
      ))}
    </span>
  )
}

function initialsOf(name: string): string {
  const [first, ...others] = name.trim().split(/\s+/).filter(Boolean)
  const last = others.at(-1)
  if (!first) return "?"
  if (!last) return first.slice(0, 2).toUpperCase()
  return `${first[0]}${last[0]}`.toUpperCase()
}

function ActorAvatar({
  label = false,
  ...actor
}: (
  | { kind: "PERSON"; name: string; photo?: string | null }
  | { kind: "PLATFORM"; name: string }
  | { kind: "ICON"; name: string; icon: ReactNode }
) & { label?: boolean }) {
  const avatar =
    actor.kind === "PERSON" ? (
      <Avatar size="sm">
        {actor.photo ? <AvatarImage src={actor.photo} alt="" /> : null}
        <AvatarFallback>{initialsOf(actor.name)}</AvatarFallback>
      </Avatar>
    ) : (
      <span className="flex size-6 shrink-0 items-center justify-center">
        {actor.kind === "PLATFORM" ? (
          <BrandMark className="h-full w-auto" />
        ) : (
          actor.icon
        )}
      </span>
    )
  if (!label) return avatar
  return (
    <span className="inline-flex max-w-full min-w-0 items-center gap-2 align-top">
      {avatar}
      <span className="truncate">{actor.name}</span>
    </span>
  )
}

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
  { id: "t-templates", slug: "templates", label: "Templates", initials: "TE", personal: false },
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

const LOG_RANGE_OPTIONS = {
  mode: "time" as const,
  lookback: 7 * RANGE_DAY,
  maxSpan: 7 * RANGE_DAY,
}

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

function TeamAvatarBadge({ initials }: { initials: string }) {
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-white/14 text-[11px] font-semibold text-sidebar-accent-foreground">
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

function RangePickersPreview() {
  const [time, setTime] = useState<RangeValue>({
    period: "1h",
    from: "",
    to: "",
    timezone: "",
  })
  const [date, setDate] = useState<RangeValue>({
    period: "7d",
    from: "",
    to: "",
    timezone: "",
  })
  const [day, setDay] = useState("2026-12-03")
  const [moment, setMoment] = useState("2026-12-03T14:30")
  const variants = [
    {
      label: "Time range",
      picker: (
        <RangePicker
          value={time}
          periods={RANGE_PRESETS}
          custom={LOG_RANGE_OPTIONS}
          onApply={setTime}
        />
      ),
    },
    {
      label: "Date range",
      picker: (
        <RangePicker
          value={date}
          periods={RANGE_PRESETS}
          custom={{ mode: "date", allowFuture: true }}
          onApply={setDate}
        />
      ),
    },
    { label: "Date", picker: <DatePicker value={day} onChange={setDay} /> },
    {
      label: "Date and time",
      picker: <DatePicker value={moment} onChange={setMoment} withTime />,
    },
  ]
  return (
    <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
      {variants.map(({ label, picker }) => (
        <div
          key={label}
          role="group"
          aria-label={label}
          className="grid justify-items-start gap-1"
        >
          <span className="text-xs text-muted-foreground">{label}</span>
          {picker}
        </div>
      ))}
    </div>
  )
}

function SelectionTable() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    new Set([PRODUCTS[0].name])
  )
  return (
    <DataTable
      columns={PRODUCT_COLUMNS}
      data={PRODUCTS}
      getRowId={(row) => row.name}
      emptyLabel="No apps"
      ariaLabel="Apps with a selection"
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

function ListTablePreview() {
  const [params, setParams] = useState(new URLSearchParams("view=live"))
  const [saved, setSaved] = useState<TableView[]>([
    { id: "stopped", name: "Stopped apps", query: "status=Stopped" },
  ])
  const teamViews: TeamViews = {
    views: saved,
    create: async (input) => {
      setSaved((views) => [...views, { id: input.name, ...input }])
      return { id: input.name }
    },
    update: async (id, input) => {
      setSaved((views) =>
        views.map((view) => (view.id === id ? { id, ...input } : view))
      )
      return { id }
    },
    remove: async (id) => {
      setSaved((views) => views.filter((view) => view.id !== id))
      return { id }
    },
  }
  return (
    <UrlFilterContext
      value={{
        params,
        get: (name) => params.get(name) ?? "",
        set: (values) =>
          setParams((current) => {
            const next = new URLSearchParams(current)
            for (const [name, value] of Object.entries(values)) {
              if (value) next.set(name, value)
              else next.delete(name)
            }
            return next
          }),
        setAll: (values) =>
          setParams((current) => replaceParams(current, values)),
        pending: false,
        paging: { page: 2, setPage: () => {} },
      }}
    >
      <DataTable
        id="cmp-table"
        columns={LIST_COLUMNS}
        data={PRODUCTS}
        getRowId={(row) => row.name}
        emptyLabel="No apps"
        testId="cmp-table"
        rowClassName="relative"
        ariaLabel="Apps"
        urlSort={{ id: "name", desc: false }}
        views={[
          { id: "live", name: "Live", query: "status=Live" },
          {
            id: "failed",
            name: "Release failed",
            query: "status=Release+failed",
          },
        ]}
        teamViews={teamViews}
        below={<TablePagination page={2} hasNext />}
      />
    </UrlFilterContext>
  )
}

function PreviewForm() {
  const form = useForm({ defaultValues: { name: "web", notes: "" } })
  const { control } = form
  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={form.handleSubmit((values) => {
        if (!values.name.trim()) {
          form.setError("name", { message: "Required" })
          return
        }
        if (values.name.trim().toLowerCase() === "error") {
          form.setError("root", { message: "Simulated server error" })
          return
        }
        if (values.notes.length > 200) {
          form.setError("notes", { message: "Enter at most 200 characters" })
          return
        }
        toast.success("Saved the preview")
      })}
    >
      <Card>
        <CardHeader>
          <CardTitle>Form submit</CardTitle>
        </CardHeader>
        <CardContent>
          <TextField
            control={control}
            name="name"
            label="Name"
            description='Enter "error" to preview a root error snackbar'
            required
          />
          <TextareaField control={control} name="notes" label="Notes" />
        </CardContent>
        <CardFooter>
          <SubmitButton control={control} variant="outline">
            Save
          </SubmitButton>
        </CardFooter>
      </Card>
      <FormErrorSnackbar control={control} />
      <FormSuccessSnackbar control={control}>
        Saved the preview
      </FormSuccessSnackbar>
    </form>
  )
}

function DefaultFormats() {
  const date = "2026-10-01T12:00:00Z"
  const rows = [
    ["NumberFormat", <NumberFormat key="n" value={1234567.891} />],
    [
      "CurrencyFormat",
      <CurrencyFormat key="c" value={1234.5} currency="EUR" />,
    ],
    ["PercentFormat", <PercentFormat key="p" value={0.256} />],
    ["UnitFormat", <UnitFormat key="u" value={12} unit="gigabyte" />],
    [
      "CurrencySymbol",
      <CurrencySymbol key="s" currency="EUR" variant="full" />,
    ],
    ["DateTimeFormat", <DateTimeFormat key="dt" date={date} />],
    ["DateFormat", <DateFormat key="d" date={date} />],
    [
      "ListFormat",
      <ListFormat key="l" type="conjunction">
        <b>web</b>
        <b>api</b>
        <b>worker</b>
      </ListFormat>,
    ],
    ["DisplayNames", <DisplayNames key="dn" type="region" code="NL" />],
    [
      "StepMarker",
      <span key="m" className="flex gap-3">
        <StepMarker state="done" />
        <StepMarker state="current" />
        <StepMarker state="failed" />
        <StepMarker state="stopped" />
        <StepMarker state="ahead" />
      </span>,
    ],
    [
      "Sparkline",
      <Sparkline key="sp" values={[2, 3, 3, 5, 4, 6]} />,
    ],
  ] as const

  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
      {rows.map(([name, value]) => (
        <div key={name} className="contents" data-testid={`format-${name}`}>
          <dt className="font-mono text-muted-foreground">{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

/**
 * Full 1-to-1 Console Components showcase ported directly from Deployyy Console's
 * `ComponentsPreview.tsx`, `InputVariantsPreview.tsx`, and `FieldSectionsPreview.tsx`.
 */
export function ComponentsShowcasePage({
  backHref = "/",
  formats,
  extraSections,
}: {
  backHref?: string
  formats?: ReactNode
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
  const saveBarForm = useForm({ defaultValues: { name: "workspace" } })

  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace(/^#/, "")
      const matched = GROUP_IDS.find((id) => id === hash)
      if (matched) setActiveGroup(matched)
    }
    syncHash()
    window.addEventListener("hashchange", syncHash)
    return () => window.removeEventListener("hashchange", syncHash)
  }, [])

  const selectGroup = (id: GroupId) => {
    setActiveGroup(id)
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${id}`)
      document
        .querySelector(
          "[data-layout-panel='page'] [data-slot='scroll-area-viewport']"
        )
        ?.scrollTo({ top: 0 })
    }
  }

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
    activeGroup === "tables" ||
    activeGroup === "layout" ||
    activeGroup === "patterns"
      ? "large"
      : "base"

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
          <ComponentsSidebarNav active={activeGroup} onSelect={selectGroup} />
        </SidebarContent>

        <SidebarFooter>
          <SidebarMenu className="gap-0.5">
            <SidebarMenuItem>
              <SidebarMenuButton
                isActive={settingsOpen}
                tooltip="Settings sidebar"
                onClick={() => setSettingsOpen((open) => !open)}
              >
                <SettingsIcon className="size-4 shrink-0" />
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
        bar={
          <>
            <ScopeChipRow className="flex items-center gap-2">
              <ScopeChip
                noun="Team"
                value={activeTeam.slug}
                chosen={
                  <>
                    <StoreIcon className="size-4" />
                    <span className="truncate">{activeTeam.label}</span>
                  </>
                }
                options={DEMO_TEAMS.map((t) => ({
                  value: t.slug,
                  label: t.label,
                }))}
                onPick={(slug) => setActiveTeamSlug(slug)}
              />
              <ScopeChip
                noun="Project"
                options={[{ value: "core", label: "Core Platform" }]}
                onPick={(v) => toast.info(`Selected project ${v}`)}
              />
            </ScopeChipRow>
            {activeMessages.length ? (
              <MessageStack messages={activeMessages} />
            ) : null}
          </>
        }
        header={<ConsoleTopbar />}
      >
        <ActiveGroupContext value={activeGroup}>
          <ConsolePage
            width={pageWidth}
            filters={
              <OptionSelect
                variant="header"
                aria-label="Scope"
                defaultValue="all"
              >
                <option value="all">All scopes</option>
                <option value="production">Production</option>
                <option value="staging">Staging</option>
              </OptionSelect>
            }
            title={
              <span
                className="flex items-center gap-2"
                data-testid="cmp-page-title"
              >
                <span>{GROUPS[activeGroup]}</span>
                <Badge variant="info">Live</Badge>
              </span>
            }
            saveBar={
              saveBarOpen ? (
                <SaveBar
                  guard={false}
                  form={{
                    control: saveBarForm.control,
                    discard: () => setSaveBarOpen(false),
                  }}
                >
                  <Button
                    type="button"
                    onClick={() => {
                      setSaveBarOpen(false)
                      toast.success("Saved changes")
                    }}
                  >
                    Save
                  </Button>
                </SaveBar>
              ) : null
            }
            actions={
              <>
                <Button
                  variant={saveBarOpen ? "secondary" : "outline"}
                  onClick={() => setSaveBarOpen((o) => !o)}
                >
                  {saveBarOpen ? "Hide save bar" : "Save bar"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setDrawerSize("small")}
                >
                  <PanelRightIcon data-icon="inline-start" />
                  Drawer
                </Button>
                <Button
                  variant="outline"
                  data-testid="cmp-btn-outline"
                  onClick={() => toast.info("Duplicated preview")}
                >
                  Duplicate
                </Button>
                <Button
                  onClick={() => toast.success("Saved components preview")}
                >
                  Save
                </Button>
              </>
            }
          >
            <ConsoleDrawer
              open={drawerSize !== null}
              label="Component detail"
              size={drawerSize ?? "small"}
              onOpenChange={(open) => {
                if (!open) {
                  setDrawerSize(null)
                  setNestedDrawerOpen(false)
                }
              }}
            >
              <ConsoleDrawerHeader>
                <h2 className="truncate">Component detail</h2>
                <Badge variant="secondary">{drawerSize ?? "small"}</Badge>
              </ConsoleDrawerHeader>
              <ConsoleDrawerBody>
                <div className="flex flex-wrap gap-2">
                  {(["small", "medium", "large"] as const).map((size) => (
                    <Button
                      key={size}
                      size="sm"
                      variant={drawerSize === size ? "default" : "secondary"}
                      onClick={() => setDrawerSize(size)}
                    >
                      {size}
                    </Button>
                  ))}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setNestedDrawerOpen(true)}
                  >
                    Open nested drawer
                  </Button>
                </div>
                <p className="text-muted-foreground">
                  Side drawer inside the live console shell, alongside the dark
                  top bar and sticky page header.
                </p>
                <ConsoleDrawer
                  open={nestedDrawerOpen}
                  label="Nested drawer"
                  size="small"
                  onOpenChange={setNestedDrawerOpen}
                >
                  <ConsoleDrawerHeader>
                    <h2 className="truncate">Nested drawer</h2>
                    <Badge variant="info">Layer 2</Badge>
                  </ConsoleDrawerHeader>
                  <ConsoleDrawerBody>
                    <p className="text-muted-foreground">
                      Each stacked drawer narrows by at least 10% of the frame
                      width.
                    </p>
                  </ConsoleDrawerBody>
                </ConsoleDrawer>
              </ConsoleDrawerBody>
            </ConsoleDrawer>

            {/* ── FEEDBACK ───────────────────────────────────────────────── */}
            <PreviewGroup id="feedback">
              <Part
                name="Alert"
                use="inline Polaris banners for page, section and dialog feedback, with tone-tinted actions and hover dismiss"
              >
                <div className="grid gap-3">
                  <Alert variant="success" data-testid="cmp-banner-success">
                    <CircleCheckIcon />
                    <AlertTitle>Products imported</AlertTitle>
                    <AlertDescription>
                      Your products are ready to review
                    </AlertDescription>
                    <AlertAction>
                      <Button variant="secondary" size="sm">
                        Review products
                      </Button>
                    </AlertAction>
                    <AlertDismiss data-testid="cmp-banner-dismiss" />
                  </Alert>
                  <Alert data-testid="cmp-banner-info">
                    <InfoIcon />
                    <AlertTitle>Deploying</AlertTitle>
                    <AlertDescription>web to production</AlertDescription>
                    <AlertAction>
                      <Button variant="secondary" size="sm">
                        Open deployment
                      </Button>
                    </AlertAction>
                    <AlertDismiss />
                  </Alert>
                  <Alert variant="warning" data-testid="cmp-banner-warning">
                    <CircleAlertIcon />
                    <AlertTitle>Storage almost full</AlertTitle>
                    <AlertDescription>
                      90% used on reporting-db
                    </AlertDescription>
                    <AlertAction>
                      <Button variant="secondary" size="sm">
                        Resize storage
                      </Button>
                    </AlertAction>
                    <AlertDismiss />
                  </Alert>
                  <Alert variant="destructive" data-testid="cmp-banner-critical">
                    <CircleAlertIcon />
                    <AlertTitle>Payment failed</AlertTitle>
                    <AlertDescription>Update the card details</AlertDescription>
                    <AlertAction>
                      <Button variant="secondary" size="sm">
                        Open billing
                      </Button>
                    </AlertAction>
                    <AlertDismiss />
                  </Alert>
                  <Alert variant="warning">
                    <CircleAlertIcon />
                    <AlertContent>
                      <AlertTitle>
                        Three environments still run MariaDB 10.6
                      </AlertTitle>
                      <AlertDescription>
                        Update the database line before security support ends
                        next month
                      </AlertDescription>
                    </AlertContent>
                    <AlertAction placement="below">
                      <Button variant="secondary" size="sm">
                        Open recipe
                      </Button>
                      <Button variant="secondary" size="sm">
                        Review environments
                      </Button>
                    </AlertAction>
                    <AlertDismiss />
                  </Alert>
                  <Alert variant="destructive">
                    <CircleAlertIcon />
                    <AlertContent>
                      <AlertTitle>Deployment failed</AlertTitle>
                      <AlertDescription>
                        Database changes stopped with exit code 1. Inspect the
                        log or retry the deployment
                      </AlertDescription>
                    </AlertContent>
                    <AlertAction placement="below">
                      <Button variant="secondary" size="sm">
                        Open log
                      </Button>
                      <Button variant="secondary" size="sm">
                        Retry deployment
                      </Button>
                    </AlertAction>
                  </Alert>
                  <SectionError name="Billing" retry={() => {}} />
                </div>
              </Part>

              <Part
                name="MessageStack"
                use="floating global messages live in the dark top bar above, in the SaveBar pill aesthetic, stacked until hover"
              >
                <div className="grid gap-3 rounded-container bg-sidebar p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {([3, 2, 1, 0] as const).map((count) => (
                      <Button
                        key={count}
                        size="sm"
                        variant={
                          messageCount === count ? "default" : "secondary"
                        }
                        onClick={() => {
                          setDismissedIds([])
                          setMessageCount(count)
                        }}
                      >
                        {count === 0
                          ? "Clear top bar"
                          : count === 1
                            ? "1 message"
                            : `${count} messages`}
                      </Button>
                    ))}
                    <Button
                      size="sm"
                      variant={saveBarOpen ? "default" : "secondary"}
                      onClick={() => setSaveBarOpen((o) => !o)}
                    >
                      {saveBarOpen ? "Hide save bar" : "Compare with SaveBar"}
                    </Button>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5 [--pill-dismiss-ring:var(--sidebar)]">
                    <FloatingMessagePill
                      severity="critical"
                      content="Payment failed"
                      action={
                        <a href="#feedback" className={MESSAGE_ACTION_CLASS}>
                          Pay invoice
                        </a>
                      }
                    />
                    <FloatingMessagePill
                      severity="warning"
                      content="Viewing Reach Digital as a platform admin"
                      onDismiss={() => toast.info("Dismissed warning notice")}
                    />
                    <FloatingMessagePill
                      severity="info"
                      content="Plan: Free"
                      action={
                        <span className="shrink-0 text-(--message-muted)">
                          Billing: team owners only
                        </span>
                      }
                      onDismiss={() => toast.info("Dismissed billing notice")}
                    />
                    <FloatingMessagePill
                      severity="info"
                      content="Plan: Free"
                      action={
                        <a href="#feedback" className={MESSAGE_ACTION_CLASS}>
                          Upgrade to Pro
                        </a>
                      }
                    />
                    <FloatingMessagePill
                      severity="success"
                      content="Production ready"
                      onDismiss={() => toast.info("Dismissed status notice")}
                    />
                  </div>
                </div>
              </Part>

              <Part
                name="Toaster"
                use="transient bottom-right toasts in the same floating pill aesthetic as SaveBar and MessageStack; click any button to fire a live toast"
              >
                <div className="grid gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <FloatingMessagePill
                      severity="neutral"
                      content="Copied environment URL"
                      onDismiss={() => {}}
                    />
                    <FloatingMessagePill
                      severity="success"
                      content="Saved reporting-db"
                      onDismiss={() => {}}
                    />
                    <FloatingMessagePill
                      severity="info"
                      content="Deploying web to production"
                      onDismiss={() => {}}
                    />
                    <FloatingMessagePill
                      severity="warning"
                      content="Storage is 90% full"
                      onDismiss={() => {}}
                    />
                    <FloatingMessagePill
                      severity="critical"
                      content="Saving failed. Repeat the action"
                      onDismiss={() => {}}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      onClick={() => toast("Copied environment URL")}
                    >
                      Default
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => toast.success("Saved reporting-db")}
                    >
                      Success
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => toast.info("Deploying web to production")}
                    >
                      Info
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        toast.warning("Storage of reporting-db is 90% full")
                      }
                    >
                      Warning
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        toast.error("Saving failed. Repeat the action")
                      }
                    >
                      Error
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() =>
                        toast.success("Deleted item", {
                          action: (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => toast.info("Item restored")}
                            >
                              Undo
                            </Button>
                          ),
                        })
                      }
                    >
                      With undo action
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        toast.info("Deploying web to production")
                        toast.warning("Storage of reporting-db is 90% full")
                        toast.success("Saved reporting-db")
                      }}
                    >
                      Stack 3 toasts
                    </Button>
                  </div>
                </div>
              </Part>

              <Part
                name="Badge"
                use="the state of an item, beside its name and in a table cell"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {BADGES.map((variant) => (
                    <Badge
                      key={variant}
                      variant={variant}
                      data-testid={`cmp-badge-${variant}`}
                    >
                      {variant}
                    </Badge>
                  ))}
                  <SuperAdminBadge />
                </div>
              </Part>

              <div className="grid gap-6 md:grid-cols-2">
                <Part
                  name="EmptyState"
                  use="a list without items: the cause, then the action that adds the first item"
                >
                  <Card>
                    <CardContent>
                      <EmptyState
                        data-testid="cmp-empty-state"
                        graphic={<LayoutGridIcon aria-hidden />}
                        heading="Add the first app"
                        subheading="Each app of this project runs one repository, with an environment per branch"
                        primaryAction={<Button>Add app</Button>}
                      />
                    </CardContent>
                  </Card>
                </Part>
                <Part
                  name="EmptyState with two actions"
                  use="the primary action and one alternative"
                >
                  <Card>
                    <CardContent>
                      <EmptyState
                        heading="No members"
                        subheading="Invite a person by mail address, or add a person with an account"
                        secondaryAction={
                          <Button variant="secondary">Invite by mail</Button>
                        }
                        primaryAction={<Button>Add member</Button>}
                      />
                    </CardContent>
                  </Card>
                </Part>
              </div>

              <Part
                name="ChangeStateBubble"
                use="the state of a change and of its steps: one 28px bubble per state. A done step is grey, a succeeded change is green"
              >
                <div
                  className="flex flex-wrap items-center gap-6"
                  data-testid="cmp-change-state-bubble"
                >
                  {BUBBLE_STATES.map((state) => (
                    <span
                      key={state}
                      className="flex flex-col items-center gap-1 text-xs"
                    >
                      <ChangeStateBubble state={state} />
                      {state}
                    </span>
                  ))}
                </div>
              </Part>
            </PreviewGroup>

            {/* ── ACTIONS ────────────────────────────────────────────────── */}
            <PreviewGroup id="actions">
              <Card>
                <CardContent className="gap-4">
                  {STATES.flatMap((state, index) =>
                    TONES.map((tone) => (
                      <div
                        key={`${index}-${tone}`}
                        className="flex flex-wrap items-center gap-2"
                      >
                        {VARIANTS.filter(
                          (variant) => !tone || variant !== "link"
                        ).map((variant) => (
                          <Button
                            key={variant}
                            variant={variant}
                            tone={tone}
                            {...state}
                            data-testid={`cmp-btn-${[variant, tone, ...Object.keys(state)].filter(Boolean).join("-")}`}
                          >
                            {[variant, tone].filter(Boolean).join(" ")}
                          </Button>
                        ))}
                      </div>
                    ))
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    {SIZES.map((size) => (
                      <Button key={size} size={size} variant="secondary">
                        {size}
                      </Button>
                    ))}
                  </div>
                  {TONES.flatMap((tone) =>
                    VARIANTS.filter((variant) => variant !== "link").map(
                      (variant) => (
                        <div
                          key={`${variant}-${tone}`}
                          className="flex flex-wrap items-center gap-2"
                        >
                          {ICON_SIZES.map((size) => (
                            <Button
                              key={size}
                              size={size}
                              variant={variant}
                              tone={tone}
                              aria-label={[variant, tone, size]
                                .filter(Boolean)
                                .join(" ")}
                            >
                              {tone ? <Trash2Icon /> : <PlusIcon />}
                            </Button>
                          ))}
                        </div>
                      )
                    )
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Environment status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-[7rem_repeat(4,minmax(0,1fr))] gap-x-4 gap-y-3 text-sm">
                    <span />
                    {LEVELS.map((level) => (
                      <span key={level} className="text-muted-foreground">
                        {level}
                      </span>
                    ))}
                    {ENVIRONMENT_STATES.flatMap((row) => [
                      <span key={row.state} className="text-muted-foreground">
                        {row.state}
                      </span>,
                      ...LEVELS.map((level) => (
                        <span
                          key={`${row.state}-${level}`}
                          className="flex items-center gap-2"
                        >
                          <StatusPill tone={row.tone(level)}>
                            <row.icon />
                          </StatusPill>
                          {level}
                        </span>
                      )),
                    ])}
                  </div>
                </CardContent>
              </Card>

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

            {/* ── FIELDS ─────────────────────────────────────────────────── */}
            <PreviewGroup id="fields">
              <Card>
                <CardHeader>
                  <CardTitle>Range filters</CardTitle>
                </CardHeader>
                <CardContent>
                  <RangePickersPreview />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Filter row</CardTitle>
                </CardHeader>
                <CardContent>
                  <Field>
                    <FieldLabel>Page filter row</FieldLabel>
                    <div className="flex flex-wrap gap-2">
                      <OptionSelect
                        variant="filter"
                        aria-label="Period"
                        defaultValue="cycle"
                        icon={<ClockIcon className="text-muted-foreground" />}
                      >
                        <option value="cycle">Current billing cycle</option>
                        <option value="month">Last month</option>
                      </OptionSelect>
                      <Popover>
                        <PopoverTrigger
                          aria-label="Date range"
                          className={FILTER_PILL}
                        >
                          <CalendarIcon className="text-muted-foreground" />1
                          Nov to 30 Nov
                          <ChevronDownIcon className="text-muted-foreground" />
                        </PopoverTrigger>
                        <PopoverContent className="p-3">
                          Date range
                        </PopoverContent>
                      </Popover>
                      <OptionSelect
                        variant="filter"
                        aria-label="Group"
                        defaultValue="product"
                        icon={<LayersIcon className="text-muted-foreground" />}
                      >
                        <option value="product">By product</option>
                        <option value="project">By project</option>
                      </OptionSelect>
                    </div>
                  </Field>
                </CardContent>
              </Card>

              <div className="flex max-w-190 flex-col gap-6">
                <InputVariantsPreview />
                <FieldSectionsPreview />
                <PreviewForm />
              </div>
            </PreviewGroup>

            {/* ── LOADING ────────────────────────────────────────────────── */}
            <PreviewGroup id="loading">
              <div className="grid gap-6 sm:grid-cols-2">
                <Part
                  name="Loader"
                  use="the large loader of a page or a panel while its data loads"
                >
                  <div className="flex h-40 items-center justify-center rounded-container shadow-container">
                    <Loader size="large" label="Loading" />
                  </div>
                </Part>
                <Part
                  name="Inline loaders"
                  use="a value or a row while it loads, and the dot matrix loaders"
                >
                  <div className="flex flex-wrap items-center gap-4">
                    <DotmHex1 />
                    <DotmHex2 />
                    <DotmHex3 />
                    <Dotm3x3_16 />
                    <Loader size="inline" label="Loading" />
                  </div>
                </Part>
                <Part name="Skeleton" use="the shape of text while it loads">
                  <div className="flex flex-col gap-2">
                    <Skeleton className="h-4 w-48" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                </Part>
              </div>
            </PreviewGroup>

            {/* ── OVERLAYS ───────────────────────────────────────────────── */}
            <PreviewGroup id="overlays">
              <div className="flex flex-wrap gap-2">
                <Popover>
                  <PopoverTrigger
                    render={
                      <Button
                        variant="secondary"
                        data-testid="cmp-popover-trigger"
                      />
                    }
                  >
                    Popover
                  </PopoverTrigger>
                  <PopoverContent>
                    <PopoverHeader>
                      <PopoverTitle>Popover</PopoverTitle>
                      <PopoverDescription>Popover content</PopoverDescription>
                    </PopoverHeader>
                  </PopoverContent>
                </Popover>

                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="secondary"
                        data-testid="cmp-menu-trigger"
                      />
                    }
                  >
                    Menu
                    <ChevronDownIcon data-icon="inline-end" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent data-testid="cmp-menu-content">
                    <DropdownMenuGroup>
                      <DropdownMenuLabel>Environment</DropdownMenuLabel>
                      <DropdownMenuItem>
                        <PauseIcon />
                        Pause
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <RotateCcwIcon />
                        Roll back
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuGroup>
                      <DropdownMenuLabel>Project</DropdownMenuLabel>
                      <DropdownMenuItem>
                        <SettingsIcon />
                        Settings
                      </DropdownMenuItem>
                      <DropdownMenuItem disabled>
                        <UsersIcon />
                        Members
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        disabled
                        title="Owner access is required"
                      >
                        <ArrowRightLeftIcon />
                        Move to another team
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                    <DropdownMenuGroup>
                      <DropdownMenuItem variant="destructive">
                        <Trash2Icon />
                        Delete permanently
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>

                <Dialog>
                  <DialogTrigger
                    render={
                      <Button
                        variant="secondary"
                        data-testid="cmp-dialog-trigger"
                      />
                    }
                  >
                    Dialog
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle icon={FoldersIcon}>
                        Delete project
                      </DialogTitle>
                      <DialogDescription>
                        Delete the project permanently
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <DialogClose render={<Button variant="outline" />}>
                        Cancel
                      </DialogClose>
                      <Button tone="critical">Delete</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                {(["left", "right"] as const).map((side) => (
                  <Sheet key={side}>
                    <SheetTrigger
                      render={
                        <Button
                          variant="secondary"
                          data-testid={`cmp-sheet-${side}`}
                        />
                      }
                    >
                      {side === "left" ? "Left sheet" : "Right sheet"}
                    </SheetTrigger>
                    <SheetContent side={side}>
                      <SheetHeader>
                        <SheetTitle>Sheet</SheetTitle>
                        <SheetDescription>Sheet content</SheetDescription>
                      </SheetHeader>
                    </SheetContent>
                  </Sheet>
                ))}

                <BottomDrawer>
                  <BottomDrawerTrigger
                    render={
                      <Button
                        variant="secondary"
                        data-testid="cmp-sheet-bottom"
                      />
                    }
                  >
                    Bottom sheet
                  </BottomDrawerTrigger>
                  <BottomDrawerContent>
                    <BottomDrawerHeader>
                      <BottomDrawerTitle>Drawer</BottomDrawerTitle>
                      <BottomDrawerDescription>
                        Drawer content
                      </BottomDrawerDescription>
                    </BottomDrawerHeader>
                  </BottomDrawerContent>
                </BottomDrawer>

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="secondary"
                        data-testid="cmp-tooltip-trigger"
                      />
                    }
                  >
                    Tooltip
                  </TooltipTrigger>
                  <TooltipContent>Tooltip content</TooltipContent>
                </Tooltip>

                <PopoverOrSheet
                  trigger={<Button variant="secondary">Popover or sheet</Button>}
                  title="Popover"
                >
                  A popover on a desktop, a bottom sheet on a phone
                </PopoverOrSheet>
              </div>
            </PreviewGroup>

            {/* ── CARDS (1-to-1 Console verbatim, ZERO nested cards) ─────── */}
            <PreviewGroup id="cards">
              <Card>
                <CardHeader>
                  <CardIcon className="bg-warning-fill text-warning-on-fill">
                    <ClockIcon />
                  </CardIcon>
                  <CardTitle>Payment pending</CardTitle>
                  <CardAction>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="More actions"
                    >
                      <EllipsisIcon />
                    </Button>
                    <Button variant="secondary">Send invoice</Button>
                    <Button>
                      Collect payment
                      <ChevronDownIcon data-icon="inline-end" />
                    </Button>
                  </CardAction>
                </CardHeader>
                <CardContent>
                  <dl className="grid grid-cols-[10rem_1fr_auto] gap-x-4 gap-y-2">
                    {INVOICE.map(([label, detail, amount]) => (
                      <div key={label} className="contents">
                        <dt>{label}</dt>
                        <dd className="text-muted-foreground">{detail}</dd>
                        <dd className="text-right tabular-nums">{amount}</dd>
                      </div>
                    ))}
                    <dt className="font-semibold">Total</dt>
                    <dd />
                    <dd className="text-right font-semibold tabular-nums">
                      € 449.15
                    </dd>
                  </dl>
                </CardContent>
                <Separator />
                <CardContent>
                  <dl className="grid grid-cols-[1fr_auto] gap-y-2">
                    <dt>Paid</dt>
                    <dd className="text-right tabular-nums">€ 0.00</dd>
                    <dt>Balance</dt>
                    <dd className="text-right tabular-nums">€ 449.15</dd>
                  </dl>
                </CardContent>
              </Card>

              <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_18rem]">
                <div className="flex flex-col gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Storage</CardTitle>
                      <CardAction>
                        <Tabs defaultValue="production">
                          <TabsList aria-label="Environment">
                            <TabsTab value="production">Production</TabsTab>
                            <TabsTab value="previews">Previews</TabsTab>
                          </TabsList>
                        </Tabs>
                        <Button variant="secondary">Manage</Button>
                      </CardAction>
                    </CardHeader>
                    <CardRow className="gap-0">
                      <span className="flex flex-1 items-center gap-3">
                        <span className="flex size-5 items-center justify-center">
                          <StatusDot tone="success" />
                        </span>
                        Backups running
                      </span>
                      <Separator
                        orientation="vertical"
                        className="mx-4 h-5 self-center"
                      />
                      <span className="flex flex-1 items-center gap-3">
                        <span className="flex size-5 items-center justify-center">
                          <StatusDot tone="success" />
                        </span>
                        Files in sync
                      </span>
                    </CardRow>
                  </Card>

                  <Card data-testid="cmp-data-list">
                    <dl>
                      <CardRow render={<a href="#backups" />}>
                        <DatabaseBackupIcon aria-hidden />
                        <dt className="flex-1">Backups</dt>
                        <dd className="text-muted-foreground">
                          Daily, kept 14 days
                        </dd>
                        <ChevronRightIcon
                          aria-hidden
                          className="size-5 shrink-0"
                        />
                      </CardRow>
                      <CardRow render={<a href="#databases" />}>
                        <DatabaseIcon aria-hidden />
                        <dt className="flex-1">Databases</dt>
                        <dd className="flex items-center gap-1">
                          <Badge variant="secondary">MariaDB</Badge>
                          <Badge variant="secondary">OpenSearch</Badge>
                          <Badge variant="secondary">+2</Badge>
                        </dd>
                        <ChevronRightIcon
                          aria-hidden
                          className="size-5 shrink-0"
                        />
                      </CardRow>
                      <CardRow render={<a href="#files" />}>
                        <FileIcon aria-hidden />
                        <dt className="flex-1">Files</dt>
                        <dd className="text-muted-foreground tabular-nums">
                          12 GB of 50 GB
                        </dd>
                        <ChevronRightIcon
                          aria-hidden
                          className="size-5 shrink-0"
                        />
                      </CardRow>
                      <CardRow>
                        <CloudUploadIcon aria-hidden />
                        <dt className="flex-1">
                          <Label htmlFor="preview-backup-push">
                            Backup on push
                          </Label>
                        </dt>
                        <dd>
                          <Switch id="preview-backup-push" defaultChecked />
                        </dd>
                      </CardRow>
                    </dl>
                    <CardFooter>
                      <p>
                        Larger storage on the{" "}
                        <a
                          href="#plans"
                          className="underline underline-offset-2"
                        >
                          Business plan
                        </a>
                      </p>
                    </CardFooter>
                  </Card>

                  <Card
                    data-testid="cmp-grouped-list"
                    className="has-[[data-slot=card-row]]:py-0"
                  >
                    <CardRow data-group className="bg-muted font-medium">
                      Production
                    </CardRow>
                    {[
                      ["web", "Live", "info"],
                      ["worker", "Paused", "secondary"],
                    ].map(([name, state, tone]) => (
                      <CardRow key={name} className="py-4">
                        <span className="flex h-6 w-10 items-center justify-center rounded-element bg-secondary">
                          <BoxesIcon aria-hidden className="size-4" />
                        </span>
                        <span className="flex-1">{name}</span>
                        <Badge
                          variant={tone === "info" ? "info" : "secondary"}
                        >
                          {state}
                        </Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Actions of ${name}`}
                        >
                          <EllipsisIcon />
                        </Button>
                      </CardRow>
                    ))}
                    <CardRow data-group className="bg-muted font-medium">
                      Previews
                    </CardRow>
                    <CardRow className="py-4">
                      <span className="flex h-6 w-10 items-center justify-center rounded-element bg-secondary">
                        <BoxesIcon aria-hidden className="size-4" />
                      </span>
                      <span className="flex-1">feature-checkout</span>
                      <Badge variant="secondary">Setting up</Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Actions of feature-checkout"
                      >
                        <EllipsisIcon />
                      </Button>
                    </CardRow>
                  </Card>

                  <Card>
                    <CardRow className="gap-4">
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <div className="flex items-center gap-2">
                          <CardTitle>Daily backups</CardTitle>
                          <Badge variant="secondary">
                            <StatusDot
                              tone="success"
                              className="size-1.5 outline-1"
                            />
                            On
                          </Badge>
                        </div>
                        <CardDescription>
                          Kept for 14 days.{" "}
                          <a
                            href="#retention"
                            className="underline underline-offset-2"
                          >
                            Retention
                          </a>
                        </CardDescription>
                      </div>
                      <Switch defaultChecked aria-label="Daily backups" />
                    </CardRow>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle>Timeline</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Textarea placeholder="Comment" aria-label="Comment" />
                    </CardContent>
                    <CardFooter>
                      <div className="mr-auto flex gap-1">
                        <Button variant="ghost" size="icon" aria-label="Emoji">
                          <SmileIcon />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Mention"
                        >
                          <AtSignIcon />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Reference"
                        >
                          <HashIcon />
                        </Button>
                        <Button variant="ghost" size="icon" aria-label="Attach">
                          <PaperclipIcon />
                        </Button>
                      </div>
                      <Button variant="outline">Post</Button>
                    </CardFooter>
                    <CardNote>Only team members see comments</CardNote>
                  </Card>
                </div>

                <div data-slot="page-aside" className="flex flex-col gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <OptionSelect aria-label="Status">
                        <option>Live</option>
                        <option>Paused</option>
                      </OptionSelect>
                    </CardContent>
                  </Card>
                </div>
              </div>

              <div className="mx-auto flex w-full max-w-settings flex-col gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-1">
                      Notifications
                      <Tooltip>
                        <TooltipTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label="About notifications"
                            />
                          }
                        >
                          <InfoIcon />
                        </TooltipTrigger>
                        <TooltipContent>Sent to each team owner</TooltipContent>
                      </Tooltip>
                    </CardTitle>
                    <CardDescription>
                      Deployments and failed builds
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        GitHub
                        <Badge variant="secondary">Not connected</Badge>
                      </CardTitle>
                      <CardAction>
                        <Button>Connect</Button>
                      </CardAction>
                    </CardHeader>
                    <p>Builds start on each push to a connected repository</p>
                  </CardContent>
                </Card>

                <Card data-testid="cmp-interstitial">
                  <CardHeader>
                    <CardTitle>Interstitial nav</CardTitle>
                    <CardDescription>
                      A choice that moves on at once, such as a template
                    </CardDescription>
                  </CardHeader>
                  {[
                    ["Magento 2", "Mage-OS with MariaDB, OpenSearch and Valkey"],
                    ["Laravel", "PHP with MySQL and a queue worker"],
                    ["Next.js", "Node with a build per push"],
                  ].map(([title, description]) => (
                    <CardRow key={title} render={<button type="button" />}>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <CardTitle>{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                      </div>
                      <ChevronRightIcon
                        aria-hidden
                        className="size-5 shrink-0"
                      />
                    </CardRow>
                  ))}
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Preferences</CardTitle>
                    <CardDescription>
                      Settings of other parts of the team
                    </CardDescription>
                  </CardHeader>
                  {[
                    ["Members", "People and their roles"],
                    ["Billing", "Plan, payment method and invoices"],
                  ].map(([title, description]) => (
                    <CardRow key={title} render={<a href={`#${title}`} />}>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <CardTitle>{title}</CardTitle>
                        <CardDescription>{description}</CardDescription>
                      </div>
                      <ChevronRightIcon
                        aria-hidden
                        className="size-5 shrink-0"
                      />
                    </CardRow>
                  ))}
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Tools</CardTitle>
                    <CardDescription>
                      Export or reset the team settings
                    </CardDescription>
                  </CardHeader>
                  <CardRow>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <CardTitle>Reset settings</CardTitle>
                      <CardDescription>
                        Every setting returns to its default
                      </CardDescription>
                    </div>
                    <Button variant="outline" tone="critical">
                      Reset
                    </Button>
                  </CardRow>
                  <CardRow>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <CardTitle>Export settings</CardTitle>
                      <CardDescription>
                        A JSON file of every setting
                      </CardDescription>
                    </div>
                    <Button variant="secondary">Export</Button>
                  </CardRow>
                </Card>
              </div>
            </PreviewGroup>

            {/* ── TABLES ─────────────────────────────────────────────────── */}
            <PreviewGroup id="tables">
              <Part
                name="DataTable"
                use="a list page: the view select on the view Live, the search and filter line with the filters of the view hidden, the Columns menu and the eye button, a header that sorts on click, then the pagination band"
              >
                <ListTablePreview />
              </Part>

              <Part
                name="Sticky header"
                use="a long list in the console frame: the header row stays under the page header row and scrolls sideways with its columns"
              >
                <div
                  className="flex flex-col gap-3"
                  data-testid="cmp-sticky-header"
                >
                  {[
                    ["Long list", "100%"],
                    ["Long list at 560px", "560px"],
                  ].map(([title, width]) => (
                    <iframe
                      key={title}
                      title={title}
                      src="/debug/shell?variant=list"
                      loading="lazy"
                      style={{ width }}
                      className="h-96 max-w-full rounded-container shadow-container"
                    />
                  ))}
                </div>
              </Part>

              <Part
                name="Selection"
                use="a checkbox per row; the bulk bar covers the column titles while rows are selected"
              >
                <SelectionTable />
              </Part>

              <div className="grid gap-6 md:grid-cols-2">
                <Part
                  name="Empty"
                  use="a table without rows: the header hides"
                >
                  <DataTable
                    columns={PRODUCT_COLUMNS}
                    data={[]}
                    getRowId={(row) => row.name}
                    emptyLabel="No apps"
                    ariaLabel="No apps"
                    columnMenu={false}
                  />
                </Part>
                <Part
                  name="Loading"
                  use="the rows while a filter, a sort or a page loads"
                >
                  <DataTable
                    columns={PRODUCT_COLUMNS}
                    data={PRODUCTS}
                    getRowId={(row) => row.name}
                    emptyLabel="No apps"
                    rowClassName="relative"
                    ariaLabel="Loading apps"
                    columnMenu={false}
                    loading
                  />
                </Part>
              </div>

              <Part
                name="Skeleton rows"
                use="the fallback of TableSuspense while the deferred rows load, above the same table with its rows"
              >
                <div className="grid gap-6">
                  <TableRowsLoading>
                    <DataTable
                      columns={PRODUCT_COLUMNS}
                      data={[]}
                      getRowId={(row) => row.name}
                      emptyLabel="No apps"
                      ariaLabel="Skeleton apps"
                      columnMenu={false}
                    />
                  </TableRowsLoading>
                  <DataTable
                    columns={PRODUCT_COLUMNS}
                    data={PRODUCTS}
                    getRowId={(row) => row.name}
                    emptyLabel="No apps"
                    ariaLabel="Loaded apps"
                    columnMenu={false}
                  />
                </div>
              </Part>

              <Part
                name="Column groups"
                use="a group column puts its label above its columns, and a column without a group fills both header rows"
              >
                <DataTable
                  columns={[
                    PRODUCT_COLUMNS[1]!,
                    PRODUCT_COLUMNS[2]!,
                    {
                      id: "work",
                      header: "Last 30 days",
                      columns: [
                        PRODUCT_COLUMNS[3]!,
                        {
                          id: "failed",
                          header: "Failed",
                          accessorFn: (row) => Math.round(row.builds / 10),
                          meta: { numeric: true },
                        },
                      ],
                    },
                  ]}
                  data={PRODUCTS}
                  getRowId={(row) => row.name}
                  emptyLabel="No apps"
                  ariaLabel="Apps with column groups"
                />
              </Part>

              <Part
                name="Heading tooltip and totals"
                use="a column title with a dotted underline shows its tooltip on hover, and the totals row sums the column"
              >
                <DataTable
                  columns={[
                    PRODUCT_COLUMNS[1]!,
                    PRODUCT_COLUMNS[2]!,
                    {
                      ...PRODUCT_COLUMNS[3]!,
                      meta: {
                        numeric: true,
                        tooltip: "Builds of the last 30 days",
                      },
                      footer: () => (
                        <span className="tabular-nums">
                          {PRODUCTS.reduce((sum, row) => sum + row.builds, 0)}
                        </span>
                      ),
                    },
                  ]}
                  data={PRODUCTS}
                  getRowId={(row) => row.name}
                  emptyLabel="No apps"
                  rowClassName="relative"
                  ariaLabel="Apps with a heading tooltip"
                  columnMenu={false}
                  showFooter
                  footerTestId="cmp-table-totals"
                />
              </Part>

              <SettingsCard
                title="Table in a card"
                note="Rows run edge to edge"
                action={<Button variant="outline">Save apps</Button>}
                data-testid="cmp-table-in-settings-card"
              >
                <p>The first column lines up with this text</p>
                <DataTable
                  columns={PRODUCT_COLUMNS}
                  data={PRODUCTS}
                  getRowId={(row) => row.name}
                  emptyLabel="No apps"
                  rowClassName="relative"
                  ariaLabel="Apps in a settings card"
                  columnMenu={false}
                />
              </SettingsCard>
            </PreviewGroup>

            {/* ── PAGE AND LAYOUT ────────────────────────────────────────── */}
            <PreviewGroup id="layout">
              <Part
                name="Page header"
                use="the header row of the console frame, at full width and at 390px"
              >
                <div
                  className="flex flex-col gap-3"
                  data-testid="cmp-page-header"
                >
                  {[
                    ["Page header", "100%"],
                    ["Page header at 390px", "390px"],
                  ].map(([title, width]) => (
                    <iframe
                      key={title}
                      title={title}
                      src="/debug/shell?header"
                      loading="lazy"
                      style={{ width }}
                      className="h-40 max-w-full rounded-container shadow-container"
                    />
                  ))}
                </div>
              </Part>

              <Part
                name="Drawer"
                use="open live drawers directly in this console shell: small sits in the split panel on wide frames or overlays on narrower frames, medium and large overlay with nested narrowing"
              >
                <div
                  className="flex flex-wrap items-center gap-2"
                  data-testid="cmp-drawer"
                >
                  {(["small", "medium", "large"] as const).map((size) => (
                    <Button
                      key={size}
                      variant="secondary"
                      onClick={() => {
                        setNestedDrawerOpen(false)
                        setDrawerSize(size)
                      }}
                    >
                      Open {size} drawer
                    </Button>
                  ))}
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setDrawerSize("large")
                      setNestedDrawerOpen(true)
                    }}
                  >
                    Open nested drawers
                  </Button>
                  <ExternalLink href="/debug/shell?variant=list&drawer1=small">
                    Open standalone shell preview
                  </ExternalLink>
                </div>
              </Part>

              <div className="grid gap-6 sm:grid-cols-2">
                <Part
                  name="Metrics bar"
                  use="figures of a list or an item, such as the stats of a group of requests"
                  className="sm:col-span-2"
                >
                  <div className="grid gap-4">
                    <MetricsBar
                      label="Orders"
                      leading={
                        <span className="flex items-center gap-1.5 text-xs">
                          <CalendarIcon className="size-4" aria-hidden />
                          Today
                        </span>
                      }
                    >
                      {METRICS.slice(0, 3).map((metric) => (
                        <Metric
                          key={metric.label}
                          label={metric.label}
                          definition={
                            "definition" in metric
                              ? metric.definition
                              : undefined
                          }
                          value={metric.value}
                          sparkline={<Sparkline values={metric.values} />}
                          href="#metrics-bar"
                        />
                      ))}
                    </MetricsBar>
                    <div className="max-w-[40rem]">
                      <MetricsBar label="Orders, overflow">
                        {METRICS.map((metric) => (
                          <Metric
                            key={metric.label}
                            label={metric.label}
                            definition={
                              "definition" in metric
                                ? metric.definition
                                : undefined
                            }
                            value={metric.value}
                            sparkline={<Sparkline values={metric.values} />}
                          />
                        ))}
                      </MetricsBar>
                    </div>
                    <MetricsBar label="Orders, without sparklines">
                      {METRICS.slice(0, 4).map((metric) => (
                        <Metric
                          key={metric.label}
                          label={metric.label}
                          definition={
                            "definition" in metric
                              ? metric.definition
                              : undefined
                          }
                          value={metric.value}
                        />
                      ))}
                    </MetricsBar>
                  </div>
                </Part>

                <Part
                  name="Tabs"
                  use="views of one list, such as Inbox and Archive"
                >
                  <Tabs defaultValue="inbox">
                    <TabsList>
                      <TabsTab value="inbox">Inbox</TabsTab>
                      <TabsTab value="archive">Archive</TabsTab>
                    </TabsList>
                  </Tabs>
                </Part>

                <Part name="Toggle" use="an on or off control in a toolbar">
                  <div className="flex flex-wrap items-center gap-2">
                    <Toggle aria-label="Pin" data-testid="cmp-toggle">
                      Pin
                    </Toggle>
                    <Toggle
                      variant="outline"
                      defaultPressed
                      aria-label="Follow"
                      data-testid="cmp-toggle-pressed"
                    >
                      Follow
                    </Toggle>
                  </div>
                </Part>

                <Part
                  name="Collapsible"
                  use="details that open below their trigger"
                >
                  <Collapsible>
                    <CollapsibleTrigger render={<Button variant="ghost" />}>
                      Details
                      <ChevronDownIcon data-icon="inline-end" />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pt-2 text-muted-foreground">
                      Collapsible content
                    </CollapsibleContent>
                  </Collapsible>
                </Part>

                <Part
                  name="ExternalLink"
                  use="a link that opens in a new tab"
                >
                  <ExternalLink
                    href="https://example.com"
                    className="w-fit"
                    data-testid="cmp-external-link"
                  >
                    Example
                  </ExternalLink>
                </Part>

                <Part
                  name="ScrollArea"
                  use="a panel with its own scroll, such as a log"
                >
                  <ScrollArea className="h-24 rounded-element shadow-input">
                    <div className="flex flex-col gap-1 p-3">
                      {Array.from({ length: 10 }, (_, line) => (
                        <span key={line}>Log line {line + 1}</span>
                      ))}
                    </div>
                  </ScrollArea>
                </Part>

                <Part name="Resizable" use="two panels with a drag handle">
                  <ResizablePanelGroup
                    orientation="horizontal"
                    className="min-h-20 rounded-element shadow-input"
                  >
                    <ResizablePanel defaultSize="50%" className="p-3">
                      Left
                    </ResizablePanel>
                    <ResizableHandle withHandle />
                    <ResizablePanel defaultSize="50%" className="p-3">
                      Right
                    </ResizablePanel>
                  </ResizablePanelGroup>
                </Part>
              </div>

              <Part name="LocationPath" use="scoped path segments in a table's Location column or page heading, with clickable links above full-row links">
                <div className="flex flex-wrap items-center gap-6 text-sm">
                  <LocationPath>
                    <LocationPart
                      href="#layout"
                      label="Core Platform"
                      icon={<FolderIcon className="size-4 text-muted-foreground" />}
                    />
                    <LocationPart
                      href="#layout"
                      label="web"
                      icon={<BoxesIcon className="size-4 text-muted-foreground" />}
                    />
                    <LocationPart label="main" />
                  </LocationPath>
                  <LocationPath tight>
                    <LocationPart
                      href="#layout"
                      iconOnly
                      label="Core Platform"
                      icon={<FolderIcon className="size-4 text-muted-foreground" />}
                    />
                    <LocationPart href="#layout" label="web" />
                    <LocationPart label="production" />
                  </LocationPath>
                </div>
              </Part>

              <Part name="Snippet" use="a value with a copy button">
                <Snippet
                  label="endpoint"
                  text="https://shop.example/graphql"
                />
              </Part>

              <Part
                name="Address"
                use="a host or a URL that wraps after a dot or a slash"
              >
                <p className="w-40">
                  <Address>
                    {"https://<branch>--shop-example.deployyy.app"}
                  </Address>
                </p>
              </Part>
            </PreviewGroup>

            {/* ── IMAGES AND ICONS ───────────────────────────────────────── */}
            <PreviewGroup id="images">
              <div className="grid gap-6 sm:grid-cols-2">
                <Part
                  name="Avatar and AvatarGroup"
                  use="a person, and a row of people"
                >
                  <div className="flex flex-wrap items-center gap-4">
                    <Avatar>
                      <AvatarFallback>PH</AvatarFallback>
                    </Avatar>
                    <AvatarGroup>
                      <Avatar>
                        <AvatarFallback>AB</AvatarFallback>
                      </Avatar>
                      <Avatar>
                        <AvatarFallback>CD</AvatarFallback>
                      </Avatar>
                      <AvatarGroupCount>+3</AvatarGroupCount>
                    </AvatarGroup>
                  </div>
                </Part>

                <Part
                  name="ActorAvatar"
                  use="the actor or the source of a change or a value, 24px with its name: a person with a photo, a person without a photo, the platform, or a resource icon"
                >
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <ActorAvatar
                      kind="PERSON"
                      name="Avery Example"
                      photo={PREVIEW_PHOTO}
                      label
                    />
                    <ActorAvatar kind="PERSON" name="Avery Example" label />
                    <ActorAvatar kind="PLATFORM" name="Platform" label />
                    <ActorAvatar
                      kind="ICON"
                      name="database"
                      icon={
                        <span className="flex size-5 items-center justify-center rounded-tag bg-secondary text-muted-foreground">
                          <DatabaseIcon className="size-3.5" />
                        </span>
                      }
                      label
                    />
                    <ActorAvatar
                      kind="ICON"
                      name="project"
                      icon={
                        <span className="flex size-5 items-center justify-center rounded-tag bg-secondary text-muted-foreground">
                          <FolderIcon className="size-3.5" />
                        </span>
                      }
                      label
                    />
                  </div>
                </Part>

                <Part
                  name="Panel icons"
                  use="the sidebar and right panel toggles"
                >
                  <div className="flex items-center gap-4">
                    <PanelCollapseIcon className="size-4" />
                    <PanelExpandIcon className="size-4" />
                  </div>
                </Part>
              </div>
            </PreviewGroup>

            {/* ── FORMATS ────────────────────────────────────────────────── */}
            <PreviewGroup id="formats">
              <Card>
                <CardContent>{formats ?? <DefaultFormats />}</CardContent>
              </Card>
            </PreviewGroup>

            {/* ── PATTERNS ───────────────────────────────────────────────── */}
            <PreviewGroup id="patterns">
              <PatternsPreview />
            </PreviewGroup>

            {extraSections}
          </ConsolePage>
        </ActiveGroupContext>
      </ConsolePanels>
    </SidebarProvider>
  )
}
