"use client"

import { useContext, useEffect, useState, type ReactNode } from "react"
import { useForm } from "react-hook-form"
import { BoxIcon, GlobeIcon, ServerIcon } from "lucide-react"

import {
  DirectoryPickerField,
  type DirectoryNode,
} from "@deployyy/ui/DirectoryPicker"
import { MarkdownInline } from "@deployyy/ui/MarkdownInline"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import {
  CheckboxField,
  CheckboxGroupField,
  ComboboxField,
  MultiComboboxField,
  RadioGroupField,
  SelectField,
  SliderField,
  SwitchField,
  TileChoiceField,
  ToggleGroupField,
} from "@deployyy/ui/form/choiceFields"
import { FieldInline, FieldVariant } from "@deployyy/ui/form/fieldVariant"
import { InlinePills } from "@deployyy/ui/form/InlinePills"
import {
  ON_OFF,
  OverrideBooleanField,
  OverrideSelectField,
} from "@deployyy/ui/form/OverrideSelectField"
import {
  PillField,
  PillListField,
  PillSelectField,
} from "@deployyy/ui/form/pillFields"
import { TemplateTextareaField } from "@deployyy/ui/form/TemplateTextareaField"
import {
  EmailField,
  NumberField,
  PasswordField,
  TextareaField,
  TextField,
} from "@deployyy/ui/form/textFields"
import { ToggleGroup, ToggleGroupItem } from "@deployyy/ui/ToggleGroup"

const NAMES = [
  { name: "APP_ORIGIN" },
  { name: "API_URL" },
  { name: "MEDIA_BUCKET" },
]

const OPTIONS = [
  { value: "web", label: "Web", description: "The storefront" },
  { value: "api", label: "API", description: "Serves `/graphql`" },
  { value: "worker", label: "Worker" },
]

const DIRECTORIES: readonly DirectoryNode[] = [
  {
    path: "",
    name: "/",
    children: [
      {
        path: "apps",
        children: [{ path: "apps/web" }, { path: "apps/api" }],
      },
      { path: "packages", children: [{ path: "packages/ui" }] },
    ],
  },
]

const VALUES = {
  textEmpty: "",
  text: "worker-cron",
  textError: "Worker Cron",
  textDisabled: "app-web",
  textReadOnly: "app-web",
  email: "ops@example.com",
  cost: "8.44",
  keep: 14,
  costEmpty: "",
  number: 8080,
  numberEmpty: null,
  template: "/${API_URL}/v1",
  listEmpty: [],
  listOne: ["sh"],
  list: ["sh", "/platform/bin/cron", "--verbose"],
  listError: ["", "run"],
  listReadOnly: ["node", "server.js"],
  notesEmpty: "",
  notes:
    "Runs the scheduled background jobs each minute. The jobs read the database and the queue.",
  notesError: "x".repeat(20),
  selectEmpty: null,
  overrideEmpty: null,
  override: "off",
  overrideFollows: null,
  overrideChosen: false,
  overrideUnknown: null,
  select: "api",
  selectFree: null,
  directory: "apps/web",
  directoryRoot: "",
  tags: ["web"],
  tagsEmpty: [],
  password: "",
  storedPassword: "",
  phases: ["web"],
  terms: false,
  plan: "web",
  product: "web",
  alerts: true,
  alertsOff: false,
  apps: ["web"],
  app: "web",
  toggle: "web",
  capacity: 40,
}

export type Variant = "classic" | "pill"

const VARIANT_LABELS = { classic: "Classic", pill: "Pill", inline: "Inline" }

/** The segments that switch a preview between the field variants of `options`. */
export function VariantToggle<V extends keyof typeof VARIANT_LABELS>({
  value,
  onValue,
  options,
}: {
  value: V
  onValue: (value: V) => void
  options: readonly V[]
}) {
  return (
    <ToggleGroup
      aria-label="Field variant"
      value={[value]}
      onValueChange={(next: string[]) => {
        const option = options.find((item) => item === next[0])
        if (option) onValue(option)
      }}
    >
      {options.map((option) => (
        <ToggleGroupItem key={option} value={option}>
          {VARIANT_LABELS[option]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}

/** One kind of input: a card with a field row per state, or with the states as `InlinePills`. */
function Kind({ title, children }: { title: string; children: ReactNode }) {
  const inline = useContext(FieldInline)
  return (
    <SettingsCard title={title}>
      {inline ? <InlinePills>{children}</InlinePills> : children}
    </SettingsCard>
  )
}

/**
 * Each input of `@deployyy/ui/form` in Classic, Pill, or Inline variant, with the
 * states empty, filled, several, error, disabled, and read-only.
 */
export function InputVariantsPreview() {
  const [variant, setVariant] = useState<Variant | "inline">("pill")
  const pill = variant !== "classic"
  const { control: c, setError } = useForm<Record<string, unknown>>({
    defaultValues: VALUES,
  })
  useEffect(() => {
    for (const name of ["textError", "listError", "notesError"] as const) {
      setError(name, { message: "Enter a value without spaces" })
    }
  }, [setError])

  return (
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid gap-1">
          <h2 className="font-medium">Input variants</h2>
          <p className="text-muted-foreground">
            <MarkdownInline source="Descriptions render as Markdown: `code`, **bold** and [links](https://deployyy.com)" />
          </p>
        </div>
        <VariantToggle
          value={variant}
          onValue={setVariant}
          options={["classic", "pill", "inline"]}
        />
      </div>
      <FieldVariant value={pill ? "pill" : "classic"}>
        <FieldInline value={variant === "inline"}>
          <Kind title="Text">
            {pill ? (
              <>
                <PillField control={c} name="textEmpty" label="Empty" />
                <PillField
                  control={c}
                  name="text"
                  label="Filled"
                  description="Name of the process, such as `worker-cron`"
                />
                <PillField control={c} name="textError" label="Error" />
                <PillField
                  control={c}
                  name="textDisabled"
                  label="Disabled"
                  disabled
                />
                <PillField
                  control={c}
                  name="textReadOnly"
                  label="Read-only"
                  readOnly
                />
              </>
            ) : (
              <>
                <TextField control={c} name="textEmpty" label="Empty" />
                <TextField
                  control={c}
                  name="text"
                  label="Filled"
                  description="Name of the process, such as `worker-cron`"
                />
                <EmailField
                  control={c}
                  name="email"
                  label="Email"
                  description="Receives operational alerts"
                />
                <TextField control={c} name="textError" label="Error" />
                <TextField
                  control={c}
                  name="textDisabled"
                  label="Disabled"
                  disabled
                />
                <TextField
                  control={c}
                  name="textReadOnly"
                  label="Read-only"
                  readOnly
                />
              </>
            )}
          </Kind>
          <Kind title="Prefix and suffix">
            <TextField
              control={c}
              name="costEmpty"
              label="Budget"
              prefix="€"
              inputMode="decimal"
            />
            <TextField
              control={c}
              name="cost"
              label="Cost per hour"
              prefix="€"
              inputMode="decimal"
            />
            <NumberField control={c} name="keep" label="Keep" suffix="days" />
          </Kind>
          <Kind title="Number">
            {pill ? (
              <>
                <PillField
                  control={c}
                  name="numberEmpty"
                  label="Empty"
                  kind="number"
                />
                <PillField
                  control={c}
                  name="number"
                  label="Port"
                  kind="number"
                />
              </>
            ) : (
              <>
                <NumberField control={c} name="numberEmpty" label="Empty" />
                <NumberField control={c} name="number" label="Port" />
              </>
            )}
          </Kind>
          <Kind title="Template">
            {pill ? (
              <PillField
                control={c}
                name="template"
                label="Mount"
                kind="template"
                names={NAMES}
              />
            ) : (
              <TemplateTextareaField
                control={c}
                name="template"
                label="Mount"
                names={NAMES}
                rows={1}
              />
            )}
          </Kind>
          <Kind title="List of text">
            <PillListField
              control={c}
              name="listEmpty"
              label="Empty"
              item="argument"
            />
            <PillListField
              control={c}
              name="listOne"
              label="One value"
              item="argument"
            />
            <PillListField
              control={c}
              name="list"
              label="Several"
              item="argument"
            />
            <PillListField
              control={c}
              name="listError"
              label="Error"
              item="argument"
            />
            <PillListField
              control={c}
              name="listReadOnly"
              label="Read-only"
              item="argument"
              readOnly
            />
          </Kind>
          <Kind title="Textarea">
            <TextareaField
              control={c}
              name="notesEmpty"
              label="Empty"
              pill={pill}
            />
            <TextareaField
              control={c}
              name="notes"
              label="Filled"
              pill={pill}
            />
            <TextareaField
              control={c}
              name="notesError"
              label="Error"
              pill={pill}
            />
            <TextareaField
              control={c}
              name="notes"
              label="Read-only"
              readOnly
              pill={pill}
            />
          </Kind>
          <Kind title="Select">
            {pill ? (
              <>
                <PillSelectField
                  control={c}
                  name="selectEmpty"
                  label="Empty"
                  options={OPTIONS}
                  item="process"
                />
                <PillSelectField
                  control={c}
                  name="select"
                  label="Chosen"
                  options={OPTIONS}
                  item="process"
                />
                <PillSelectField
                  control={c}
                  name="selectFree"
                  label="Free value"
                  options={OPTIONS}
                  item="process"
                  create
                />
              </>
            ) : (
              <>
                <SelectField
                  control={c}
                  name="selectEmpty"
                  label="Empty"
                  options={OPTIONS}
                />
                <ComboboxField
                  control={c}
                  name="select"
                  label="Chosen"
                  options={OPTIONS}
                />
              </>
            )}
          </Kind>
          <Kind title="Override of a default">
            <OverrideSelectField
              control={c}
              name="overrideEmpty"
              label="Default"
              placeholder="Default"
              options={ON_OFF}
            />
            <OverrideSelectField
              control={c}
              name="override"
              label="Override"
              placeholder="Default"
              options={ON_OFF}
            />
            <OverrideBooleanField
              control={c}
              name="overrideFollows"
              label="Follows On"
              inherited
            />
            <OverrideBooleanField
              control={c}
              name="overrideChosen"
              label="Chosen Off"
              inherited
            />
            <OverrideBooleanField
              control={c}
              name="overrideUnknown"
              label="No default"
              inherited={null}
            />
          </Kind>
          <Kind title="Multiple select">
            <MultiComboboxField
              control={c}
              name="tagsEmpty"
              label="Empty"
              options={OPTIONS}
            />
            <MultiComboboxField
              control={c}
              name="tags"
              label="Chosen"
              options={OPTIONS}
            />
            <MultiComboboxField
              control={c}
              name="tagsEmpty"
              label="Read-only"
              placeholder="All"
              disabled
              options={OPTIONS}
            />
          </Kind>
          <Kind title="Directory">
            <DirectoryPickerField
              control={c}
              name="directoryRoot"
              label="Root"
              nodes={DIRECTORIES}
            />
            <DirectoryPickerField
              control={c}
              name="directory"
              label="Chosen"
              nodes={DIRECTORIES}
              chosenEnd={
                <span className="text-muted-foreground">Next.js 16</span>
              }
            />
          </Kind>
          <Kind title="Password">
            <PasswordField
              control={c}
              name="password"
              label="Password"
              autoComplete="new-password"
              pill={pill}
            />
            {pill ? (
              <PasswordField
                control={c}
                name="storedPassword"
                label="Stored"
                autoComplete="new-password"
                pill
                stored
              />
            ) : null}
          </Kind>
          <Kind title="True or false">
            <SwitchField
              control={c}
              name="alerts"
              label="On"
              pill={variant === "pill"}
            />
            <SwitchField
              control={c}
              name="alertsOff"
              label="Off"
              pill={variant === "pill"}
            />
          </Kind>
          <Kind title="Choices">
            {pill ? (
              <>
                <SwitchField
                  control={c}
                  name="terms"
                  label="Checkbox"
                  pill={variant === "pill"}
                />
                <MultiComboboxField
                  control={c}
                  name="apps"
                  label="Apps"
                  options={OPTIONS}
                />
                <PillSelectField
                  control={c}
                  name="app"
                  label="App"
                  options={OPTIONS}
                  item="app"
                />
                <ToggleGroupField
                  control={c}
                  name="toggle"
                  label="App"
                  options={OPTIONS}
                />
                <PillField
                  control={c}
                  name="capacity"
                  label="Capacity"
                  kind="number"
                />
              </>
            ) : (
              <>
                <CheckboxField control={c} name="terms" label="Checkbox" />
                <CheckboxGroupField
                  control={c}
                  name="apps"
                  label="Apps"
                  options={OPTIONS}
                />
                <RadioGroupField
                  control={c}
                  name="app"
                  label="App"
                  options={OPTIONS}
                />
                <ToggleGroupField
                  control={c}
                  name="toggle"
                  label="App"
                  options={OPTIONS}
                />
                <SliderField
                  control={c}
                  name="capacity"
                  label="Capacity"
                  min={0}
                  max={100}
                />
                <TileChoiceField
                  control={c}
                  name="product"
                  label="Tile choices"
                  options={[
                    { value: "web", label: "Web", icon: <GlobeIcon /> },
                    { value: "api", label: "API", icon: <ServerIcon /> },
                    { value: "worker", label: "Worker", icon: <BoxIcon /> },
                  ]}
                />
              </>
            )}
          </Kind>
        </FieldInline>
      </FieldVariant>
    </section>
  )
}
