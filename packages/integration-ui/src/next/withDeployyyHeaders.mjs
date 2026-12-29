/**
 * Wraps a Next.js config to add standard Deployyy security headers, including
 * `Content-Security-Policy: frame-ancestors 'self'` for `/debug/shell` iframe
 * preview and `transpilePackages` for the Deployyy SDK workspace packages.
 */
export const DEPLOYYY_TRANSPILE_PACKAGES = [
  "@deployyy/ui",
  "@deployyy/relay",
  "@deployyy/integration-ui",
  "@deployyy/integration-gateway",
]

export function withDeployyyHeaders(nextConfig = {}) {
  const existingHeaders = nextConfig.headers
  const existingTranspile = nextConfig.transpilePackages ?? []
  const transpilePackages = Array.from(
    new Set([...existingTranspile, ...DEPLOYYY_TRANSPILE_PACKAGES])
  )

  return {
    ...nextConfig,
    transpilePackages,
    async headers() {
      const base = existingHeaders ? await existingHeaders() : []
      return [
        ...base,
        {
          source: "/:lang?/debug/shell",
          headers: [
            {
              key: "Content-Security-Policy",
              value: "frame-ancestors 'self'",
            },
          ],
        },
      ]
    },
  }
}
