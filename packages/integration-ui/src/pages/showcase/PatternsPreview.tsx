"use client"

import {
  CircleAlertIcon,
  CirclePlusIcon,
  Code2Icon,
  CpuIcon,
  FolderGitIcon,
  FolderIcon,
  GitBranchIcon,
  GlobeIcon,
  LayersIcon,
  LockIcon,
  PlusIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { useState } from "react"
import { useForm, useWatch } from "react-hook-form"

import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { Badge } from "@deployyy/ui/Badge"
import { Button } from "@deployyy/ui/Button"
import { Card, CardRow } from "@deployyy/ui/Card"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxSearch,
  ComboboxTrigger,
} from "@deployyy/ui/Combobox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogFormFooter,
  DialogHeader,
  DialogTitle,
} from "@deployyy/ui/Dialog"
import {
  DirectoryPicker,
  DirectoryPickerField,
  type DirectoryNode,
} from "@deployyy/ui/DirectoryPicker"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { ScrollArea } from "@deployyy/ui/ScrollArea"
import { SearchInput } from "@deployyy/ui/SearchInput"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@deployyy/ui/Select"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import {
  REPOSITORY_LIST,
  SECTION_HEAD,
  SECTION_HEADING,
  SourceCard,
  SourceGrid,
} from "@deployyy/ui/SourceCard"
import { StatusDot } from "@deployyy/ui/StatusDot"
import { ToggleGroup, ToggleGroupItem } from "@deployyy/ui/ToggleGroup"
import { CollapsibleFields } from "@deployyy/ui/form/CollapsibleFields"
import { InlinePills } from "@deployyy/ui/form/InlinePills"
import {
  SelectField,
  SwitchField,
  ToggleGroupField,
} from "@deployyy/ui/form/choiceFields"
import { FieldVariant } from "@deployyy/ui/form/fieldVariant"
import { SubmitButton } from "@deployyy/ui/form/formStatus"
import { PillListField, PillSelectField } from "@deployyy/ui/form/pillFields"
import {
  NumberField,
  TextareaField,
  TextField,
} from "@deployyy/ui/form/textFields"
import { toast } from "@deployyy/ui/lib/toast"

import { DetailLayout } from "../../shell/DetailLayout.tsx"
import { LocationPart, LocationPath } from "../../shell/LocationPath.tsx"
import { Drawer, DrawerBody, DrawerHeader } from "../../shell/Drawer.tsx"
import { MailInboxPattern } from "./MailInboxPattern.tsx"
import { Part } from "./Part.tsx"
import { UsageGraphsPattern } from "./UsageGraphsPattern.tsx"

const REGION_OPTIONS = [
  { value: "eu-west", label: "Amsterdam (eu-west)" },
  { value: "eu-central", label: "Frankfurt (eu-central)" },
]

const BRANCH_OPTIONS = [
  { value: "main", label: "main", icon: <GitBranchIcon /> },
  { value: "staging", label: "staging", icon: <GitBranchIcon /> },
  { value: "feat/billing-v2", label: "feat/billing-v2", icon: <GitBranchIcon /> },
]

const EXISTING_PROJECTS = [
  { value: "core-platform", label: "Core Platform" },
  { value: "website-relaunch", label: "Website Relaunch" },
  { value: "mobile-app-v2", label: "Mobile App v2" },
]

const COLOR_OPTIONS = [
  { value: "indigo", label: "Indigo" },
  { value: "emerald", label: "Emerald" },
  { value: "amber", label: "Amber" },
]

const TAG_OPTIONS = [
  { value: "q4", label: "q4" },
  { value: "launch", label: "launch" },
  { value: "platform", label: "platform" },
  { value: "design", label: "design" },
]

const STATUS_CHOICES = [
  { value: "published", label: "Published", description: "Visible to team" },
  { value: "draft", label: "Draft", description: "Only visible to editors" },
] as const

const SAMPLE_REPOS = [
  {
    nameWithOwner: "acme-labs/pulse-monorepo",
    owner: "acme-labs",
    name: "pulse-monorepo",
    private: true,
    pushedAgo: "12m ago",
  },
  {
    nameWithOwner: "acme-labs/storefront-next",
    owner: "acme-labs",
    name: "storefront-next",
    private: true,
    pushedAgo: "2h ago",
  },
  {
    nameWithOwner: "acme-labs/billing-worker",
    owner: "acme-labs",
    name: "billing-worker",
    private: false,
    pushedAgo: "Yesterday",
  },
  {
    nameWithOwner: "platform-ops/graphql-gateway",
    owner: "platform-ops",
    name: "graphql-gateway",
    private: true,
    pushedAgo: "3d ago",
  },
  {
    nameWithOwner: "platform-ops/docs-site",
    owner: "platform-ops",
    name: "docs-site",
    private: false,
    pushedAgo: "1w ago",
  },
] as const

const SAMPLE_SOURCES = [
  {
    id: "nextjs-saas",
    group: "apps",
    groupLabel: "Apps",
    heading: "Next.js SaaS App",
    summary:
      "Complete Next.js 16 application with Relay, shared authentication, team billing, and Postgres 18.",
    action: "Install Next.js",
    ready: true,
    icon: "globe" as const,
  },
  {
    id: "go-graphql",
    group: "apis",
    groupLabel: "APIs",
    heading: "Go GraphQL Service",
    summary:
      "High-throughput Go API with Relay connections, soft-delete mutations, and object storage uploads.",
    action: "Install Go API",
    ready: true,
    icon: "code" as const,
  },
  {
    id: "python-worker",
    group: "workers",
    groupLabel: "Workers",
    heading: "Python Batch Worker",
    summary:
      "Scheduled and event-driven background worker with structured metrics and queue retries.",
    action: "Install Worker",
    ready: false,
    icon: "cpu" as const,
  },
] as const

const SAMPLE_DIRECTORY_TREE: readonly DirectoryNode[] = [
  {
    path: "",
    name: "/",
    children: [
      {
        path: "apps",
        children: [
          { path: "apps/web" },
          { path: "apps/api" },
          { path: "apps/worker" },
        ],
      },
      {
        path: "packages",
        children: [
          { path: "packages/ui" },
          { path: "packages/relay" },
        ],
      },
      { path: "docs" },
    ],
  },
]

const DETECTED_APPS: Record<
  string,
  {
    name: string
    headline: string
    summary: string
    icon: "globe" | "code" | "cpu"
  }
> = {
  "": {
    name: "Next.js 16",
    headline: "Next.js Monorepo Root",
    summary: "Detected package.json workspace with Next.js 16 build pipeline.",
    icon: "globe",
  },
  "apps/web": {
    name: "Next.js 16",
    headline: "Next.js Web Frontend",
    summary:
      "Detected Next.js 16 app in apps/web with standalone server output.",
    icon: "globe",
  },
  "apps/api": {
    name: "Go 1.24",
    headline: "Go GraphQL API",
    summary: "Detected go.mod service in apps/api with GraphQL schema.",
    icon: "code",
  },
  "apps/worker": {
    name: "Node Worker",
    headline: "Background Queue Worker",
    summary: "Detected background job worker in apps/worker.",
    icon: "cpu",
  },
}

function SourceBadgeMark({ kind }: { kind: "globe" | "code" | "cpu" }) {
  const Icon =
    kind === "globe" ? GlobeIcon : kind === "code" ? Code2Icon : CpuIcon
  const accent =
    kind === "globe"
      ? "bg-primary/10 text-primary"
      : kind === "code"
        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400"
        : "bg-amber-500/12 text-amber-700 dark:text-amber-400"
  return (
    <span
      className={`flex size-12 items-center justify-center rounded-container ${accent}`}
    >
      <Icon className="size-6" aria-hidden />
    </span>
  )
}

function DetectedFolderBadge({ path }: { path: string }) {
  const detected = DETECTED_APPS[path]
  if (!detected) {
    return <span className="text-destructive">No application</span>
  }
  return <span className="text-muted-foreground">{detected.name}</span>
}

/**
 * Real-world Console composition patterns extracted directly from Deployyy Console:
 * 1. New project — Source picker (`NewSources` — `REPOSITORY_LIST` 3.5-row import card + `SourceGrid` of `SourceCard size="large"`)
 * 2. New project — Creation form (`AppCreationFields` + `ProjectChoice` + `SourceCard size="compact"` + `DirectoryPickerField`)
 * 3. Directory selector (`DirectoryPicker` & `DirectoryTree` — Classic `FOLDER_BUTTON` vs Pill `CHOSEN_PILL`)
 * 4. Detail editor (`RecipeDetails` + `DetailLayout` — 1040px 2-column layout, media strip above inline hero title/headline, sticky right rail)
 * 5. Overlay & Soft-Delete Undo pattern (Pill Dialog create, Split Drawer edit with DrawerHeader actions, confirmed soft-delete + Undo toast)
 */
export function PatternsPreview() {
  const [selectedSourceId, setSelectedSourceId] = useState<string>(
    SAMPLE_SOURCES[0].id
  )
  const [creationMode, setCreationMode] = useState<"import" | "template">(
    "import"
  )
  const [selectedRepo, setSelectedRepo] = useState<string>(
    SAMPLE_REPOS[0].nameWithOwner
  )

  return (
    <div className="flex flex-col gap-10">
      <NewProjectSourcesPattern
        onImportRepo={(repo) => {
          setSelectedRepo(repo)
          setCreationMode("import")
          toast.info(`Selected repository ${repo}`)
        }}
        onPickSource={(id, heading) => {
          setSelectedSourceId(id)
          setCreationMode("template")
          toast.info(`Selected template “${heading}”`)
        }}
      />
      <CreationFormPattern
        mode={creationMode}
        onModeChange={setCreationMode}
        repository={selectedRepo}
        sourceId={selectedSourceId}
      />
      <DirectorySelectorPattern />
      <UsageGraphsPattern />
      <MailInboxPattern />
      <DetailEditorPattern />
      <OverlayAndUndoPattern />
    </div>
  )
}

function NewProjectSourcesPattern({
  onImportRepo,
  onPickSource,
}: {
  onImportRepo: (repo: string) => void
  onPickSource: (id: string, heading: string) => void
}) {
  const [owner, setOwner] = useState("")
  const [search, setSearch] = useState("")
  const [group, setGroup] = useState("")

  const repos = SAMPLE_REPOS.filter((repo) => {
    if (owner && repo.owner !== owner) return false
    if (
      search.trim() &&
      !repo.nameWithOwner.toLowerCase().includes(search.trim().toLowerCase())
    ) {
      return false
    }
    return true
  })

  const sources = SAMPLE_SOURCES.filter(
    (source) => !group || source.group === group
  )

  return (
    <Part
      name="New project — Source picker (NewSources & SourceCard pattern)"
      use="max-w-(--container-sources) layout pairing a 3.5-row scrollable import Card (REPOSITORY_LIST) with a 3-column SourceGrid of elevated SourceCard size='large' cards"
    >
      <div className="grid w-full max-w-(--container-sources) gap-10">
        {/* Import Git repository — 3.5-row scrollable Card */}
        <section className="grid gap-3">
          <div className={SECTION_HEAD}>
            <h3 className={SECTION_HEADING}>Import Git repository</h3>
            <span className="text-sm text-muted-foreground">
              3.5-row height hints scrollability
            </span>
          </div>
          <div className="flex gap-2">
            <Select
              value={owner}
              onValueChange={(next) => setOwner(next ?? "")}
              items={[
                { value: "", label: "All accounts" },
                { value: "acme-labs", label: "acme-labs" },
                { value: "platform-ops", label: "platform-ops" },
              ]}
            >
              <SelectTrigger
                aria-label="Account"
                className="w-44 shrink-0 sm:w-56"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All accounts</SelectItem>
                <SelectItem value="acme-labs">acme-labs</SelectItem>
                <SelectItem value="platform-ops">platform-ops</SelectItem>
              </SelectContent>
            </Select>
            <SearchInput
              value={search}
              onValueChange={setSearch}
              aria-label="Search repositories"
              placeholder="Search"
            />
          </div>
          <Card className={REPOSITORY_LIST}>
            {repos.length ? (
              <ScrollArea className="max-h-none min-h-0 flex-1" viewportClassName="py-1">
                <ul aria-label="Repositories">
                  {repos.map((repo) => (
                    <CardRow
                      key={repo.nameWithOwner}
                      render={<li />}
                      className="gap-2 py-2"
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-1.5">
                        <span className="truncate">
                          {owner ? repo.name : repo.nameWithOwner}
                        </span>
                        {repo.private ? (
                          <LockIcon
                            aria-label="Private"
                            className="size-3.5 shrink-0 text-muted-foreground"
                          />
                        ) : null}
                        <span className="shrink-0 text-muted-foreground">
                          · {repo.pushedAgo}
                        </span>
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => onImportRepo(repo.nameWithOwner)}
                      >
                        Import
                      </Button>
                    </CardRow>
                  ))}
                </ul>
              </ScrollArea>
            ) : (
              <EmptyState
                graphic={<FolderGitIcon aria-hidden />}
                heading="No repositories"
                className="h-full"
              />
            )}
          </Card>
        </section>

        {/* SourceGrid + SourceCard size="large" */}
        <section className="grid gap-3">
          <div className={SECTION_HEAD}>
            <h3 className={SECTION_HEADING}>New project</h3>
            <Select
              value={group}
              onValueChange={(next) => setGroup(next ?? "")}
              items={[
                { value: "", label: "All groups" },
                { value: "apps", label: "Apps" },
                { value: "apis", label: "APIs" },
                { value: "workers", label: "Workers" },
              ]}
            >
              <SelectTrigger aria-label="Group" className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All groups</SelectItem>
                <SelectItem value="apps">Apps</SelectItem>
                <SelectItem value="apis">APIs</SelectItem>
                <SelectItem value="workers">Workers</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <SourceGrid title="New project">
            {sources.map((source) => (
              <SourceCard
                key={source.id}
                size="large"
                heading={source.heading}
                summary={source.summary}
                action={source.action}
                ready={source.ready}
                mark={<SourceBadgeMark kind={source.icon} />}
                onClick={
                  source.ready
                    ? () => onPickSource(source.id, source.heading)
                    : undefined
                }
              />
            ))}
          </SourceGrid>
        </section>
      </div>
    </Part>
  )
}

function CreationFormPattern({
  mode,
  onModeChange,
  repository,
  sourceId,
}: {
  mode: "import" | "template"
  onModeChange: (mode: "import" | "template") => void
  repository: string
  sourceId: string
}) {
  const [projectMode, setProjectMode] = useState<"new" | "link">("new")
  const form = useForm({
    defaultValues: {
      appSlug: "pulse-web",
      displayName: "Website Relaunch",
      existingProject: "core-platform",
      branch: "main",
      rootDirectory: "apps/web",
      region: "eu-west",
      replicas: 2,
      autoDeploy: true,
      buildArgs: ["NODE_ENV=production"],
    },
  })

  const rootDirectory = useWatch({
    control: form.control,
    name: "rootDirectory",
  })
  const detected = DETECTED_APPS[rootDirectory ?? ""]
  const activeTemplate =
    SAMPLE_SOURCES.find((item) => item.id === sourceId) ?? SAMPLE_SOURCES[0]

  const projectSegments = (
    <ToggleGroup
      aria-label="Project mode"
      value={[projectMode]}
      onValueChange={(next: string[]) => {
        if (next[0] === "new" || next[0] === "link") {
          setProjectMode(next[0])
        }
      }}
    >
      <ToggleGroupItem value="new">Create new</ToggleGroupItem>
      <ToggleGroupItem value="link">Link existing</ToggleGroupItem>
    </ToggleGroup>
  )

  return (
    <Part
      name="New project — Creation form (AppCreationFields & SourceCard compact)"
      use="width='small' (max-w-[49rem]) form with SourceCard size='compact', vertical primary identity fields, Project Create new / Link existing toggle, InlinePills with DirectoryPickerField, and pill CollapsibleFields"
    >
      <div className="grid max-w-[49rem] gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className={SECTION_HEADING}>
            {mode === "import"
              ? `Import Git repository ${repository}`
              : "New project"}
          </h3>
          <ToggleGroup
            aria-label="Creation flow mode"
            value={[mode]}
            onValueChange={(next: string[]) => {
              if (next[0] === "import" || next[0] === "template") {
                onModeChange(next[0])
              }
            }}
          >
            <ToggleGroupItem value="import">Import repository</ToggleGroupItem>
            <ToggleGroupItem value="template">From template</ToggleGroupItem>
          </ToggleGroup>
        </div>

        <form
          noValidate
          className="grid gap-4"
          onSubmit={form.handleSubmit((values) =>
            toast.success(
              projectMode === "new"
                ? `Created project “${values.displayName}” (${values.appSlug})`
                : `Added app “${values.appSlug}” to ${values.existingProject}`
            )
          )}
        >
          <SettingsCard>
            {mode === "template" ? (
              <SourceCard
                size="compact"
                heading={activeTemplate.heading}
                summary={activeTemplate.summary}
                mark={<SourceBadgeMark kind={activeTemplate.icon} />}
              />
            ) : null}

            <div className="grid gap-2" data-form-layout="vertical">
              {/* Two-column identity row: App name + Project (Create new / Link existing) */}
              <div className="grid items-end gap-x-4 gap-y-2 **:data-[slot=field-label]:min-h-7 sm:grid-cols-2">
                <TextField
                  control={form.control}
                  name="appSlug"
                  label="App name"
                  required
                  maxLength={32}
                  showCharacterCount
                />
                {projectMode === "new" ? (
                  <TextField
                    control={form.control}
                    name="displayName"
                    label="Project"
                    labelEnd={projectSegments}
                    required
                    maxLength={48}
                    showCharacterCount
                  />
                ) : (
                  <SelectField
                    control={form.control}
                    name="existingProject"
                    label="Project"
                    labelEnd={projectSegments}
                    options={EXISTING_PROJECTS}
                  />
                )}
              </div>

              {mode === "import" ? (
                <InlinePills>
                  <PillSelectField
                    control={form.control}
                    name="branch"
                    label="Main branch"
                    options={BRANCH_OPTIONS}
                    item="branch"
                  />
                  <DirectoryPickerField
                    control={form.control}
                    name="rootDirectory"
                    label="Root directory"
                    nodes={SAMPLE_DIRECTORY_TREE}
                    chosenEnd={<DetectedFolderBadge path={rootDirectory} />}
                    chosenBelow={
                      !detected ? (
                        <p className="pb-1 text-xs text-destructive">
                          Select a folder containing a package.json or go.mod
                        </p>
                      ) : null
                    }
                  />
                  <PillSelectField
                    control={form.control}
                    name="region"
                    label="Region"
                    options={REGION_OPTIONS}
                    item="region"
                  />
                </InlinePills>
              ) : (
                <InlinePills>
                  <PillSelectField
                    control={form.control}
                    name="region"
                    label="Region"
                    options={REGION_OPTIONS}
                    item="region"
                  />
                  <NumberField
                    control={form.control}
                    name="replicas"
                    label="Replicas"
                  />
                  <SwitchField
                    control={form.control}
                    name="autoDeploy"
                    label="Auto-deploy"
                  />
                </InlinePills>
              )}
            </div>
          </SettingsCard>

          {/* Detected application card (or destructive alert when chosen folder has no app) */}
          {mode === "import" ? (
            detected ? (
              <SettingsCard>
                <SourceCard
                  size="compact"
                  heading={detected.headline}
                  summary={detected.summary}
                  mark={<SourceBadgeMark kind={detected.icon} />}
                />
              </SettingsCard>
            ) : (
              <Alert variant="destructive">
                <CircleAlertIcon />
                <AlertTitle>No recipe found</AlertTitle>
                <AlertDescription>
                  Folder {rootDirectory || "/"} has no composer.json,
                  package.json, or go.mod
                </AlertDescription>
              </Alert>
            )
          ) : null}

          <FieldVariant value="pill">
            <CollapsibleFields title="Advanced build settings">
              <NumberField
                control={form.control}
                name="replicas"
                label="Replicas"
              />
              <SwitchField
                control={form.control}
                name="autoDeploy"
                label="Auto-deploy"
              />
              <PillListField
                control={form.control}
                name="buildArgs"
                label="Build arguments"
                item="argument"
              />
            </CollapsibleFields>
          </FieldVariant>

          <div className="flex justify-end">
            <SubmitButton control={form.control}>
              {projectMode === "new" ? "Create project" : "Add app"}
            </SubmitButton>
          </div>
        </form>
      </div>
    </Part>
  )
}

function DirectorySelectorPattern() {
  const [classicPath, setClassicPath] = useState("apps/api")
  const [pillPath, setPillPath] = useState("apps/web")

  return (
    <Part
      name="Directory selector (DirectoryPicker & DirectoryTree)"
      use="searchable Popover folder radio tree with expandable nodes, chosenEnd status badge, and automatic Classic (FOLDER_BUTTON) vs Pill (CHOSEN_PILL) trigger styling via FieldVariant"
    >
      <div className="grid max-w-[49rem] gap-4 sm:grid-cols-2">
        <SettingsCard title="Classic trigger">
          <div className="grid gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Root directory
            </span>
            <DirectoryPicker
              variant="classic"
              value={classicPath}
              onChange={setClassicPath}
              nodes={SAMPLE_DIRECTORY_TREE}
              chosenEnd={<DetectedFolderBadge path={classicPath} />}
            />
          </div>
        </SettingsCard>
        <SettingsCard title="Pill trigger (InlinePills / overlays)">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              Root directory
            </span>
            <DirectoryPicker
              variant="pill"
              value={pillPath}
              onChange={setPillPath}
              nodes={SAMPLE_DIRECTORY_TREE}
              chosenEnd={<DetectedFolderBadge path={pillPath} />}
            />
          </div>
        </SettingsCard>
      </div>
    </Part>
  )
}

function DetailEditorPattern() {
  const [title, setTitle] = useState("Q4 Product Launch")
  const [headline, setHeadline] = useState(
    "Coordinate launch assets, pricing page copy, and rollout checks"
  )
  const [description, setDescription] = useState(
    "Editable hero title and headline sit directly below the compact media strip, paired with a sticky right-hand metadata rail inside DetailLayout (max-w-1040px)."
  )
  const [status, setStatus] = useState<"published" | "draft">("published")
  const [tags, setTags] = useState<string[]>(["launch", "platform"])
  const [query, setQuery] = useState("")

  const chosen = tags.flatMap(
    (t) => TAG_OPTIONS.find((o) => o.value === t) ?? []
  )

  return (
    <Part
      name="Detail editor (Recipe Detail pattern)"
      use="DetailLayout centers at 1040px max-width with media tiles above inline hero fields and a sticky right-hand metadata rail (never full-width)"
    >
      <div className="rounded-container border border-border-secondary bg-background/60 p-6">
        <DetailLayout
          asideLabel="Metadata preview"
          main={
            <div className="flex min-w-0 flex-col gap-5">
              {/* Media strip ABOVE title & headline — exact Console RecipeDetails layout */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => toast.info("Icon upload clicked")}
                  className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-container border border-dashed border-border bg-secondary/75 text-muted-foreground transition-colors hover:bg-secondary"
                >
                  <PlusIcon className="size-4" aria-hidden />
                  <span className="text-[11px] leading-none font-medium">
                    Icon
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => toast.info("Banner upload clicked")}
                  className="flex h-20 w-44 flex-col items-center justify-center gap-1 rounded-container border border-dashed border-border bg-secondary/75 text-muted-foreground transition-colors hover:bg-secondary"
                >
                  <PlusIcon className="size-4" aria-hidden />
                  <span className="text-[11px] leading-none font-medium">
                    Cover image
                  </span>
                </button>
              </div>

              <div className="flex min-w-0 flex-col gap-3">
                <div className="flex flex-col gap-0.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Display name
                    <span className="ml-0.5 text-critical" aria-hidden>
                      *
                    </span>
                  </label>
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="-mx-2 w-[calc(100%+1rem)] rounded-element bg-transparent px-2 py-1 font-heading text-2xl font-semibold tracking-tight text-foreground transition-colors outline-none hover:bg-card/80 focus-visible:bg-card focus-visible:shadow-input-focus"
                  />
                </div>
                <div className="flex flex-col gap-0.5">
                  <label className="text-xs font-medium text-muted-foreground">
                    Headline
                  </label>
                  <input
                    value={headline}
                    onChange={(e) => setHeadline(e.target.value)}
                    className="-mx-2 w-[calc(100%+1rem)] rounded-element bg-transparent px-2 py-1 text-sm text-foreground transition-colors outline-none hover:bg-card/80 focus-visible:bg-card focus-visible:shadow-input-focus"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-muted-foreground">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="field-sizing-content min-h-20 w-full resize-none rounded-container bg-card px-3.5 py-2.5 text-sm leading-relaxed text-foreground shadow-container outline-none focus-visible:shadow-input-focus"
                />
              </div>
            </div>
          }
          aside={
            <div className="flex min-w-0 flex-col divide-y divide-border-secondary">
              <div className="flex flex-col gap-2 pb-4">
                <Select
                  value={status}
                  onValueChange={(next) => {
                    if (next === "published" || next === "draft") {
                      setStatus(next)
                    }
                  }}
                  items={STATUS_CHOICES}
                >
                  <SelectTrigger className="-mx-2 h-8 w-fit border-0 bg-transparent px-2 shadow-none hover:bg-accent">
                    <SelectValue>
                      <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <StatusDot
                          tone={status === "published" ? "success" : "neutral"}
                          className="size-1.5 outline-1"
                        />
                        {status === "published" ? "Published" : "Draft"}
                      </span>
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent align="start" className="w-56">
                    {STATUS_CHOICES.map((choice) => (
                      <SelectItem key={choice.value} value={choice.value}>
                        <span className="flex items-center gap-2">
                          <StatusDot
                            tone={
                              choice.value === "published"
                                ? "success"
                                : "neutral"
                            }
                            className="size-1.5 outline-1"
                          />
                          <span className="flex flex-col">
                            <span>{choice.label}</span>
                            <span className="text-xs text-muted-foreground">
                              {choice.description}
                            </span>
                          </span>
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-xs text-muted-foreground">
                  Version 4 · Updated just now
                </span>
              </div>

              <dl className="flex flex-col gap-2.5 py-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Location</dt>
                  <dd className="min-w-0">
                    <LocationPath>
                      <LocationPart
                        label="Core Platform"
                        icon={
                          <span className="size-2 rounded-full bg-indigo-500" />
                        }
                      />
                    </LocationPath>
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Slug</dt>
                  <dd className="truncate font-mono text-xs text-foreground">
                    q4-launch
                  </dd>
                </div>
              </dl>

              <div className="flex flex-col gap-2.5 pt-4">
                <Combobox
                  multiple
                  items={TAG_OPTIONS}
                  value={chosen}
                  onValueChange={(selected) =>
                    setTags(selected.map((o) => o.value))
                  }
                  inputValue={query}
                  onInputValueChange={setQuery}
                  itemToStringLabel={(option) => option.label}
                  isItemEqualToValue={(a, b) => a.value === b.value}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground">
                      Tags
                    </span>
                    <ComboboxTrigger
                      aria-label="Add tag"
                      className="flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground"
                    >
                      <CirclePlusIcon className="size-4" />
                    </ComboboxTrigger>
                  </div>
                  <ComboboxContent
                    align="end"
                    className="min-w-52 p-0"
                    disableAnchorTracking
                  >
                    <ComboboxSearch
                      placeholder="Search tags"
                      autoFocus
                      items={TAG_OPTIONS.length}
                    />
                    <ComboboxEmpty className="py-3">No match</ComboboxEmpty>
                    <ComboboxList className="p-1">
                      {(option: (typeof TAG_OPTIONS)[number]) => (
                        <ComboboxItem
                          key={option.value}
                          value={option}
                          indicator="checkbox"
                        >
                          {option.label}
                        </ComboboxItem>
                      )}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>

                <div className="flex flex-wrap gap-1.5">
                  {chosen.map((option) => (
                    <span
                      key={option.value}
                      className="inline-flex items-center gap-1 rounded-element bg-secondary px-2 py-0.5 text-xs font-medium text-foreground"
                    >
                      <span>{option.label}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${option.label}`}
                        onClick={() =>
                          setTags((prev) =>
                            prev.filter((item) => item !== option.value)
                          )
                        }
                        className="-mr-0.5 flex size-3.5 items-center justify-center rounded-full text-muted-foreground hover:text-foreground"
                      >
                        <XIcon className="size-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          }
        />
      </div>
    </Part>
  )
}

function OverlayAndUndoPattern() {
  const [createOpen, setCreateOpen] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const createForm = useForm({
    defaultValues: { name: "", description: "", color: "indigo" },
  })
  const editForm = useForm({
    defaultValues: {
      name: "Core Platform",
      description: "Shared auth, billing, and data pipeline services",
      color: "emerald",
    },
  })

  return (
    <Part
      name="3-tier overlay hierarchy & soft-delete Undo"
      use="Small creates & confirmations use Dialog + Pill fields; standard edits use a Split Drawer with actions in DrawerHeader; every delete requires confirmation and offers Toast Undo"
    >
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            createForm.reset({ name: "", description: "", color: "indigo" })
            setCreateOpen(true)
          }}
        >
          <PlusIcon data-icon="inline-start" />
          1. Pill create dialog
        </Button>
        <Button variant="secondary" onClick={() => setDrawerOpen(true)}>
          <LayersIcon data-icon="inline-start" />
          2. Split edit drawer
        </Button>
        <Button
          variant="outline"
          tone="critical"
          onClick={() => setConfirmOpen(true)}
        >
          <Trash2Icon data-icon="inline-start" />
          3. Confirmed delete + Undo
        </Button>
      </div>

      {/* Tier 1: Small Create Dialog with Pill Form */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle icon={FolderIcon}>Add project</DialogTitle>
          </DialogHeader>
          <FieldVariant value="pill">
            <form
              noValidate
              className="grid gap-2"
              onSubmit={createForm.handleSubmit((values) => {
                setCreateOpen(false)
                toast.success(`Created ${values.name || "project"}`)
              })}
            >
              <TextField
                control={createForm.control}
                name="name"
                label="Name"
                placeholder="Website Relaunch"
                autoFocus
                required
              />
              <TextareaField
                control={createForm.control}
                name="description"
                label="Description"
                placeholder="Goals or scope"
                rows={2}
              />
              <ToggleGroupField
                control={createForm.control}
                name="color"
                label="Color"
                options={COLOR_OPTIONS}
              />
              <DialogFormFooter
                form={createForm}
                submit={
                  <SubmitButton control={createForm.control}>
                    Add project
                  </SubmitButton>
                }
              />
            </form>
          </FieldVariant>
        </DialogContent>
      </Dialog>

      {/* Tier 2: Standard Edit Split Drawer */}
      <Drawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        label="Edit Core Platform"
        size="small"
      >
        <DrawerHeader>
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2">
              <span className="truncate">Core Platform</span>
              <Badge variant="secondary">3 items</Badge>
            </span>
            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="outline"
                tone="critical"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2Icon data-icon="inline-start" />
                Delete
              </Button>
              <Button
                onClick={() => {
                  setDrawerOpen(false)
                  toast.success("Saved Core Platform")
                }}
              >
                Save
              </Button>
            </div>
          </div>
        </DrawerHeader>
        <DrawerBody>
          <FieldVariant value="pill">
            <form className="grid gap-2" onSubmit={(e) => e.preventDefault()}>
              <TextField
                control={editForm.control}
                name="name"
                label="Name"
                required
              />
              <TextareaField
                control={editForm.control}
                name="description"
                label="Description"
                rows={3}
              />
              <ToggleGroupField
                control={editForm.control}
                name="color"
                label="Color"
                options={COLOR_OPTIONS}
              />
            </form>
          </FieldVariant>
        </DrawerBody>
      </Drawer>

      {/* Tier 3: Mandatory Confirmation Dialog + Soft Delete Toast Undo */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle icon={Trash2Icon}>Delete Core Platform</DialogTitle>
            <DialogDescription>
              Marks the record deleted (`deleted_at = now()`) so it can be
              immediately restored via Undo.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button
              tone="critical"
              onClick={() => {
                setConfirmOpen(false)
                setDrawerOpen(false)
                toast.success("Deleted Core Platform", {
                  action: (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => toast.info("Restored Core Platform")}
                    >
                      Undo
                    </Button>
                  ),
                })
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Part>
  )
}
