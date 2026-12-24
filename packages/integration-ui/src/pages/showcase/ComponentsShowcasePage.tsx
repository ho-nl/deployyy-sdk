"use client"

import {
  BellIcon,
  CheckCircle2Icon,
  DownloadIcon,
  InfoIcon,
  PlusIcon,
  SparklesIcon,
  Trash2Icon,
} from "lucide-react"
import { useState, type ReactNode } from "react"

import { ActionList, ActionListRow } from "@deployyy/ui/ActionList"
import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { Badge } from "@deployyy/ui/Badge"
import { BrandMark } from "@deployyy/ui/BrandMark"
import { Button } from "@deployyy/ui/Button"
import { Checkbox } from "@deployyy/ui/Checkbox"
import { CopyButton } from "@deployyy/ui/CopyButton"
import { DataTable, type DataTableColumn } from "@deployyy/ui/DataTable"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@deployyy/ui/Dialog"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { Field, FieldDescription, FieldLabel } from "@deployyy/ui/Field"
import { Input } from "@deployyy/ui/Input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@deployyy/ui/Select"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import { Skeleton } from "@deployyy/ui/Skeleton"
import { Spinner } from "@deployyy/ui/Spinner"
import { SuperAdminBadge } from "@deployyy/ui/SuperAdminBadge"
import { Switch } from "@deployyy/ui/Switch"
import { Tabs, TabsContent, TabsList, TabsTab } from "@deployyy/ui/Tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@deployyy/ui/Tooltip"
import { toast } from "@deployyy/ui/lib/toast"

import { DateFormat } from "../../intl/DateTimeFormat.tsx"
import { ListFormat } from "../../intl/ListFormat.tsx"
import { NumberFormat } from "../../intl/NumberFormat.tsx"
import { ConsolePage } from "../../shell/ConsolePage.tsx"

interface SampleRow {
  id: string
  name: string
  status: "active" | "paused" | "archived"
  latencyMs: number
  updatedAt: string
}

const SAMPLE_ROWS: SampleRow[] = [
  {
    id: "svc-1",
    name: "Edge Gateway",
    status: "active",
    latencyMs: 14,
    updatedAt: "2026-12-23T14:20:00Z",
  },
  {
    id: "svc-2",
    name: "Billing Webhook Worker",
    status: "active",
    latencyMs: 42,
    updatedAt: "2026-12-24T08:15:00Z",
  },
  {
    id: "svc-3",
    name: "Legacy Importer",
    status: "paused",
    latencyMs: 185,
    updatedAt: "2026-12-20T10:05:00Z",
  },
]

const SAMPLE_COLUMNS: DataTableColumn<SampleRow>[] = [
  {
    id: "name",
    header: "Service",
    meta: { primary: true, filter: "text", filterLabel: "Filter services" },
    accessorFn: (row) => row.name,
  },
  {
    id: "status",
    header: "Status",
    accessorFn: (row) => row.status,
    cell: ({ row: { original } }) => (
      <Badge
        variant={
          original.status === "active"
            ? "secondary"
            : original.status === "paused"
              ? "warning"
              : "outline"
        }
      >
        {original.status}
      </Badge>
    ),
  },
  {
    id: "latency",
    header: "P95 latency",
    meta: { numeric: true },
    cell: ({ row: { original } }) => (
      <span className="font-mono text-xs">{original.latencyMs} ms</span>
    ),
  },
  {
    id: "updatedAt",
    header: "Updated",
    cell: ({ row: { original } }) => (
      <span className="text-xs text-muted-foreground">
        <DateFormat date={original.updatedAt} />
      </span>
    ),
  },
]

export function ComponentsShowcasePage({
  extraSections,
}: {
  extraSections?: ReactNode
}) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [switchOn, setSwitchOn] = useState(true)
  const [checked, setChecked] = useState(true)
  const [region, setRegion] = useState("eu-west")

  return (
    <ConsolePage width="base" title="Components">
      <SettingsCard
        title="Buttons & actions"
        description="Polaris-styled action buttons, sizes, loading indicators, and icon combos."
        headerAction={<BrandMark className="h-5" />}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Button>
            <PlusIcon data-icon="inline-start" />
            Primary
          </Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button tone="critical">Destructive</Button>
          <Button loading>Saving</Button>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toast.success("Toast notification fired")}
                />
              }
            >
              <BellIcon data-icon="inline-start" />
              Fire toast
            </TooltipTrigger>
            <TooltipContent>Triggers a Sonner toast notification</TooltipContent>
          </Tooltip>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDialogOpen(true)}
          >
            Open dialog
          </Button>
        </div>
      </SettingsCard>

      <SettingsCard
        title="Badges, status & formatting"
        description="Semantic badges, internationalized dates/numbers/lists, and clipboard copy."
      >
        <div className="grid gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="destructive">Critical</Badge>
            <SuperAdminBadge />
          </div>
          <div className="grid gap-2 rounded-element border border-border bg-muted/40 p-3 text-sm sm:grid-cols-3">
            <div>
              <div className="text-xs text-muted-foreground">DateFormat</div>
              <DateFormat date="2026-12-24T09:30:00Z" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">NumberFormat</div>
              <NumberFormat value={1284.5} numberStyle="currency" currency="EUR" />
            </div>
            <div>
              <div className="text-xs text-muted-foreground">ListFormat</div>
              <ListFormat>{["Console", "Demo", "Billing"]}</ListFormat>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-element border border-border px-3 py-2 font-mono text-xs">
            <span>https://demo.deployyy.com/api/graphql</span>
            <CopyButton
              text="https://demo.deployyy.com/api/graphql"
              label="GraphQL endpoint"
            />
          </div>
        </div>
      </SettingsCard>

      <SettingsCard
        title="Form controls"
        description="Inputs, selects, toggles, and checkboxes with Polaris field spacing."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="sc-name">Workspace name</FieldLabel>
            <Input id="sc-name" defaultValue="Deployyy Demo" />
            <FieldDescription>
              Displayed in breadcrumbs and team switchers.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="sc-region">Region</FieldLabel>
            <Select value={region} onValueChange={(v) => v && setRegion(v)}>
              <SelectTrigger id="sc-region">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="eu-west">EU West (Amsterdam)</SelectItem>
                <SelectItem value="eu-central">EU Central (Frankfurt)</SelectItem>
                <SelectItem value="us-east">US East (Virginia)</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <label className="flex items-center justify-between rounded-element border border-border px-3 py-2.5 text-sm">
            <span>Automatic failover</span>
            <Switch checked={switchOn} onCheckedChange={setSwitchOn} />
          </label>
          <label className="flex items-center gap-2.5 rounded-element border border-border px-3 py-2.5 text-sm">
            <Checkbox
              checked={checked}
              onCheckedChange={(v) => setChecked(Boolean(v))}
            />
            <span>Send weekly digest email</span>
          </label>
        </div>
      </SettingsCard>

      <SettingsCard
        title="Alerts & tabs"
        description="Inline banners and tabbed views."
      >
        <div className="grid gap-3">
          <Alert>
            <InfoIcon />
            <AlertTitle>Shared design system</AlertTitle>
            <AlertDescription>
              Every Deployyy SaaS app renders the exact same Polaris tokens and
              components from @deployyy/ui.
            </AlertDescription>
          </Alert>
          <Tabs defaultValue="overview">
            <TabsList>
              <TabsTab value="overview">Overview</TabsTab>
              <TabsTab value="loading">Loading states</TabsTab>
              <TabsTab value="empty">Empty state</TabsTab>
            </TabsList>
            <TabsContent value="overview" className="pt-3 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle2Icon className="size-4 text-emerald-600" />
                Zero duplicated CSS, zero styling drift between Console and
                ecosystem apps.
              </div>
            </TabsContent>
            <TabsContent value="loading" className="pt-3">
              <div className="flex items-center gap-4">
                <Spinner />
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-5 w-24" />
              </div>
            </TabsContent>
            <TabsContent value="empty" className="pt-3">
              <EmptyState
                graphic={<SparklesIcon aria-hidden />}
                heading="Nothing scheduled"
                subheading="Empty states guide users directly to the primary action."
              />
            </TabsContent>
          </Tabs>
        </div>
      </SettingsCard>

      <ActionList title="Action list">
        <ActionListRow
          icon={<DownloadIcon />}
          description="Demonstrates full-row Polaris interactive settings actions"
          onClick={() => toast.success("Export action triggered")}
        >
          Export sample configuration
        </ActionListRow>
        <ActionListRow
          icon={<Trash2Icon />}
          tone="critical"
          description="Critical tone highlights destructive operations"
          onClick={() => toast.error("Destructive action clicked (demo only)")}
        >
          Delete sample resource
        </ActionListRow>
      </ActionList>

      <SettingsCard
        title="DataTable"
        description="Polaris table with client search, sorting, and consistent row density."
      >
        <DataTable
          id="showcase-table"
          columns={SAMPLE_COLUMNS}
          data={SAMPLE_ROWS}
          getRowId={(r) => r.id}
          emptyLabel="No services"
        />
      </SettingsCard>

      {extraSections}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sample dialog</DialogTitle>
            <DialogDescription>
              Built on @base-ui/react Dialog with Polaris spacing and focus
              management.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Close
            </Button>
            <Button
              onClick={() => {
                setDialogOpen(false)
                toast.success("Confirmed")
              }}
            >
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ConsolePage>
  )
}
