import assert from "node:assert/strict"
import test from "node:test"
import { jwtVerify } from "jose"

import { DEFAULT_PRINCIPAL_ISSUER, signPrincipal } from "./principal.ts"

const SECRET = "0123456789abcdef0123456789abcdef"

test("signPrincipal mints valid HS256 JWT bounded to 60 seconds", async () => {
  const token = await signPrincipal({
    secret: SECRET,
    audience: "demo-api",
    ttlSeconds: 120, // clamped to 60
    principal: {
      sub: "user-42",
      via: "console",
      memberships: [{ org_id: "org-1", roles: ["OWNER"] }],
      mfa: true,
    },
  })

  const { payload } = await jwtVerify(token, new TextEncoder().encode(SECRET), {
    issuer: DEFAULT_PRINCIPAL_ISSUER,
    audience: "demo-api",
  })
  assert.equal(payload.sub, "user-42")
  assert.equal(payload.scope, "principal")
  assert.equal(payload.via, "console")
  assert.equal(payload.mfa, true)
  if (typeof payload.exp !== "number" || typeof payload.iat !== "number") {
    assert.fail("expected numeric exp and iat")
  }
  assert.ok(payload.exp - payload.iat <= 60)
})
