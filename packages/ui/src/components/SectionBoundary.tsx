"use client"

import { CircleAlertIcon } from "lucide-react"
import { Component, type ReactNode } from "react"

import { Alert, AlertAction, AlertTitle } from "./Alert.tsx"
import { Button } from "./Button.tsx"
import { useT } from "@deployyy/ui/I18n"

/** The failure of one page section, in place of the section. */
export function SectionError({
  name,
  retry,
}: {
  name: string
  retry?: () => void
}) {
  const t = useT()
  return (
    <Alert variant="destructive" data-testid="section-error">
      <CircleAlertIcon aria-hidden />
      <AlertTitle>{t("{name} could not load", { name })}</AlertTitle>
      {retry ? (
        <AlertAction>
          <Button variant="secondary" size="sm" onClick={retry}>
            {t("Reload")}
          </Button>
        </AlertAction>
      ) : null}
    </Alert>
  )
}

/** Error boundary of one page section: the rest of the page renders. */
export class SectionBoundary extends Component<
  { name: string; children?: ReactNode },
  { hasError: boolean }
> {
  override state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  override render() {
    if (this.state.hasError) {
      return (
        <SectionError
          name={this.props.name}
          retry={() => this.setState({ hasError: false })}
        />
      )
    }
    return this.props.children
  }
}
