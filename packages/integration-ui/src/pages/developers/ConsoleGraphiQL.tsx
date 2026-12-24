"use client"

import "graphiql/setup-workers/webpack"
import "graphiql/style.css"
import "./graphiql.css"

import { ExecuteButton } from "@graphiql/react"
import { createTransport } from "@graphiql/toolkit"
import { GraphiQL } from "graphiql"
import { createClient } from "graphql-sse"
import { useTheme } from "next-themes"
import { useState } from "react"
import { createPortal } from "react-dom"

import { useActiveHeaderSlots } from "../../shell/ConsolePanels.tsx"

const DEFAULT_QUERY = `query Viewer {
  viewer {
    id
    username
    human {
      profile {
        displayName
      }
    }
    products {
      slug
      name
      origin
    }
  }
}
`

export default function ConsoleGraphiQL({
  defaultQuery = DEFAULT_QUERY,
  endpoint = "/api/graphql",
}: {
  defaultQuery?: string
  endpoint?: string
}) {
  const theme = useTheme().resolvedTheme === "dark" ? "dark" : "light"
  const slots = useActiveHeaderSlots()
  const [transport] = useState(() => {
    const url = endpoint.startsWith("http")
      ? endpoint
      : `${location.origin}${endpoint}`
    return createTransport({
      url,
      supportedMethods: ["POST"],
      subscriptionClient: createClient({ url, credentials: "same-origin" }),
    })
  })
  return (
    <GraphiQL
      transport={transport}
      defaultQuery={defaultQuery}
      forcedTheme={theme}
    >
      {slots
        ? createPortal(
            <div className="graphql-execute" data-theme={theme}>
              <ExecuteButton />
            </div>,
            slots.actions
          )
        : null}
    </GraphiQL>
  )
}
