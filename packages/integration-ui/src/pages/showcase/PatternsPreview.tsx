"use client"

import {
  CirclePlusIcon,
  FolderIcon,
  LayersIcon,
  PlusIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"

import { Badge } from "@deployyy/ui/Badge"
import { Button } from "@deployyy/ui/Button"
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@deployyy/ui/Select"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import { StatusDot } from "@deployyy/ui/StatusDot"
import { CollapsibleFields } from "@deployyy/ui/form/CollapsibleFields"
import { InlinePills } from "@deployyy/ui/form/InlinePills"
import { SwitchField, ToggleGroupField } from "@deployyy/ui/form/choiceFields"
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
import { Part } from "./Part.tsx"

const REGION_OPTIONS = [
  { value: "eu-west", label: "Amsterdam (eu-west)" },
  { value: "eu-central", label: "Frankfurt (eu-central)" },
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

/**
 * Real-world Console composition patterns extracted directly from Deployyy Console:
 * 1. Creation Form pattern (`NewProject` — `width="small"`, `SettingsCard`, `showCharacterCount`, `InlinePills`, `CollapsibleFields`)
 * 2. Detail Editor pattern (`RecipeDetails` + `DetailLayout` — 1040px 2-column layout, media strip above inline hero title/headline, sticky right rail)
 * 3. Overlay & Soft-Delete Undo pattern (Pill Dialog create, Split Drawer edit with DrawerHeader actions, confirmed soft-delete + Undo toast)
 */
export function PatternsPreview() {
  return (
    <div className="flex flex-col gap-10">
      <CreationFormPattern />
      <DetailEditorPattern />
      <OverlayAndUndoPattern />
    </div>
  )
}

function CreationFormPattern() {
  const form = useForm({
    defaultValues: {
      displayName: "Website Relaunch",
      slug: "website-relaunch",
      region: "eu-west",
      replicas: 2,
      autoDeploy: true,
      branch: "main",
      buildArgs: ["NODE_ENV=production"],
    },
  })

  return (
    <Part
      name="Creation form (New Project pattern)"
      use="centered small-width SettingsCard with Classic primary identity field, InlinePills for compact secondary options, and CollapsibleFields for advanced settings"
    >
      <div className="max-w-[49rem]">
        <form
          noValidate
          className="grid gap-4"
          onSubmit={form.handleSubmit((values) =>
            toast.success(`Created project “${values.displayName}”`)
          )}
        >
          <SettingsCard
            title="Project"
            description="Primary identity uses a Classic TextField with character count; secondary defaults collapse cleanly into inline pills."
            action={
              <SubmitButton control={form.control} size="sm">
                Create project
              </SubmitButton>
            }
          >
            <TextField
              control={form.control}
              name="displayName"
              label="Project"
              required
              maxLength={48}
              showCharacterCount
            />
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
          </SettingsCard>

          <CollapsibleFields title="Advanced build settings">
            <TextField
              control={form.control}
              name="branch"
              label="Default branch"
            />
            <PillListField
              control={form.control}
              name="buildArgs"
              label="Build arguments"
              item="argument"
            />
          </CollapsibleFields>
        </form>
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
            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                size="xs"
                variant="outline"
                tone="critical"
                onClick={() => setConfirmOpen(true)}
              >
                <Trash2Icon data-icon="inline-start" />
                Delete
              </Button>
              <Button
                size="xs"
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
