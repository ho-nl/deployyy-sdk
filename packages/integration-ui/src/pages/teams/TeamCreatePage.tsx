"use client"

import { Building2Icon, FileTextIcon } from "lucide-react"
import { useState } from "react"
import { useLazyLoadQuery, useMutation } from "react-relay"

import { refreshTeamsHref } from "@deployyy/integration-gateway/auth/href"
import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { Button } from "@deployyy/ui/Button"
import { Checkbox } from "@deployyy/ui/Checkbox"
import { Field, FieldDescription, FieldLabel } from "@deployyy/ui/Field"
import { Input } from "@deployyy/ui/Input"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import { toast } from "@deployyy/ui/lib/toast"

import { usePlatformApp } from "../../context/PlatformAppContext.tsx"
import { ConsolePage } from "../../shell/ConsolePage.tsx"
import TeamCreateQueryNode, {
  type TeamCreateQuery,
} from "../../__generated__/TeamCreateQuery.graphql.ts"
import TeamCreateMutationNode, {
  type TeamCreateMutation,
} from "../../__generated__/TeamCreateMutation.graphql.ts"

export function TeamCreatePage() {
  const { homeHref, legalBaseUrl } = usePlatformApp()
  const { viewer } = useLazyLoadQuery<TeamCreateQuery>(
    TeamCreateQueryNode,
    {},
    { fetchPolicy: "store-and-network" }
  )
  const [name, setName] = useState("")
  const [iconUrl, setIconUrl] = useState("")
  const [accepted, setAccepted] = useState(false)
  const [commitCreate, creating] = useMutation<TeamCreateMutation>(
    TeamCreateMutationNode
  )

  const creation = viewer?.teamCreation
  if (!creation) {
    return (
      <ConsolePage width="small" title="Create team">
        <Alert>
          <AlertTitle>Sign in required</AlertTitle>
          <AlertDescription>
            Sign in to create a new team.
          </AlertDescription>
        </Alert>
      </ConsolePage>
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !accepted) return
    commitCreate({
      variables: {
        input: {
          name: name.trim(),
          ...(iconUrl.trim() ? { iconUrl: iconUrl.trim() } : {}),
          acceptLegalVersion: creation.legalVersion,
        },
      },
      onCompleted(resp, errors) {
        if (errors?.length) {
          toast.error(errors[0]?.message ?? "Could not create team")
          return
        }
        const slug =
          resp.teamCreate.provisioning.status?.slug ||
          resp.teamCreate.resourceName
        const target = homeHref
          ? homeHref(slug)
          : `/${encodeURIComponent(slug)}`
        toast.success(`Team "${name.trim()}" created`)
        window.location.href = refreshTeamsHref(target, slug)
      },
      onError: (err) => { toast.error(err.message) },
    })
  }

  return (
    <ConsolePage width="small" title="Create team">
      {!creation.allowed ? (
        <Alert variant="warning">
          <AlertTitle>Team creation unavailable</AlertTitle>
          <AlertDescription>
            {creation.message || "You cannot create a new team right now."}
          </AlertDescription>
        </Alert>
      ) : null}

      <form onSubmit={handleSubmit}>
        <SettingsCard
          title="New team"
          description="Teams share members, billing, audit logs, and permissions across every Deployyy product."
          action={
            <Button
              type="submit"
              size="sm"
              loading={creating}
              disabled={!creation.allowed || !name.trim() || !accepted}
            >
              <Building2Icon data-icon="inline-start" />
              Create team
            </Button>
          }
        >
          <div className="grid gap-4">
            <Field>
              <FieldLabel htmlFor="new-team-name">Team name</FieldLabel>
              <Input
                id="new-team-name"
                required
                placeholder="Acme Corp"
                value={name}
                disabled={!creation.allowed}
                onChange={(e) => setName(e.target.value)}
              />
              <FieldDescription>
                You can change the display name and URL slug anytime in team
                settings.
              </FieldDescription>
            </Field>

            <Field>
              <FieldLabel htmlFor="new-team-icon">
                Icon URL (optional)
              </FieldLabel>
              <Input
                id="new-team-icon"
                type="url"
                placeholder="https://example.com/logo.png"
                value={iconUrl}
                disabled={!creation.allowed}
                onChange={(e) => setIconUrl(e.target.value)}
              />
            </Field>

            <div className="rounded-element border border-border bg-muted/40 p-3">
              <div className="mb-2 text-xs font-medium text-muted-foreground">
                Legal documents (v{creation.legalVersion})
              </div>
              <ul className="mb-3 space-y-1.5">
                {creation.documents.map((doc) => {
                  const href = doc.href.startsWith("http")
                    ? doc.href
                    : `${(legalBaseUrl ?? "https://deployyy.com").replace(/\/$/, "")}${doc.href}`
                  return (
                    <li key={doc.slug} className="flex items-center gap-2 text-xs">
                      <FileTextIcon className="size-3.5 text-muted-foreground" />
                      <a
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-primary hover:underline"
                      >
                        {doc.title}
                      </a>
                    </li>
                  )
                })}
              </ul>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={accepted}
                  onCheckedChange={(v) => setAccepted(Boolean(v))}
                />
                <span>
                  I accept these agreements on behalf of the new team.
                </span>
              </label>
            </div>
          </div>
        </SettingsCard>
      </form>
    </ConsolePage>
  )
}
