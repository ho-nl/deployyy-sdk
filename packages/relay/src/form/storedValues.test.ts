import assert from "node:assert/strict"
import { test } from "node:test"

import { createFormControl, type DefaultValues, type FieldValues } from "react-hook-form"

import { sameValue, storedValues } from "./storedValues.ts"

type Values = {
  name: string
  amount: number | null
  note: string | null
  rows: { host: string; allow: string }[]
  settings: Record<string, unknown>
}

const STORED: Values = {
  name: "shop",
  amount: 10,
  note: null,
  rows: [
    { host: "a.example.com", allow: "" },
    { host: "b.example.com", allow: "" },
  ],
  settings: { php: { memory: "512M" }, cron: true },
}

function pageForm<V extends FieldValues>(stored: V & DefaultValues<V>) {
  const form = createFormControl<V>({ defaultValues: stored })
  // A reset mounts the form as the first render of `useForm()` does: `setValue()` then writes the form values.
  form.reset(stored)
  return { form, values: storedValues(form, stored) }
}

test("sameValue treats empty values as one value and a number as its text", () => {
  assert.ok(sameValue("", null))
  assert.ok(sameValue(undefined, ""))
  assert.ok(sameValue([], null))
  assert.ok(sameValue({ a: "", b: null }, {}))
  assert.ok(sameValue(10, "10"))
  assert.ok(sameValue({ a: [1, "x"] }, { a: ["1", "x"] }))
  assert.ok(!sameValue(0, null))
  assert.ok(!sameValue(false, null))
  assert.ok(!sameValue("10 ", "10"))
  assert.ok(!sameValue([1], [1, 2]))
})

test("a value typed and typed back is no change, for each kind of field", () => {
  const { form, values } = pageForm(STORED)
  const edits: [string, () => void, () => void][] = [
    ["text", () => form.setValue("name", "shop2"), () => form.setValue("name", "shop")],
    ["number", () => form.setValue("amount", 11), () => form.setValue("amount", 10)],
    ["null text", () => form.setValue("note", "x"), () => form.setValue("note", "")],
    [
      "list row",
      () => form.setValue("rows.1.host", "c.example.com"),
      () => form.setValue("rows.1.host", "b.example.com"),
    ],
    [
      "nested object",
      () => form.setValue("settings.php", { memory: "1G" }),
      () => form.setValue("settings.php", { memory: "512M" }),
    ],
    [
      "switch",
      () => form.setValue("settings.cron", false),
      () => form.setValue("settings.cron", true),
    ],
  ]
  for (const [kind, edit, back] of edits) {
    edit()
    assert.ok(values.changed(form.getValues()), kind)
    back()
    assert.ok(!values.changed(form.getValues()), kind)
  }
})

test("a list row added and removed is no change", () => {
  const { form, values } = pageForm(STORED)
  form.setValue("rows", [...STORED.rows, { host: "", allow: "" }])
  assert.ok(values.changed(form.getValues()))
  form.setValue("rows", STORED.rows)
  assert.ok(!values.changed(form.getValues()))
})

test("a server change of a field without an edit sets the field and is no change", () => {
  const { form, values } = pageForm(STORED)
  values.receive({ ...STORED, name: "store", settings: { ...STORED.settings, cron: false } })
  assert.equal(form.getValues("name"), "store")
  assert.equal(form.getValues("settings.cron"), false)
  assert.ok(!values.changed(form.getValues()))
})

test("a server change keeps each edit and its change", () => {
  const { form, values } = pageForm(STORED)
  form.setValue("name", "edited")
  form.setValue("rows.0.allow", "10.0.0.1")
  form.setValue("settings.php", { memory: "1G" })
  values.receive({
    ...STORED,
    name: "store",
    amount: 20,
    rows: [STORED.rows[0], { host: "c.example.com", allow: "" }],
    settings: { php: { memory: "256M" }, cron: false },
  })
  assert.deepEqual(form.getValues(), {
    ...STORED,
    name: "edited",
    amount: 20,
    rows: [
      { host: "a.example.com", allow: "10.0.0.1" },
      { host: "c.example.com", allow: "" },
    ],
    settings: { php: { memory: "1G" }, cron: false },
  })
  assert.ok(values.changed(form.getValues()))
  assert.deepEqual(Object.keys(values.changes(form.getValues())), ["name", "rows", "settings"])
})

test("a server change to the edited value removes the change", () => {
  const { form, values } = pageForm(STORED)
  form.setValue("name", "store")
  values.receive({ ...STORED, name: "store" })
  assert.ok(!values.changed(form.getValues()))
  assert.deepEqual(values.changes(form.getValues()), {})
})

test("a server change that leaves the stored values the same keeps the form values", () => {
  const { form, values } = pageForm(STORED)
  form.setValue("note", "")
  values.receive({ ...STORED, note: null })
  assert.equal(form.getValues("note"), "")
})

test("discard after a server change sets the new stored values", () => {
  const { form, values } = pageForm(STORED)
  form.setValue("name", "edited")
  form.setValue("amount", 5)
  values.receive({ ...STORED, name: "store", note: "maintenance" })
  values.discard()
  assert.deepEqual(form.getValues(), { ...STORED, name: "store", note: "maintenance" })
  assert.ok(!values.changed(form.getValues()))
})

test("changes holds only the changed fields", () => {
  const { form, values } = pageForm(STORED)
  form.setValue("amount", 12)
  form.setValue("note", "")
  form.setValue("rows.0.host", "d.example.com")
  assert.deepEqual(values.changes(form.getValues()), {
    amount: 12,
    rows: [
      { host: "d.example.com", allow: "" },
      { host: "b.example.com", allow: "" },
    ],
  })
})

test("after a save the form holds the saved values until the server sends its values", () => {
  const { form, values } = pageForm(STORED)
  form.setValue("name", " shop2 ")
  values.saved(form.getValues())
  assert.ok(!values.changed(form.getValues()))
  values.receive({ ...STORED, name: "shop2" })
  assert.equal(form.getValues("name"), "shop2")
  assert.ok(!values.changed(form.getValues()))
})
