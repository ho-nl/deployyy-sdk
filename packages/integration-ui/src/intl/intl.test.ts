import assert from "node:assert/strict"
import { test } from "node:test"

import { dateText, numberFormat, relativeTimeFormatUnitAuto, toDate } from "./intl.ts"

test("relativeTimeFormatUnitAuto picks the largest unit that fits", () => {
  assert.deepEqual(relativeTimeFormatUnitAuto(-90), {
    value: -1,
    unit: "minute",
    remainder: -30,
  })
  assert.deepEqual(relativeTimeFormatUnitAuto(2 * 86_400 + 5), {
    value: 2,
    unit: "day",
    remainder: 5,
  })
  assert.equal(relativeTimeFormatUnitAuto(0).unit, "second")
})

test("toDate reads dates, timestamps and ISO strings", () => {
  assert.equal(toDate("2026-10-29T12:00:00Z")?.toISOString(), "2026-10-29T12:00:00.000Z")
  assert.equal(toDate(0)?.getTime(), 0)
  assert.equal(toDate(""), undefined)
  assert.equal(toDate("not a date"), undefined)
  assert.equal(toDate(null), undefined)
})

test("numberFormat returns one formatter per locale and options", () => {
  assert.equal(numberFormat({ style: "percent" }), numberFormat({ style: "percent" }))
  assert.notEqual(numberFormat({ style: "percent" }), numberFormat({ style: "percent" }, "nl-NL"))
})

test("dateText is relative in short units within 7 days and a date after that", () => {
  const now = Date.parse("2026-11-18T12:00:00Z")
  const at = (iso: string) => dateText(new Date(iso), now, "UTC")
  assert.equal(at("2026-11-18T12:00:00Z"), "now")
  assert.equal(at("2026-11-18T11:59:48Z"), "12s ago")
  assert.equal(at("2026-11-18T12:00:30Z"), "in 30s")
  assert.equal(at("2026-11-18T11:59:00Z"), "1m ago")
  assert.equal(at("2026-11-18T09:00:00Z"), "3h ago")
  assert.equal(at("2026-11-17T11:00:00Z"), "1d ago")
  assert.equal(at("2026-11-15T10:00:00Z"), "3d ago")
  assert.equal(at("2026-11-21T12:00:00Z"), "in 3d")
  assert.equal(at("2026-11-11T12:00:00Z"), "11 Nov 2026")
  assert.equal(at("2026-10-15T08:00:00Z"), "15 Oct 2026")
  assert.equal(dateText(new Date("2026-11-18T09:00:00Z"), null, "UTC"), "18 Nov 2026")
})
