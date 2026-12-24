"use client"

import dynamic from "next/dynamic"

import { LoaderPanel } from "@deployyy/ui/Loader"
import { ScrollArea } from "@deployyy/ui/ScrollArea"

import { ConsolePage } from "../../shell/ConsolePage.tsx"

const ConsoleGraphiQL = dynamic(() => import("./ConsoleGraphiQL.tsx"), {
  ssr: false,
  loading: () => <LoaderPanel label="Loading GraphQL Explorer" />,
})

export function GraphQLExplorerPage({
  defaultQuery,
  endpoint = "/api/graphql",
}: {
  defaultQuery?: string
  endpoint?: string
}) {
  return (
    <ConsolePage width="full" title="GraphQL Explorer">
      <div className="h-[calc(100dvh-var(--console-topbar-height)-0.75rem)] w-full">
        <ScrollArea
          horizontal
          className="graphql-explorer h-full w-full"
          data-testid="graphql-explorer"
        >
          <div className="h-full min-w-[56rem]">
            <ConsoleGraphiQL defaultQuery={defaultQuery} endpoint={endpoint} />
          </div>
        </ScrollArea>
      </div>
    </ConsolePage>
  )
}
