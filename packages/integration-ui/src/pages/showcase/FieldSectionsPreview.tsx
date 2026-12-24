"use client"

import { useForm, useWatch, type Control } from "react-hook-form"

import { Button } from "@deployyy/ui/Button"
import { Card, CardSection } from "@deployyy/ui/Card"
import { CollapsibleFields } from "@deployyy/ui/form/CollapsibleFields"
import { InlinePills } from "@deployyy/ui/form/InlinePills"
import { SwitchField } from "@deployyy/ui/form/choiceFields"
import { PillListField, PillSelectField } from "@deployyy/ui/form/pillFields"
import { NumberField, TextField } from "@deployyy/ui/form/textFields"

const STORES = [
  { value: "s3", label: "Object storage" },
  { value: "disk", label: "Disk" },
]

const PROCESSES = [
  { value: "web", label: "Web" },
  { value: "worker", label: "Worker" },
  { value: "cron", label: "Cron" },
]

const DEFAULTS = {
  budget: "400",
  alert: "320",
  cap: "",
  mailOwners: true,
  backups: true,
  keep: 14,
  time: "",
  store: "s3",
  mail: false,
  smtpHost: "",
  command: ["node", "dist/worker.js", "--concurrency=4"],
  port: "8080",
  process: "worker",
  health: "",
  cdn: false,
}

/**
 * A card of titled sections with a main field and `InlinePills` below it, a section
 * that a switch in its title turns on, and `CollapsibleFields` closed and open.
 */
export function FieldSectionsPreview() {
  const { control } = useForm({ defaultValues: DEFAULTS })
  const backups = useWatch({ control, name: "backups" })
  const mail = useWatch({ control, name: "mail" })
  return (
    <section className="grid gap-4">
      <h2 className="font-medium">Card sections</h2>
      <Card>
        <CardSection title="Budget">
          <TextField
            control={control}
            name="budget"
            label="Monthly budget"
            prefix="€"
            inputMode="decimal"
          />
          <InlinePills>
            <TextField
              control={control}
              name="alert"
              label="Alert at"
              prefix="€"
              inputMode="decimal"
            />
            <TextField
              control={control}
              name="cap"
              label="Hard cap"
              prefix="€"
              inputMode="decimal"
            />
            <SwitchField
              control={control}
              name="mailOwners"
              label="Mail owners"
            />
          </InlinePills>
        </CardSection>
        <CardSection
          title="Backups"
          action={
            <SwitchField
              control={control}
              name="backups"
              label="Backups"
              bare
            />
          }
        >
          {backups ? (
            <InlinePills>
              <NumberField
                control={control}
                name="keep"
                label="Keep"
                suffix="days"
              />
              <TextField control={control} name="time" label="Time" />
              <PillSelectField
                control={control}
                name="store"
                label="Store"
                options={STORES}
                item="store"
              />
            </InlinePills>
          ) : null}
        </CardSection>
        <CardSection
          title="Outbound mail"
          action={
            <SwitchField
              control={control}
              name="mail"
              label="Outbound mail"
              bare
            />
          }
        >
          {mail ? (
            <InlinePills>
              <TextField control={control} name="smtpHost" label="SMTP host" />
            </InlinePills>
          ) : null}
        </CardSection>
      </Card>
      <h2 className="font-medium">Collapsible fields</h2>
      <CollapsibleFields
        title="Process"
        action={
          <Button type="button" variant="ghost">
            View all
          </Button>
        }
      >
        <FieldRows control={control} />
      </CollapsibleFields>
      <CollapsibleFields title="Process" defaultOpen>
        <FieldRows control={control} />
      </CollapsibleFields>
    </section>
  )
}

function FieldRows({ control }: { control: Control<typeof DEFAULTS> }) {
  return (
    <>
      <PillListField
        control={control}
        name="command"
        label="Command"
        item="argument"
      />
      <TextField control={control} name="port" label="Port" />
      <PillSelectField
        control={control}
        name="process"
        label="Process"
        options={PROCESSES}
        item="process"
      />
      <TextField control={control} name="health" label="Health path" />
      <SwitchField control={control} name="cdn" label="CDN" />
    </>
  )
}
