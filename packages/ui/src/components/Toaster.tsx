"use client"

import { Loader2Icon } from "lucide-react"
import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"

import {
  FLOATING_TOAST_CLASS_NAMES,
  FLOATING_TOAST_ICONS,
  FLOATING_TOAST_STYLE,
} from "./MessageStack"

const THEMES = ["light", "dark", "system"] as const

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={THEMES.find((value) => value === theme)}
      gap={6}
      closeButton
      className="toaster group"
      icons={{
        ...FLOATING_TOAST_ICONS,
        loading: <Loader2Icon className="size-4 shrink-0 animate-spin" />,
      }}
      style={{
        ...FLOATING_TOAST_STYLE,
        "--width": "min(560px, calc(100vw - 2rem))",
      }}
      toastOptions={{
        classNames: {
          ...FLOATING_TOAST_CLASS_NAMES,
          toast: `cn-toast ${FLOATING_TOAST_CLASS_NAMES.toast} right-0! w-max! max-w-[min(560px,calc(100vw-2rem))]! origin-bottom-right!`,
          content: "min-w-0! flex! flex-row! items-center!",
          title: "min-w-0! font-medium! leading-5!",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
