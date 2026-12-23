import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// The font sizes, shadows and corner shapes of globals.css and the enter scale of tw-animate-css; tailwind-merge reads an unknown `text-*` as a colour.
const twMerge = extendTailwindMerge<"corner-shape" | "enter-scale">({
  extend: {
    theme: {
      text: ["heading", "page-title", "caption", "metric"],
      shadow: [
        "container",
        "input",
        "input-hover",
        "input-strong",
        "input-strong-hover",
        "input-focus",
        "input-critical",
        "input-critical-focus",
        "input-disabled",
        "button",
        "button-page",
        "button-primary",
        "button-primary-critical",
        "button-primary-critical-hover",
        "button-primary-critical-inset",
        "button-inset",
        "choice-checked",
        "popover",
        "dialog",
        "toast",
      ],
      radius: [
        "container",
        "control",
        "element",
        "option",
        "tag",
        "popover",
        "dialog",
      ],
    },
    classGroups: {
      "corner-shape": ["corner-superellipse", "corner-round"],
      "enter-scale": [{ "zoom-in": [(value: string) => /^\d+$/.test(value)] }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
