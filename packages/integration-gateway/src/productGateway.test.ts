import assert from "node:assert/strict"
import test from "node:test"
import { jwtVerify } from "jose"

import { createProductGateway } from "./productGateway.ts"
import { seal } from "./auth/jwe.ts"
import { encodeSession } from "./auth/sealed.ts"
import { SESSION_COOKIE } from "./auth/sessionReader.ts"
import { PRINCIPAL_HEADER } from "./principal.ts"

const TEST_SESSION_SECRET = "test-session-secret-at-least-32-characters-long"
const TEST_PRODUCT_TOKEN = "test-product-api-token-at-least-32-characters-long"

const MINI_PLATFORM_SDL = /* GraphQL */ `
  interface Node {
    id: ID!
  }
  type Query {
    node(id: ID!): Node
    team(slug: String!): Team
  }
  type Team implements Node {
    id: ID!
    orgId: String!
    slug: String!
    name: String!
  }
`

const MINI_PRODUCT_SDL = /* GraphQL */ `
  interface Node {
    id: ID!
  }
  type Query {
    _team(id: ID!, orgId: String!, slug: String!): Team
    _node(id: ID!): Node
  }
  type Team implements Node {
    id: ID!
    items: [Item!]!
  }
  type Item implements Node {
    id: ID!
    title: String!
  }
`

test("createProductGateway stitches Platform + Product subgraphs with auth and X-Deployyy-Principal", async () => {
  const seenPlatformHeaders: Record<string, string>[] = []
  const seenProductHeaders: Record<string, string>[] = []

  const mockFetch: typeof fetch = async (input, init) => {
    const url = String(input)
    const headers = Object.fromEntries(
      Object.entries((init?.headers as Record<string, string>) ?? {}).map(
        ([k, v]) => [k.toLowerCase(), v]
      )
    )
    const body = JSON.parse(String(init?.body ?? "{}")) as {
      query: string
      variables?: Record<string, unknown>
    }

    if (url === "https://platform.test/api/graphql") {
      seenPlatformHeaders.push(headers)
      if (body.query.includes("node(")) {
        return Response.json({
          data: {
            node: {
              __typename: "Team",
              id: "gid://deployyy/Team/org_123",
              orgId: "org_123",
              slug: "acme",
              name: "Acme Corp",
            },
          },
        })
      }
      return Response.json({
        data: {
          team: {
            id: "gid://deployyy/Team/org_123",
            orgId: "org_123",
            slug: "acme",
            name: "Acme Corp",
          },
        },
      })
    }

    if (url === "https://product.test/graphql") {
      seenProductHeaders.push(headers)
      if (body.query.includes("_node")) {
        return Response.json({
          data: {
            _node: {
              __typename: "Item",
              id: "gid://demo/Item/item_1",
              title: "Widget Alpha",
            },
          },
        })
      }
      return Response.json({
        data: {
          _team: {
            id: "gid://deployyy/Team/org_123",
            items: [{ id: "gid://demo/Item/item_1", title: "Widget Alpha" }],
          },
        },
      })
    }

    throw new Error(`Unexpected URL: ${url}`)
  }

  const gateway = createProductGateway({
    platformGatewayUrl: "https://platform.test/api/graphql",
    platformSchemaSDL: MINI_PLATFORM_SDL,
    productSchemaSDL: MINI_PRODUCT_SDL,
    productApiUrl: "https://product.test/graphql",
    productApiToken: TEST_PRODUCT_TOKEN,
    productApiAudience: "demo-api",
    appOrigin: "https://demo.deployyy.com",
    sessionSecret: TEST_SESSION_SECRET,
    fetchFn: mockFetch,
  })

  // Ensure helper root fields (_team, _node) are hidden from the stitched public schema
  const queryFields = Object.keys(gateway.schema.getQueryType()!.getFields())
  assert.ok(!queryFields.includes("_team"))
  assert.ok(!queryFields.includes("_node"))

  const now = Math.floor(Date.now() / 1000)
  const sealed = await seal(
    {
      ...encodeSession({
        sub: "user_42",
        name: "Paul",
        email: "paul@example.com",
        organizations: [{ id: "org_123", name: "Acme", roles: ["owner"] }],
        grants: { owner: ["org_123"], super_admin: ["org_123"] },
        accessToken: "opaque_zitadel_token_abc",
        mfa: true,
      }),
    },
    now + 3600,
    TEST_SESSION_SECRET
  )

  const res = await gateway.fetch(
    new Request("https://demo.deployyy.com/api/graphql", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: `${SESSION_COOKIE}=${sealed}`,
      },
      body: JSON.stringify({
        query: `query { team(slug: "acme") { id name orgId items { id title } } }`,
      }),
    })
  )

  assert.equal(res.status, 200)
  const json = (await res.json()) as {
    data: { team: { id: string; name: string; orgId: string; items: Array<{ id: string; title: string }> } }
    errors?: unknown[]
  }
  assert.equal(json.errors, undefined)
  assert.deepEqual(json.data.team, {
    id: "gid://deployyy/Team/org_123",
    name: "Acme Corp",
    orgId: "org_123",
    items: [{ id: "gid://demo/Item/item_1", title: "Widget Alpha" }],
  })

  // Verify Platform Gateway received Bearer opaque token + X-Deployyy-Origin
  assert.equal(seenPlatformHeaders.length, 1)
  assert.equal(seenPlatformHeaders[0]!.authorization, "Bearer opaque_zitadel_token_abc")
  assert.equal(seenPlatformHeaders[0]!["x-deployyy-origin"], "https://demo.deployyy.com")

  // Verify Product API received service Bearer token + verified HS256 X-Deployyy-Principal JWT
  assert.equal(seenProductHeaders.length, 1)
  assert.equal(seenProductHeaders[0]!.authorization, `Bearer ${TEST_PRODUCT_TOKEN}`)
  const principalJwt = seenProductHeaders[0]![PRINCIPAL_HEADER.toLowerCase()]
  assert.ok(principalJwt)
  const { payload } = await jwtVerify(
    principalJwt,
    new TextEncoder().encode(TEST_PRODUCT_TOKEN),
    { audience: "demo-api" }
  )
  assert.equal(payload.sub, "user_42")
  assert.equal(payload.mfa, true)
  assert.equal(payload.super_admin, true)
  assert.deepEqual(payload.memberships, [
    { org_id: "org_123", roles: ["owner", "super_admin"] },
  ])

  // Verify Query.node routes product GIDs to Product API
  const nodeRes = await gateway.fetch(
    new Request("https://demo.deployyy.com/api/graphql", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: `${SESSION_COOKIE}=${sealed}`,
      },
      body: JSON.stringify({
        query: `query { node(id: "gid://demo/Item/item_1") { id ... on Item { title } } }`,
      }),
    })
  )
  const nodeJson = (await nodeRes.json()) as { data: { node: { id: string; title: string } } }
  assert.deepEqual(nodeJson.data.node, {
    id: "gid://demo/Item/item_1",
    title: "Widget Alpha",
  })

  // Verify Relay @refetchable / usePaginationFragment on Team (`node(id: "gid://deployyy/Team/...")`)
  // merges Platform Team with Product _team fields cleanly without errors.
  const teamNodeRes = await gateway.fetch(
    new Request("https://demo.deployyy.com/api/graphql", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        cookie: `${SESSION_COOKIE}=${sealed}`,
      },
      body: JSON.stringify({
        query: `query { node(id: "gid://deployyy/Team/org_123") { ... on Team { id items { id title } } } }`,
      }),
    })
  )
  assert.equal(teamNodeRes.status, 200)
  const teamNodeJson = (await teamNodeRes.json()) as {
    errors?: unknown[]
    data?: { node?: { id: string; items?: Array<{ id: string; title: string }> } }
  }
  assert.equal(teamNodeJson.errors, undefined)
  assert.deepEqual(teamNodeJson.data?.node, {
    id: "gid://deployyy/Team/org_123",
    items: [{ id: "gid://demo/Item/item_1", title: "Widget Alpha" }],
  })
})

test("createProductGateway loads and stitches the full bundled platform.schema.graphql", () => {
  const gateway = createProductGateway({
    platformGatewayUrl: "https://console.deployyy.com/api/graphql",
    productSchemaSDL: MINI_PRODUCT_SDL,
    productApiUrl: "https://demo-api.deployyy.app/graphql",
    productApiToken: TEST_PRODUCT_TOKEN,
    productApiAudience: "demo-api",
  })
  const queryFields = gateway.schema.getQueryType()!.getFields()
  assert.ok(queryFields.viewer)
  assert.ok(queryFields.team)
  assert.ok(queryFields.node)
  assert.ok(queryFields.billingProductPlans)
  assert.equal(queryFields._team, undefined)
  assert.equal(queryFields._node, undefined)
  const teamType = gateway.schema.getType("Team") as import("graphql").GraphQLObjectType
  const teamFields = teamType.getFields()
  assert.ok(teamFields.members)
  assert.ok(teamFields.billingAccount)
  assert.ok(teamFields.teamSubscriptions)
  assert.ok(teamFields.allAuditEntries)
  assert.ok(teamFields.tableViews)
  assert.ok(teamFields.items)
})
