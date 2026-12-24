import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import {
  buildSchema,
  getOperationAST,
  GraphQLError,
  OperationTypeNode,
  print,
  type ExecutionResult,
  type GraphQLSchema,
} from "graphql"
import { createYoga, type YogaServerInstance } from "graphql-yoga"
import { stitchSchemas } from "@graphql-tools/stitch"
import { delegateToSchema, type SubschemaConfig } from "@graphql-tools/delegate"
import {
  mapSchema,
  MapperKind,
  type AsyncExecutor,
  type ExecutionRequest,
} from "@graphql-tools/utils"

import { requestOrigin } from "./auth/requestOrigin.ts"
import {
  readSessionFromCookieHeader,
  type Session,
} from "./auth/sessionReader.ts"
import {
  PRINCIPAL_HEADER,
  signPrincipal,
  type PrincipalMembership,
  type PrincipalPayload,
} from "./principal.ts"

const PLATFORM_SCHEMA_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "platform.schema.graphql"
)

let cachedPlatformSDL: string | undefined

export function getPlatformSchemaSDL(): string {
  cachedPlatformSDL ??= fs.readFileSync(PLATFORM_SCHEMA_PATH, "utf8")
  return cachedPlatformSDL
}

export interface ProductGatewayContext {
  request: Request
  origin: string
  requestId: string
  session: Session | null
  bearerToken: string | null
  via: "console" | "api" | null
  /** Lazily resolved live memberships for bearer-only (non-cookie) callers. */
  resolvedPrincipal?: Promise<PrincipalPayload | null>
}

export interface ProductGatewayOptions {
  /**
   * Central Platform GraphQL Gateway URL (e.g. `https://console.deployyy.com/api/graphql`
   * or dedicated `https://platform-gateway.deployyy.internal/api/graphql`).
   */
  platformGatewayUrl: string
  /** Optional custom Platform SDL override (defaults to bundled `platform.schema.graphql`). */
  platformSchemaSDL?: string
  /** Product subgraph SDL extending `Team` / `Query` / `Mutation`. Optional for platform-only apps. */
  productSchemaSDL?: string
  /** Local Go (or Node) Product API GraphQL endpoint URL (e.g. `https://demo-api.deployyy.app/graphql`). */
  productApiUrl?: string
  /** Shared secret used as Bearer token + HS256 `X-Deployyy-Principal` signing key for the Product API. */
  productApiToken?: string
  /** JWT audience claim expected by the Product API (e.g. `demo-api`). */
  productApiAudience?: string
  /** Principal header name (defaults to `X-Deployyy-Principal`). */
  productPrincipalHeader?: string
  /**
   * Field on the Product subgraph's `Query` that resolves a `Team` stub for stitching.
   * Defaults to `_team`, called with `{ id, orgId, slug }`.
   */
  productTeamMergeField?: string
  /**
   * Field on the Product subgraph's `Query` that resolves a product `Node` by global ID.
   * Defaults to `_node`, called with `{ id }` for non-`gid://deployyy/` IDs.
   */
  productNodeField?: string
  /** Public origin of this SaaS app (defaults to `requestOrigin(request)`). */
  appOrigin?: string
  /** Optional `SESSION_SECRET` override (defaults to `process.env.SESSION_SECRET`). */
  sessionSecret?: string
  /** GraphQL endpoint path (defaults to `/api/graphql`). */
  graphqlEndpoint?: string
  /** Optional custom fetch implementation (useful for unit tests). */
  fetchFn?: typeof fetch
  /** Optional platform org IDs whose OWNER role grants `platform_admin` in `X-Deployyy-Principal`. */
  platformOrgs?: string[]
}

export type ProductGateway = YogaServerInstance<
  Record<string, unknown>,
  ProductGatewayContext
> & {
  readonly schema: GraphQLSchema
}

function isSubscriptionRequest(request: ExecutionRequest): boolean {
  const op = getOperationAST(request.document, request.operationName)
  return op?.operation === "subscription"
}

function normalizeGraphQLError(raw: {
  message?: string
  path?: ReadonlyArray<string | number>
  extensions?: Record<string, unknown>
}): GraphQLError {
  return new GraphQLError(raw.message || "Upstream GraphQL error", {
    path: raw.path,
    extensions: raw.extensions,
  })
}

async function* parseSSEStream(
  body: ReadableStream<Uint8Array>,
  signal?: AbortSignal
): AsyncGenerator<ExecutionResult> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""
  let eventName = ""
  let dataLines: string[] = []

  const flush = (): ExecutionResult | undefined => {
    if (dataLines.length === 0) {
      eventName = ""
      return undefined
    }
    const rawData = dataLines.join("\n").trim()
    const currentEvent = eventName
    eventName = ""
    dataLines = []
    if (!rawData || currentEvent === "complete") return undefined
    try {
      const parsed = JSON.parse(rawData) as ExecutionResult
      return parsed
    } catch {
      return undefined
    }
  }

  try {
    for (;;) {
      if (signal?.aborted) break
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split(/\r?\n/)
      buffer = lines.pop() ?? ""
      for (const line of lines) {
        if (line === "") {
          const item = flush()
          if (item) yield item
        } else if (line.startsWith("event:")) {
          eventName = line.slice(6).trim()
        } else if (line.startsWith("data:")) {
          dataLines.push(line.slice(5).trimStart())
        }
      }
    }
    const trailing = flush()
    if (trailing) yield trailing
  } finally {
    reader.releaseLock()
  }
}

function createHTTPExecutor(
  url: string,
  fetchFn: typeof fetch,
  getHeaders: (
    ctx: ProductGatewayContext | undefined,
    isSub: boolean
  ) => Promise<Record<string, string>> | Record<string, string>
): AsyncExecutor<ProductGatewayContext> {
  return (async function execute(
    request: ExecutionRequest<Record<string, any>, ProductGatewayContext>
  ) {
    const query = print(request.document)
    const isSub = isSubscriptionRequest(request)
    const headers = await getHeaders(request.context, isSub)
    const signal = request.context?.request?.signal

    const response = await fetchFn(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: isSub
          ? "text/event-stream"
          : "application/graphql-response+json, application/json",
        ...headers,
      },
      body: JSON.stringify({
        query,
        variables: request.variables,
        operationName: request.operationName,
      }),
      signal,
    })

    if (isSub) {
      if (!response.ok || !response.body) {
        const text = await response.text().catch(() => "")
        throw new GraphQLError(
          `Upstream subscription failed (HTTP ${response.status}): ${text.slice(0, 200)}`,
          { extensions: { code: "DOWNSTREAM_SERVICE_ERROR", status: response.status } }
        )
      }
      return parseSSEStream(response.body, signal)
    }

    const contentType = response.headers.get("content-type") ?? ""
    if (!contentType.includes("json")) {
      const text = await response.text().catch(() => "")
      throw new GraphQLError(
        `Upstream GraphQL returned HTTP ${response.status}: ${text.slice(0, 200)}`,
        { extensions: { code: "DOWNSTREAM_SERVICE_ERROR", status: response.status } }
      )
    }

    const payload = (await response.json()) as {
      data?: Record<string, unknown> | null
      errors?: Array<{
        message?: string
        path?: ReadonlyArray<string | number>
        extensions?: Record<string, unknown>
      }>
      extensions?: Record<string, unknown>
    }

    return {
      data: payload.data,
      ...(payload.errors?.length
        ? { errors: payload.errors.map(normalizeGraphQLError) }
        : {}),
      ...(payload.extensions ? { extensions: payload.extensions } : {}),
    }
  }) as AsyncExecutor<ProductGatewayContext>
}

async function resolvePrincipalForContext(
  ctx: ProductGatewayContext,
  platformGatewayUrl: string,
  fetchFn: typeof fetch,
  platformOrgs: Set<string>
): Promise<PrincipalPayload | null> {
  if (ctx.session) {
    const memberships: PrincipalMembership[] = ctx.session.organizations
      .filter((o) => o.roles.length > 0)
      .map((o) => ({ org_id: o.id, roles: o.roles }))
    const superAdmin = Boolean(ctx.session.grants?.super_admin?.length)
    const platformAdmin =
      superAdmin ||
      Boolean(ctx.session.grants?.platform_admin?.length) ||
      memberships.some(
        (m) =>
          platformOrgs.has(m.org_id) &&
          m.roles.some((r) => r.toUpperCase() === "OWNER")
      )
    return {
      sub: ctx.session.sub,
      via: "console",
      memberships,
      billing: [],
      mfa: Boolean(ctx.session.mfa),
      platform_admin: platformAdmin,
      super_admin: superAdmin,
    }
  }

  if (!ctx.bearerToken) return null

  ctx.resolvedPrincipal ??= (async (): Promise<PrincipalPayload | null> => {
    const res = await fetchFn(platformGatewayUrl, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json",
        authorization: `Bearer ${ctx.bearerToken}`,
        "x-deployyy-origin": ctx.origin,
      },
      body: JSON.stringify({
        query: `query ResolveProductPrincipal {
          viewer {
            userId
            actions { superAdmin platformAdmin }
            teams(first: 100) {
              edges {
                node {
                  orgId
                  viewerAccess { role }
                }
              }
            }
          }
        }`,
      }),
    })
    if (!res.ok) return null
    const body = (await res.json()) as {
      data?: {
        viewer?: {
          userId?: string
          actions?: { superAdmin?: boolean; platformAdmin?: boolean }
          teams?: {
            edges?: Array<{
              node?: { orgId?: string; viewerAccess?: { role?: string } }
            }>
          }
        }
      }
    }
    const viewer = body.data?.viewer
    if (!viewer?.userId) return null
    const memberships: PrincipalMembership[] = (viewer.teams?.edges ?? [])
      .map((e) => e.node)
      .filter((n): n is { orgId: string; viewerAccess?: { role?: string } } => Boolean(n?.orgId))
      .map((n) => ({
        org_id: n.orgId,
        roles: n.viewerAccess?.role ? [n.viewerAccess.role.toLowerCase()] : [],
      }))
      .filter((m) => m.roles.length > 0)

    return {
      sub: viewer.userId,
      via: "api",
      memberships,
      billing: [],
      mfa: false,
      platform_admin: Boolean(viewer.actions?.platformAdmin),
      super_admin: Boolean(viewer.actions?.superAdmin),
    }
  })()

  return ctx.resolvedPrincipal
}

/**
 * Creates a thin 2-subgraph HTTP/SSE Product GraphQL Gateway stitching:
 * 1. Central Platform GraphQL Gateway (Zitadel, Operator, Billing/Lago/Mollie, Novu)
 * 2. Local Product API subgraph (e.g. Go service with `X-Deployyy-Principal` HS256 JWT)
 *
 * Works identically inline inside Next.js `/api/graphql` (`GET`/`POST`/`OPTIONS`)
 * and standalone in a Node HTTP server (`http.createServer(gateway)`).
 */
export function createProductGateway(
  options: ProductGatewayOptions
): ProductGateway {
  const fetchFn = options.fetchFn ?? fetch
  const platformOrgs = new Set(options.platformOrgs ?? [])
  const platformSDL = options.platformSchemaSDL ?? getPlatformSchemaSDL()
  const platformSchema = buildSchema(platformSDL)

  const platformExecutor = createHTTPExecutor(
    options.platformGatewayUrl,
    fetchFn,
    (ctx) => {
      const headers: Record<string, string> = {}
      if (ctx?.bearerToken) {
        headers.authorization = `Bearer ${ctx.bearerToken}`
      }
      if (ctx?.origin) {
        headers["x-deployyy-origin"] = ctx.origin
      }
      if (ctx?.requestId) {
        headers["x-request-id"] = ctx.requestId
      }
      return headers
    }
  )

  const platformSubschema: SubschemaConfig<
    Record<string, unknown>,
    Record<string, unknown>,
    Record<string, unknown>,
    ProductGatewayContext
  > = {
    schema: platformSchema,
    executor: platformExecutor,
    merge: {
      Team: {
        selectionSet: "{ id orgId slug }",
        fieldName: "team",
        args: (obj: { slug?: string }) => ({ slug: obj.slug }),
        canonical: true,
      },
    },
  }

  const subschemas: Array<
    SubschemaConfig<
      Record<string, unknown>,
      Record<string, unknown>,
      Record<string, unknown>,
      ProductGatewayContext
    >
  > = [platformSubschema]

  let productSubschema:
    | SubschemaConfig<
        Record<string, unknown>,
        Record<string, unknown>,
        Record<string, unknown>,
        ProductGatewayContext
      >
    | undefined

  const productTeamMergeField = options.productTeamMergeField ?? "_team"
  const productNodeField = options.productNodeField ?? "_node"

  if (options.productSchemaSDL && options.productApiUrl) {
    const productSchema = buildSchema(options.productSchemaSDL)
    const productQueryFields = productSchema.getQueryType()?.getFields() ?? {}
    const productExecutor = createHTTPExecutor(
      options.productApiUrl,
      fetchFn,
      async (ctx) => {
        const headers: Record<string, string> = {}
        if (options.productApiToken) {
          headers.authorization = `Bearer ${options.productApiToken}`
        }
        if (ctx?.requestId) {
          headers["x-request-id"] = ctx.requestId
        }
        if (ctx && options.productApiToken) {
          const principal = await resolvePrincipalForContext(
            ctx,
            options.platformGatewayUrl,
            fetchFn,
            platformOrgs
          )
          if (principal) {
            const jwt = await signPrincipal({
              secret: options.productApiToken,
              audience: options.productApiAudience ?? "product-api",
              principal,
            })
            headers[options.productPrincipalHeader ?? PRINCIPAL_HEADER] = jwt
          }
        }
        return headers
      }
    )

    productSubschema = {
      schema: productSchema,
      executor: productExecutor,
      ...(productQueryFields[productTeamMergeField]
        ? {
            merge: {
              Team: {
                selectionSet: "{ id orgId slug }",
                fieldName: productTeamMergeField,
                args: (obj: { id?: string; orgId?: string; slug?: string }) => ({
                  id: obj.id,
                  orgId: obj.orgId,
                  slug: obj.slug,
                }),
              },
            },
          }
        : {}),
    }

    subschemas.push(productSubschema)
  }

  const productSub = productSubschema
  const productHasNode = Boolean(
    productSub?.schema.getQueryType()?.getFields()[productNodeField]
  )

  const rawStitchedSchema = stitchSchemas<ProductGatewayContext>({
    subschemas,
    ...(productSub && productHasNode
      ? {
          resolvers: {
            Query: {
              node: {
                resolve(_parent, args: { id: string }, context, info) {
                  const id = String(args.id ?? "")
                  const isPlatformNode = id.startsWith("gid://deployyy/")
                  if (!isPlatformNode) {
                    return delegateToSchema({
                      schema: productSub,
                      operation: OperationTypeNode.QUERY,
                      fieldName: productNodeField,
                      args: { id },
                      context,
                      info,
                    })
                  }
                  return delegateToSchema({
                    schema: platformSubschema,
                    operation: OperationTypeNode.QUERY,
                    fieldName: "node",
                    args: { id },
                    context,
                    info,
                  })
                },
              },
            },
          },
        }
      : {}),
  })

  const stitchedSchema = mapSchema(rawStitchedSchema, {
    [MapperKind.QUERY_ROOT_FIELD]: (fieldConfig, fieldName) =>
      fieldName.startsWith("_") ? null : fieldConfig,
  })

  const yoga = createYoga<Record<string, unknown>, ProductGatewayContext>({
    schema: stitchedSchema,
    graphqlEndpoint: options.graphqlEndpoint ?? "/api/graphql",
    graphiql: false,
    maskedErrors: false,
    context: async ({ request }): Promise<ProductGatewayContext> => {
      const origin = options.appOrigin?.replace(/\/$/, "") || requestOrigin(request)
      const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID()

      const authHeader = request.headers.get("authorization")
      if (authHeader?.startsWith("Bearer ")) {
        const token = authHeader.slice("Bearer ".length).trim()
        return {
          request,
          origin,
          requestId,
          session: null,
          bearerToken: token || null,
          via: token ? "api" : null,
        }
      }

      const session = await readSessionFromCookieHeader(
        request.headers.get("cookie"),
        options.sessionSecret
      )
      return {
        request,
        origin,
        requestId,
        session,
        bearerToken: session?.accessToken ?? null,
        via: session ? "console" : null,
      }
    },
  })

  return Object.assign(yoga, { schema: stitchedSchema })
}
