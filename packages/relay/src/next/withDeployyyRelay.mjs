/**
 * Next.js config wrapper enabling Relay SWC compiler, standalone output, and workspace package transpilation.
 */
export function withDeployyyRelay(nextConfig = {}, options = {}) {
  const {
    src = "./",
    artifactDirectory = "./lib/relay/__generated__",
    transpile = ["@deployyy/ui", "@deployyy/relay", "@deployyy/integration-ui"],
    traceFiles = [],
  } = options

  const existingTranspile = nextConfig.transpilePackages ?? []
  const mergedTranspile = Array.from(new Set([...transpile, ...existingTranspile]))

  const existingIncludes = nextConfig.outputFileTracingIncludes ?? {}
  const defaultIncludes = [
    "../../node_modules/.pnpm/@swc+helpers@*/node_modules/@swc/helpers/esm/**/*",
    "../../node_modules/.pnpm/next@*/node_modules/next/dist/compiled/@mswjs/interceptors/ClientRequest/llhttp/*.wasm",
    ...traceFiles,
  ]

  return {
    ...nextConfig,
    output: nextConfig.output ?? "standalone",
    compiler: {
      ...nextConfig.compiler,
      relay: {
        src,
        artifactDirectory,
        language: "typescript",
        eagerEsModules: true,
        ...nextConfig.compiler?.relay,
      },
    },
    transpilePackages: mergedTranspile,
    outputFileTracingIncludes: {
      ...existingIncludes,
      "/**/*": Array.from(new Set([...defaultIncludes, ...(existingIncludes["/**/*"] ?? [])])),
    },
  }
}
