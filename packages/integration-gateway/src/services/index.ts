/**
 * Helpers for declaring federated Go product subgraphs and shared Deployyy Platform subgraphs in mesh.config.ts.
 */
export interface GoSubgraphConfig {
  name: string
  endpoint: string
  schemaPath?: string
}

export interface PlatformSubgraphsConfig {
  /** Deployyy Operator Platform GraphQL endpoint (authenticated with OPERATOR_PLATFORM_TOKEN). */
  platformEndpoint?: string
  /** Billing service GraphQL endpoint (apps/billing). */
  billingEndpoint?: string
  /** Native Lago GraphQL endpoint. */
  lagoEndpoint?: string
  /** Zitadel gRPC URL. */
  zitadelGrpcUrl?: string
  /** Novu REST API URL. */
  novuUrl?: string
}

/** Returns standard subgraph connection descriptors for a Deployyy SaaS product gateway. */
export function describePlatformServices(config: PlatformSubgraphsConfig) {
  return {
    platform: config.platformEndpoint ?? process.env.DEPLOYYY_PLATFORM_GRAPHQL_URL ?? "",
    billing: config.billingEndpoint ?? process.env.BILLING_GRAPHQL_URL ?? "",
    lago: config.lagoEndpoint ?? process.env.LAGO_GRAPHQL_URL ?? "",
    zitadelGrpc: config.zitadelGrpcUrl ?? process.env.ZITADEL_GRPC_URL ?? "",
    novu: config.novuUrl ?? process.env.NOVU_SERVICE_URL ?? "",
  }
}
