"use client"

import { ThemeProvider } from "next-themes"
import type { ReactNode } from "react"
import { RelayProvider } from "@deployyy/relay/client"
import { Toaster } from "@deployyy/ui/Toaster"
import { TooltipProvider } from "@deployyy/ui/Tooltip"

import {
  PlatformAppProvider,
  type PlatformAppConfig,
} from "../context/PlatformAppContext.tsx"

/**
 * Inline script run before hydration to tag `document.documentElement.dataset.scrollbars`
 * as `"classic"` or `"overlay"` (matches Console's `SCROLLBARS` exactly).
 */
export const SCROLLBARS_SCRIPT = `(()=>{const p=document.createElement("div");p.style.cssText="position:absolute;top:-100px;width:50px;height:50px;overflow-y:scroll";document.documentElement.append(p);document.documentElement.dataset.scrollbars=p.offsetWidth>p.clientWidth?"classic":"overlay";p.remove()})()`

export function DeployyyRootProviders({
  config,
  children,
}: {
  config: PlatformAppConfig
  children: ReactNode
}) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: SCROLLBARS_SCRIPT }} />
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem
        disableTransitionOnChange
      >
        <PlatformAppProvider config={config}>
          <RelayProvider>
            <TooltipProvider>{children}</TooltipProvider>
          </RelayProvider>
        </PlatformAppProvider>
        <Toaster position="bottom-right" />
      </ThemeProvider>
    </>
  )
}
