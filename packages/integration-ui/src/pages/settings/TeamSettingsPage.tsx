"use client"

import { useRouter, useT } from "@deployyy/ui/I18n"
import {
  CheckCircle2Icon,
  DownloadIcon,
  FileTextIcon,
  ShieldCheckIcon,
  Trash2Icon,
  Undo2Icon,
} from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import { useLazyLoadQuery, useMutation } from "react-relay"

import { useMutationForm } from "@deployyy/relay/form"
import { ActionList, ActionListRow } from "@deployyy/ui/ActionList"
import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { Badge } from "@deployyy/ui/Badge"
import { Button } from "@deployyy/ui/Button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFormFooter,
  DialogHeader,
  DialogTitle,
} from "@deployyy/ui/Dialog"
import { Field, FieldDescription, FieldLabel } from "@deployyy/ui/Field"
import { FieldVariant } from "@deployyy/ui/form/fieldVariant"
import {
  FormErrorSnackbar,
  FormSuccessSnackbar,
  SubmitButton,
} from "@deployyy/ui/form/formStatus"
import { TextField } from "@deployyy/ui/form/textFields"
import { Input } from "@deployyy/ui/Input"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import { Switch } from "@deployyy/ui/Switch"
import { toast } from "@deployyy/ui/lib/toast"

import {
  ACCOUNT_HREF,
  teamSettingsHref,
  usePlatformApp,
} from "../../context/PlatformAppContext.tsx"
import { DateFormat } from "../../intl/DateTimeFormat.tsx"
import { SaveBar } from "../../shell/SaveBar.tsx"
import { TeamPage } from "../../shell/ConsolePage.tsx"
import TeamSettingsQueryNode, {
  type TeamSettingsQuery,
} from "../../__generated__/TeamSettingsQuery.graphql.ts"
import TeamSettingsUpdateMutationNode, {
  type TeamSettingsUpdateMutation,
} from "../../__generated__/TeamSettingsUpdateMutation.graphql.ts"
import TeamLegalAcceptMutationNode, {
  type TeamLegalAcceptMutation,
} from "../../__generated__/TeamLegalAcceptMutation.graphql.ts"
import TeamDeletionRequestMutationNode, {
  type TeamDeletionRequestMutation,
} from "../../__generated__/TeamDeletionRequestMutation.graphql.ts"
import TeamDeletionCancelMutationNode, {
  type TeamDeletionCancelMutation,
} from "../../__generated__/TeamDeletionCancelMutation.graphql.ts"

export function TeamSettingsPage({
  slug,
  extraSections,
}: {
  slug: string
  extraSections?: ReactNode
}) {
  const t = useT()
  const router = useRouter()
  const { legalBaseUrl } = usePlatformApp()
  const data = useLazyLoadQuery<TeamSettingsQuery>(
    TeamSettingsQueryNode,
    { slug },
    { fetchPolicy: "store-and-network" }
  )
  const team = data.team

  useEffect(() => {
    if (!team) return
    if (team.personal) {
      router.replace(ACCOUNT_HREF)
    } else if (team.slug !== slug) {
      router.replace(teamSettingsHref(team.slug))
    }
  }, [router, slug, team])

  const [displayName, setDisplayName] = useState(team?.displayName ?? "")
  const [teamSlug, setTeamSlug] = useState(team?.slug ?? "")
  const [iconUrl, setIconUrl] = useState(team?.iconUrl ?? "")
  const [requireMfa, setRequireMfa] = useState(Boolean(team?.requireMfa))
  const [exporting, setExporting] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  useEffect(() => {
    if (!team) return
    setDisplayName(team.displayName ?? "")
    setTeamSlug(team.slug)
    setIconUrl(team.iconUrl ?? "")
    setRequireMfa(Boolean(team.requireMfa))
  }, [team])

  const [commitUpdate, updating] = useMutation<TeamSettingsUpdateMutation>(
    TeamSettingsUpdateMutationNode
  )
  const [commitLegal, acceptingLegal] = useMutation<TeamLegalAcceptMutation>(
    TeamLegalAcceptMutationNode
  )
  const deleteForm = useMutationForm<
    TeamDeletionRequestMutation,
    { confirmSlug: string }
  >(TeamDeletionRequestMutationNode, {
    defaultValues: { confirmSlug: "" },
  })
  const [commitDeleteCancel, cancellingDelete] =
    useMutation<TeamDeletionCancelMutation>(TeamDeletionCancelMutationNode)

  if (!team) {
    return (
      <TeamPage width="small" title={t("Settings")}>
        <Alert variant="destructive">
          <AlertTitle>{t("Team not found")}</AlertTitle>
          <AlertDescription>
            {t("You do not have access to this team or it no longer exists.")}
          </AlertDescription>
        </Alert>
      </TeamPage>
    )
  }

  const changed =
    displayName !== (team.displayName ?? "") ||
    teamSlug !== team.slug ||
    iconUrl !== (team.iconUrl ?? "") ||
    requireMfa !== Boolean(team.requireMfa)

  const canUpdate = team.actions.update.allowed

  const discard = () => {
    setDisplayName(team.displayName ?? "")
    setTeamSlug(team.slug)
    setIconUrl(team.iconUrl ?? "")
    setRequireMfa(Boolean(team.requireMfa))
  }

  const save = () => {
    commitUpdate({
      variables: {
        input: {
          teamId: team.id,
          settings: {
            displayName: displayName.trim(),
            slug: teamSlug.trim(),
            iconUrl: iconUrl.trim() || null,
            requireMfa,
          },
        },
      },
      onCompleted(resp, errors) {
        if (errors?.length) {
          toast.error(errors[0]?.message ?? t("Failed to save team settings"))
          return
        }
        toast.success(t("Team settings saved"))
        const nextSlug = resp.teamUpdate.team?.slug
        if (nextSlug && nextSlug !== slug) {
          router.replace(teamSettingsHref(nextSlug))
        }
      },
      onError(err) {
        toast.error(err.message)
      },
    })
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      const res = await fetch(
        `/api/team/export.json?teamId=${encodeURIComponent(team.id)}`
      )
      if (!res.ok) {
        throw new Error(t("Export failed (HTTP {status})", { status: res.status }))
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${team.slug}-export.json`
      a.click()
      URL.revokeObjectURL(url)
      toast.success(t("Downloaded team export"))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : t("Team export failed"))
    } finally {
      setExporting(false)
    }
  }

  const saveBar = changed ? (
    <div
      role="region"
      aria-label={t("Unsaved changes")}
      data-testid="save-bar"
      className="dark flex items-center gap-2 rounded-container bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-lg ring-1 ring-white/10"
    >
      <span className="pr-2 font-medium whitespace-nowrap">
        {t("Unsaved changes")}
      </span>
      <Button
        type="button"
        variant="secondary"
        size="sm"
        disabled={updating}
        onClick={discard}
      >
        {t("Discard")}
      </Button>
      <Button
        type="button"
        size="sm"
        loading={updating}
        disabled={!canUpdate}
        title={team.actions.update.message ?? undefined}
        onClick={save}
      >
        {t("Save")}
      </Button>
    </div>
  ) : null

  return (
    <TeamPage width="small" title={t("Settings")} saveBar={saveBar}>
      {team.deletion.requestedAt ? (
        <Alert variant="destructive">
          <AlertTitle>{t("Team scheduled for deletion")}</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>
              {team.deletion.message ||
                t("Permanent deletion follows after {days} days.", {
                  days: team.deletion.graceDays,
                })}
              {team.deletion.hardDeleteAfter ? (
                <>
                  {" "}
                  {t("Scheduled for {date}.", {
                    date: <DateFormat date={team.deletion.hardDeleteAfter} />,
                  })}
                </>
              ) : null}
            </span>
            {team.actions.cancelDeletion.allowed ? (
              <Button
                size="sm"
                variant="secondary"
                loading={cancellingDelete}
                onClick={() =>
                  commitDeleteCancel({
                    variables: { input: { teamId: team.id } },
                    onCompleted(_r, errors) {
                      if (errors?.length) {
                        toast.error(errors[0]?.message ?? t("Could not cancel deletion"))
                        return
                      }
                      toast.success(t("Team deletion cancelled"))
                    },
                    onError: (e) => { toast.error(e.message) },
                  })
                }
              >
                <Undo2Icon data-icon="inline-start" />
                {t("Cancel deletion")}
              </Button>
            ) : null}
          </AlertDescription>
        </Alert>
      ) : null}

      <SettingsCard
        title={t("Team identity")}
        description={t("Name, URL address, and icon shared across every Deployyy product.")}
      >
        <div className="grid gap-4">
          <div className="flex items-center gap-3">
            {team.icon || iconUrl ? (
              <img
                src={iconUrl || team.icon || ""}
                alt=""
                className="size-10 rounded-element border border-border object-cover"
              />
            ) : (
              <span className="flex size-10 items-center justify-center rounded-element border border-border bg-muted text-sm font-semibold">
                {(displayName || team.slug).slice(0, 2).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">
                {displayName || team.slug}
              </div>
              <div className="truncate font-mono text-xs text-muted-foreground">
                /{teamSlug || team.slug}
              </div>
            </div>
          </div>

          <Field>
            <FieldLabel htmlFor="team-display-name">{t("Display name")}</FieldLabel>
            <Input
              id="team-display-name"
              value={displayName}
              disabled={!canUpdate}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="team-slug">{t("URL slug")}</FieldLabel>
            <Input
              id="team-slug"
              value={teamSlug}
              disabled={!canUpdate}
              onChange={(e) => setTeamSlug(e.target.value)}
              className="font-mono"
            />
            <FieldDescription>
              {t("Used in URLs across all Deployyy products. Changing it redirects saved links automatically.")}
            </FieldDescription>
          </Field>

          <Field>
            <FieldLabel htmlFor="team-icon-url">{t("Icon URL")}</FieldLabel>
            <Input
              id="team-icon-url"
              type="url"
              placeholder="https://example.com/logo.png"
              value={iconUrl}
              disabled={!canUpdate}
              onChange={(e) => setIconUrl(e.target.value)}
            />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard
        title={t("Security")}
        description={t("Require every member of this team to sign in with multi-factor authentication.")}
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <div>
              <div className="text-sm font-medium">
                {t("Require two-factor authentication")}
              </div>
              <p className="text-xs text-muted-foreground">
                {t("Members without a second factor will be prompted to enroll passkeys or an authenticator app before accessing this team.")}
              </p>
            </div>
          </div>
          <Switch
            checked={requireMfa}
            disabled={!canUpdate}
            onCheckedChange={setRequireMfa}
            aria-label={t("Require two-factor authentication")}
          />
        </div>
      </SettingsCard>

      {team.legal ? (
        <SettingsCard
          title={t("Legal agreements")}
          description={t("Platform terms and data processing agreements for this team.")}
          action={
            team.legal.required && team.actions.acceptLegal.allowed ? (
              <Button
                size="sm"
                loading={acceptingLegal}
                onClick={() =>
                  commitLegal({
                    variables: {
                      input: {
                        teamId: team.id,
                        version: team.legal!.current,
                      },
                    },
                    onCompleted(_r, errors) {
                      if (errors?.length) {
                        toast.error(errors[0]?.message ?? t("Failed to accept legal terms"))
                        return
                      }
                      toast.success(t("Legal terms accepted"))
                    },
                    onError: (e) => { toast.error(e.message) },
                  })
                }
              >
                {t("Accept version {version}", { version: team.legal.current })}
              </Button>
            ) : undefined
          }
          note={
            team.legal.accepted ? (
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2Icon className="size-3.5 text-emerald-600" />
                {t("Accepted version {version} on {date}", {
                  version: team.legal.accepted.version,
                  date: <DateFormat date={team.legal.accepted.at} />,
                })}
              </span>
            ) : (
              t("Not yet accepted")
            )
          }
        >
          <ul className="divide-y divide-border-secondary">
            {team.legal.documents.map((doc) => {
              const href = doc.href.startsWith("http")
                ? doc.href
                : `${(legalBaseUrl ?? "https://deployyy.com").replace(/\/$/, "")}${doc.href}`
              return (
                <li
                  key={doc.slug}
                  className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                >
                  <span className="inline-flex items-center gap-2 text-sm">
                    <FileTextIcon className="size-4 text-muted-foreground" />
                    {doc.title}
                  </span>
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    {t("Read document")}
                  </a>
                </li>
              )
            })}
          </ul>
        </SettingsCard>
      ) : null}

      {extraSections}

      <ActionList title={t("Actions")}>
        <ActionListRow
          icon={<DownloadIcon />}
          loading={exporting}
          disabled={exporting || !team.actions.dataExport.allowed}
          title={team.actions.dataExport.message ?? undefined}
          description={t("Download a JSON archive of team members, settings, audit records, and invoices")}
          onClick={handleExport}
          data-testid="settings-export-open"
        >
          {t("Download team export")}
        </ActionListRow>
        {!team.deletion.requestedAt ? (
          <ActionListRow
            icon={<Trash2Icon />}
            tone="critical"
            disabled={!team.actions.requestDeletion.allowed}
            title={team.actions.requestDeletion.message ?? undefined}
            description={t(
                      "Schedules permanent deletion after a {days}-day grace period",
                      { days: team.deletion.graceDays }
                    )}
            onClick={() => {
              deleteForm.reset({ confirmSlug: "" })
              setDeleteOpen(true)
            }}
            data-testid="settings-deletion-open"
          >
            {t("Delete team")}
          </ActionListRow>
        ) : null}
      </ActionList>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle icon={Trash2Icon}>
              {t("Delete {name}", { name: team.displayName || team.slug })}
            </DialogTitle>
            <DialogDescription>
              {t(
                "Permanent deletion follows after {days} days. Type {slug} to confirm.",
                {
                  days: team.deletion.graceDays,
                  slug: (
                    <span className="font-mono font-medium">{team.slug}</span>
                  ),
                }
              )}
            </DialogDescription>
          </DialogHeader>
          <FieldVariant value="pill">
            <form
              noValidate
              className="grid gap-2"
              onSubmit={deleteForm.handleMutation(
                async ({ confirmSlug }, mutate) => {
                  const result = await mutate({
                    variables: {
                      input: { teamId: team.id, confirmSlug: confirmSlug.trim() },
                    },
                  })
                  if (!result) return
                  setDeleteOpen(false)
                }
              )}
            >
              <TextField
                control={deleteForm.control}
                name="confirmSlug"
                label={t("Team slug")}
                placeholder={team.slug}
                autoComplete="off"
                spellCheck={false}
                required
                rules={{
                  validate: (value) =>
                    String(value).trim() === team.slug ||
                    t("Type {slug} to confirm", { slug: team.slug }),
                }}
              />
              <DialogFormFooter
                form={deleteForm}
                submit={
                  <SubmitButton control={deleteForm.control} tone="critical">
                    {t("Delete team")}
                  </SubmitButton>
                }
              />
            </form>
          </FieldVariant>
        </DialogContent>
      </Dialog>

      <FormErrorSnackbar control={deleteForm.control} />
      <FormSuccessSnackbar control={deleteForm.control}>
        {t("Team scheduled for deletion")}
      </FormSuccessSnackbar>
    </TeamPage>
  )
}
