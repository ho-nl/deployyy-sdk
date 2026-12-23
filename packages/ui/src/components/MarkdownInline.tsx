import Link from "next/link"
import type { ReactNode } from "react"

import { ExternalLink } from "./ExternalLink"
import {
  parseInline,
  type MarkdownInline as Inline,
} from "../lib/markdown"

/** Inline Markdown: code, bold and links. A link to a path of the console opens in place. `text` renders each text part, such as a hidden secret in a value. */
export function MarkdownInline({
  source,
  text = (value) => value,
  paths = false,
}: {
  /** Markdown text, or the parsed parts of a block. */
  source: string | readonly Inline[]
  text?: (value: string) => ReactNode
  /** The text comes from the console, and a link to a path of the console opens in place. */
  paths?: boolean
}): ReactNode {
  return (typeof source === "string" ? parseInline(source, paths) : source).map(
    (node, index) => {
      switch (node.kind) {
        case "text":
          return <span key={index}>{text(node.text)}</span>
        case "code":
          return (
            <code key={index} className="rounded bg-muted px-1">
              {text(node.text)}
            </code>
          )
        case "strong":
          return (
            <strong key={index}>
              <MarkdownInline source={node.children} text={text} />
            </strong>
          )
        case "link":
          // A path of the console opens in place; another address opens as an external link.
          return node.href.startsWith("/") ? (
            <Link
              key={index}
              prefetch={false}
              href={node.href}
              className="underline underline-offset-2"
            >
              <MarkdownInline source={node.children} text={text} />
            </Link>
          ) : (
            <ExternalLink key={index} href={node.href}>
              <MarkdownInline source={node.children} text={text} />
            </ExternalLink>
          )
      }
    }
  )
}
