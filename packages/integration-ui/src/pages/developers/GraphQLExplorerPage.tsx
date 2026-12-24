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
    <ConsolePage width="full" title="GraphQL">
      <div className="flex h-[calc(100dvh-var(--console-topbar-height)-0.5rem)] w-full flex-col">
        <h1 className="sr-only">GraphQL</h1>
        <div className="min-h-0 flex-1">
          <ScrollArea
            horizontal
            className="graphql-explorer h-full w-full"
            contentClassName="h-full"
            data-testid="graphql-explorer"
          >
            <div className="h-full min-w-[60rem]">
              <ConsoleGraphiQL defaultQuery={defaultQuery} endpoint={endpoint} />
            </div>
          </ScrollArea>
        </div>
      </div>
    </ConsolePage>
  )
}
