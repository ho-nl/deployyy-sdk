// Recipe instructions: headings, paragraphs, lists, links, bold, inline code and code blocks. Raw HTML stays text.

export type MarkdownInline =
  | { kind: "text"; text: string }
  | { kind: "code"; text: string }
  | { kind: "strong"; children: MarkdownInline[] }
  | { kind: "link"; href: string; children: MarkdownInline[] }

export type MarkdownBlock =
  | { kind: "heading"; level: number; children: MarkdownInline[] }
  | { kind: "paragraph"; children: MarkdownInline[] }
  | { kind: "list"; ordered: boolean; items: MarkdownInline[][] }
  | { kind: "code"; text: string }

const inlinePattern = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g
// A link opens another page: a relative link would open a console route, which only text of the console itself holds.
const linkPattern = /^(https?:\/\/|mailto:)/

/** Inline Markdown of `text`. `paths` allows a link to a path of the console, for text that the console writes, such as a field error. */
export function parseInline(text: string, paths = false): MarkdownInline[] {
  const out: MarkdownInline[] = []
  let last = 0
  for (const match of text.matchAll(inlinePattern)) {
    if (match.index > last)
      out.push({ kind: "text", text: text.slice(last, match.index) })
    const [whole, code, strong, label, href] = match
    if (code !== undefined) out.push({ kind: "code", text: code })
    else if (strong !== undefined)
      out.push({ kind: "strong", children: parseInline(strong, paths) })
    else if (
      label !== undefined &&
      href !== undefined &&
      (linkPattern.test(href) || (paths && /^\/(?!\/)/.test(href)))
    )
      out.push({ kind: "link", href, children: parseInline(label, paths) })
    else out.push({ kind: "text", text: whole })
    last = match.index + whole.length
  }
  if (last < text.length) out.push({ kind: "text", text: text.slice(last) })
  return out
}

export function parseMarkdown(markdown: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = []
  let paragraph: string[] = []
  let list: { ordered: boolean; items: MarkdownInline[][] } | null = null
  let fence: string[] | null = null
  const close = () => {
    if (paragraph.length)
      blocks.push({
        kind: "paragraph",
        children: parseInline(paragraph.join(" ")),
      })
    if (list) blocks.push({ kind: "list", ...list })
    paragraph = []
    list = null
  }
  for (const line of markdown.split("\n")) {
    if (fence) {
      if (line.trim().startsWith("```")) {
        blocks.push({ kind: "code", text: fence.join("\n") })
        fence = null
      } else fence.push(line)
      continue
    }
    const trimmed = line.trim()
    const heading = /^(#{1,6})\s+(.*)$/.exec(trimmed)
    const item = /^(?:([-*])|\d+\.)\s+(.*)$/.exec(trimmed)
    if (trimmed.startsWith("```")) {
      close()
      fence = []
    } else if (trimmed === "") close()
    else if (heading) {
      close()
      blocks.push({
        kind: "heading",
        level: heading[1].length,
        children: parseInline(heading[2]),
      })
    } else if (item) {
      const ordered = item[1] === undefined
      if (paragraph.length || (list && list.ordered !== ordered)) close()
      list ??= { ordered, items: [] }
      list.items.push(parseInline(item[2]))
    } else if (list && /^\s/.test(line)) {
      const items = list.items
      items[items.length - 1] = [
        ...items[items.length - 1],
        { kind: "text", text: " " },
        ...parseInline(trimmed),
      ]
    } else {
      if (list) close()
      paragraph.push(trimmed)
    }
  }
  if (fence) blocks.push({ kind: "code", text: fence.join("\n") })
  close()
  return blocks
}

const placeholderPattern = /\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g

/** Splits text at each `${NAME}` of names: a string is text, an object a placeholder. */
export function splitPlaceholders(
  text: string,
  names: readonly string[]
): (string | { name: string })[] {
  const out: (string | { name: string })[] = []
  let last = 0
  for (const match of text.matchAll(placeholderPattern)) {
    if (!names.includes(match[1])) continue
    if (match.index > last) out.push(text.slice(last, match.index))
    out.push({ name: match[1] })
    last = match.index + match[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}
