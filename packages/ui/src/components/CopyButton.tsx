"use client"

import { CheckIcon, CopyIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "../lib/toast.ts"
import { Button } from "./Button.tsx"
import { Tooltip, TooltipContent, TooltipTrigger } from "./Tooltip.tsx"
import { useT } from "@deployyy/ui/I18n"

/** An icon button that copies `text`, named "Copy <label>". */
export function CopyButton({
  text,
  label,
}: {
  text: string | (() => Promise<string>)
  label: string
}) {
  const t = useT()
  const [copied, setCopied] = useState(false)
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={t("Copy {label}", { label })}
            onClick={() => {
              const source =
                typeof text === "string" ? Promise.resolve(text) : text()
              navigator.clipboard
                .write([new ClipboardItem({ "text/plain": source })])
                .then(
                  () => {
                    setCopied(true)
                    setTimeout(() => setCopied(false), 2000)
                  },
                  () =>
                    source.then(
                      () =>
                        toast.error(
                          t("The browser refused clipboard access. Select the text")
                        ),
                      () => undefined
                    )
                )
            }}
          />
        }
      >
        {copied ? (
          <CheckIcon className="size-4" />
        ) : (
          <CopyIcon className="size-4" />
        )}
      </TooltipTrigger>
      <TooltipContent>{t("Copy {label}", { label })}</TooltipContent>
    </Tooltip>
  )
}
