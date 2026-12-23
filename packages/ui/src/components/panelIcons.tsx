import type { SVGProps } from "react"

/**
 * Sidebar trigger icons; lucide's panel icons do not show the direction.
 * Same geometry as lucide (24×24 viewBox, stroke-width 2, round caps,
 * `currentColor`); the caller sizes them.
 */

/** Lucide's SVG attributes. */
const strokes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const

/** Arrow towards the edge the panel collapses to. */
export function PanelCollapseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...strokes} {...props}>
      <path d="M21 6h-9" />
      <path d="M21 12H4" />
      <path d="M21 18h-9" />
      <path d="m8 8-4 4 4 4" />
    </svg>
  )
}

/** `PanelCollapseIcon` mirrored. */
export function PanelExpandIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...strokes} {...props}>
      <path d="M3 6h9" />
      <path d="M3 12h17" />
      <path d="M3 18h9" />
      <path d="m16 8 4 4-4 4" />
    </svg>
  )
}
