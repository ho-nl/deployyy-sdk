import assert from "node:assert/strict"
import test from "node:test"

import { openSession, readCookie, sealSession } from "./session.ts"

const SECRET = "0123456789abcdef0123456789abcdef"

test("sealSession and openSession round-trip under 600 bytes", async () => {
  const exp = Math.floor(Date.now() / 1000) + 3600
  const token = await sealSession(
    {
      sub: "386817422650245551",
      name: "Paul Hachmang",
      email: "paul@reachdigital.nl",
      accessToken: "opaque_at_1234567890",
      refreshToken: "opaque_rt_1234567890",
      renewAt: exp - 300,
      mfa: true,
    },
    SECRET,
    exp,
    "demo_session"
  )
  assert.ok(Buffer.byteLength(`demo_session=${token}`, "utf8") < 600)

  const opened = await openSession(token, SECRET)
  if (!opened) assert.fail("expected opened session")
  assert.equal(opened.sub, "386817422650245551")
  assert.equal(opened.email, "paul@reachdigital.nl")
  assert.equal(opened.mfa, true)
  assert.equal(opened.accessToken, "opaque_at_1234567890")
})

test("openSession returns undefined for tampered or wrong-key tokens", async () => {
  const exp = Math.floor(Date.now() / 1000) + 3600
  const token = await sealSession({ sub: "u1", name: "A", email: "a@b.c" }, SECRET, exp)
  assert.equal(await openSession(token + "x", SECRET), undefined)
  assert.equal(await openSession(token, "fedcba9876543210fedcba9876543210"), undefined)
})

test("readCookie extracts exact cookie name", () => {
  assert.equal(readCookie("a=1; demo_session=xyz; b=2", "demo_session"), "xyz")
  assert.equal(readCookie("other=1", "demo_session"), undefined)
})
