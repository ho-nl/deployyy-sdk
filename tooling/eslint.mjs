// typescript-eslint needs the TypeScript 6 API, so this package resolves its own `typescript`.
import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import relay from "eslint-plugin-relay"

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  { plugins: { relay }, rules: relay.configs["ts-recommended"].rules },
  {
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            ":matches(Literal[value=/mix-blend-/], TemplateElement[value.raw=/mix-blend-/])",
          message:
            "A blend mode gives each element a compositor layer, and a table with 300 of them drops tiles on scroll. Use a transparent color, such as border-black/13",
        },
      ],
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts", ".tmp/**"]),
])
