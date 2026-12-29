"use client"

import {
  CheckIcon,
  MailIcon,
  MoreHorizontalIcon,
  PlusIcon,
  ShieldCheckIcon,
  ShieldOffIcon,
  Trash2Icon,
  UserCogIcon,
  UserIcon,
  UsersIcon,
  XIcon,
} from "lucide-react"
import { useMemo, useState, useTransition, type ReactNode } from "react"
import {
  useLazyLoadQuery,
  useMutation,
  usePaginationFragment,
} from "react-relay"

import { ConnectionTable } from "@deployyy/relay/ConnectionTable"
import { useMutationForm } from "@deployyy/relay/form"
import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { Badge } from "@deployyy/ui/Badge"
import { Button } from "@deployyy/ui/Button"
import type { DataTableColumn } from "@deployyy/ui/DataTable"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogFormFooter,
  DialogHeader,
  DialogTitle,
} from "@deployyy/ui/Dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@deployyy/ui/DropdownMenu"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { RadioGroupField } from "@deployyy/ui/form/choiceFields"
import { FieldVariant } from "@deployyy/ui/form/fieldVariant"
import {
  FormErrorSnackbar,
  FormSuccessSnackbar,
  SubmitButton,
} from "@deployyy/ui/form/formStatus"
import { TextField } from "@deployyy/ui/form/textFields"
import { toast } from "@deployyy/ui/lib/toast"
import { useT } from "@deployyy/ui/I18n"

import { DateFormat } from "../../intl/DateTimeFormat.tsx"
import { TeamPage } from "../../shell/ConsolePage.tsx"
import TeamMembersQueryNode, {
  type TeamMembersQuery,
} from "../../__generated__/TeamMembersQuery.graphql.ts"
import TeamMembers_teamNode, {
  type TeamMembers_team$data,
  type TeamMembers_team$key,
} from "../../__generated__/TeamMembers_team.graphql.ts"
import TeamMemberInviteMutationNode, {
  type TeamMemberInviteMutation,
} from "../../__generated__/TeamMemberInviteMutation.graphql.ts"
import TeamMemberRoleChangeMutationNode, {
  type TeamMemberRoleChangeMutation,
} from "../../__generated__/TeamMemberRoleChangeMutation.graphql.ts"
import TeamMemberRemoveMutationNode, {
  type TeamMemberRemoveMutation,
} from "../../__generated__/TeamMemberRemoveMutation.graphql.ts"
import TeamMemberInvitationResendMutationNode, {
  type TeamMemberInvitationResendMutation,
} from "../../__generated__/TeamMemberInvitationResendMutation.graphql.ts"
import TeamAccessApproveMutationNode, {
  type TeamAccessApproveMutation,
} from "../../__generated__/TeamAccessApproveMutation.graphql.ts"
import TeamAccessDeclineMutationNode, {
  type TeamAccessDeclineMutation,
} from "../../__generated__/TeamAccessDeclineMutation.graphql.ts"

type MemberNode = NonNullable<
  NonNullable<TeamMembers_team$data["members"]>["edges"][number]["node"]
>
type TeamRole = "OWNER" | "DEVELOPER" | "VIEWER"

const ROLE_LABELS: Record<string, string> = {
  OWNER: "Owner",
  DEVELOPER: "Developer",
  VIEWER: "Viewer",
  BILLING: "Billing",
}

export function TeamMembersPage({
  slug,
  extraSections,
}: {
  slug: string
  extraSections?: ReactNode
}) {
  const t = useT()
  const [fetchKey, setFetchKey] = useState(0)
  const data = useLazyLoadQuery<TeamMembersQuery>(
    TeamMembersQueryNode,
    { slug },
    { fetchPolicy: "store-and-network", fetchKey }
  )
  const team = data.team

  const [inviteOpen, setInviteOpen] = useState(false)
  const [invitedAccount, setInvitedAccount] = useState("")
  const inviteForm = useMutationForm<
    TeamMemberInviteMutation,
    { account: string; role: TeamRole }
  >(TeamMemberInviteMutationNode, {
    defaultValues: { account: "", role: "DEVELOPER" },
  })

  if (!team) {
    return (
      <TeamPage width="base" title={t("Members")}>
        <Alert variant="destructive">
          <AlertTitle>{t("Team not found")}</AlertTitle>
          <AlertDescription>
            {t("You do not have access to this team or it no longer exists.")}
          </AlertDescription>
        </Alert>
      </TeamPage>
    )
  }

  const inviteAbility = team.actions.memberInvite
  const availableRoles: TeamRole[] =
    team.rolePermissions.length > 0
      ? (team.rolePermissions.map((rp) => rp.role) as TeamRole[])
      : ["OWNER", "DEVELOPER", "VIEWER"]

  return (
    <TeamPage
      width="base"
      title={t("Members")}
      actions={
        <Button
          size="sm"
          disabled={!inviteAbility.allowed}
          title={inviteAbility.message ?? undefined}
          onClick={() => {
            inviteForm.reset({ account: "", role: "DEVELOPER" })
            setInviteOpen(true)
          }}
          data-testid="member-invite-open"
        >
          <PlusIcon data-icon="inline-start" />
          {t("Invite member")}
        </Button>
      }
    >
      <MemberConnectionTable
        teamId={team.id}
        teamKey={team}
        availableRoles={availableRoles}
        onMutated={() => setFetchKey((k) => k + 1)}
      />

      {extraSections}

      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle icon={UserIcon}>{t("Invite member")}</DialogTitle>
          </DialogHeader>
          <FieldVariant value="pill">
            <form
              noValidate
              className="grid gap-2"
              onSubmit={inviteForm.handleMutation(
                async ({ account, role }, mutate) => {
                  const trimmed = account.trim()
                  const result = await mutate({
                    variables: {
                      input: {
                        teamId: team.id,
                        account: trimmed,
                        role,
                      },
                    },
                  })
                  if (!result) return
                  setInvitedAccount(trimmed)
                  setInviteOpen(false)
                  setFetchKey((k) => k + 1)
                }
              )}
            >
              <TextField
                control={inviteForm.control}
                name="account"
                label={t("Email or login")}
                autoComplete="off"
                spellCheck={false}
                placeholder={t("colleague@company.com")}
                required
              />
              <RadioGroupField
                control={inviteForm.control}
                name="role"
                label={t("Role")}
                options={availableRoles.map((role) => ({
                  value: role,
                  label: t.message(ROLE_LABELS[role] ?? role),
                }))}
                required
              />
              <DialogFormFooter
                form={inviteForm}
                submit={
                  <SubmitButton control={inviteForm.control}>
                    {t("Invite member")}
                  </SubmitButton>
                }
              />
            </form>
          </FieldVariant>
        </DialogContent>
      </Dialog>

      <FormErrorSnackbar control={inviteForm.control} />
      <FormSuccessSnackbar control={inviteForm.control}>
        {t("Invited {account}", { account: invitedAccount })}
      </FormSuccessSnackbar>
    </TeamPage>
  )
}

function MemberConnectionTable({
  teamId,
  teamKey,
  availableRoles,
  onMutated,
}: {
  teamId: string
  teamKey: TeamMembers_team$key
  availableRoles: TeamRole[]
  onMutated: () => void
}) {
  const t = useT()
  const pagination = usePaginationFragment(TeamMembers_teamNode, teamKey)
  const { data, refetch } = pagination
  const [refreshing, startTransition] = useTransition()

  const [roleTarget, setRoleTarget] = useState<MemberNode | null>(null)
  const [roleUpdatedName, setRoleUpdatedName] = useState("")
  const [removeTarget, setRemoveTarget] = useState<MemberNode | null>(null)

  const roleForm = useMutationForm<
    TeamMemberRoleChangeMutation,
    { role: TeamRole }
  >(TeamMemberRoleChangeMutationNode, {
    defaultValues: { role: "DEVELOPER" },
  })
  const [commitRemove, removing] = useMutation<TeamMemberRemoveMutation>(
    TeamMemberRemoveMutationNode
  )
  const [commitResend] = useMutation<TeamMemberInvitationResendMutation>(
    TeamMemberInvitationResendMutationNode
  )
  const [commitApprove] = useMutation<TeamAccessApproveMutation>(
    TeamAccessApproveMutationNode
  )
  const [commitDecline] = useMutation<TeamAccessDeclineMutation>(
    TeamAccessDeclineMutationNode
  )

  const refresh = () => {
    startTransition(() => {
      refetch({ count: 25, cursor: null }, { fetchPolicy: "network-only" })
      onMutated()
    })
  }

  const members: MemberNode[] = useMemo(
    () =>
      (data.members?.edges ?? [])
        .map((e) => e.node)
        .filter((n): n is MemberNode => Boolean(n)),
    [data.members]
  )

  const columns: DataTableColumn<MemberNode>[] = useMemo(
    () => [
      {
        id: "member",
        header: t("Member"),
        meta: { primary: true, filter: "text", filterLabel: t("Search members") },
        accessorFn: (row) => `${row.name} ${row.email ?? ""}`,
        cell: ({ row: { original } }) => (
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
              {(original.name || original.email || "?").slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0">
              <div className="truncate text-foreground">
                {original.name || original.email || original.userId}
              </div>
              {original.email ? (
                <div className="truncate text-xs text-muted-foreground">
                  {original.email}
                </div>
              ) : null}
            </div>
          </div>
        ),
      },
      {
        id: "role",
        header: t("Role"),
        accessorFn: (row) => row.role ?? (row.accessRequested ? "REQUEST" : ""),
        cell: ({ row: { original } }) => (
          <div className="flex flex-wrap items-center gap-1.5">
            {original.accessRequested ? (
              <Badge variant="warning">{t("Access request")}</Badge>
            ) : original.role ? (
              <Badge
                variant={original.role === "OWNER" ? "default" : "secondary"}
              >
                {t.message(ROLE_LABELS[original.role] ?? original.role)}
              </Badge>
            ) : null}
            {original.invitationPending ? (
              <Badge variant="outline">{t("Invited")}</Badge>
            ) : null}
          </div>
        ),
      },
      {
        id: "mfa",
        header: "2FA",
        enableSorting: false,
        cell: ({ row: { original } }) =>
          original.mfaEnabled === true ? (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400">
              <ShieldCheckIcon className="size-3.5" />
              {t("Enabled")}
            </span>
          ) : original.mfaEnabled === false ? (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <ShieldOffIcon className="size-3.5" />
              {t("Off")}
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: "joinedAt",
        header: t("Joined"),
        cell: ({ row: { original } }) =>
          original.joinedAt ? (
            <span className="text-xs text-muted-foreground">
              <DateFormat date={original.joinedAt} />
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        meta: { numeric: true },
        cell: ({ row: { original } }) => {
          if (original.accessRequested) {
            return (
              <div className="flex items-center justify-end gap-1.5">
                <Button
                  size="sm"
                  variant="default"
                  disabled={!original.actions.accessApprove?.allowed}
                  onClick={() =>
                    commitApprove({
                      variables: {
                        input: { teamId, memberId: original.id },
                      },
                      onCompleted(_r, errors) {
                        if (errors?.length) {
                          toast.error(errors[0]?.message ?? t("Failed to approve"))
                          return
                        }
                        toast.success(t("Approved {name}", { name: original.name }))
                        refresh()
                      },
                      onError: (e) => { toast.error(e.message) },
                    })
                  }
                >
                  <CheckIcon data-icon="inline-start" />
                  {t("Approve")}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={!original.actions.accessDecline?.allowed}
                  onClick={() =>
                    commitDecline({
                      variables: {
                        input: { teamId, memberId: original.id },
                      },
                      onCompleted(_r, errors) {
                        if (errors?.length) {
                          toast.error(errors[0]?.message ?? t("Failed to decline"))
                          return
                        }
                        toast.success(t("Declined {name}", { name: original.name }))
                        refresh()
                      },
                      onError: (e) => { toast.error(e.message) },
                    })
                  }
                >
                  <XIcon data-icon="inline-start" />
                  {t("Decline")}
                </Button>
              </div>
            )
          }

          const canChange = Boolean(original.actions.roleChange?.allowed)
          const canResend = Boolean(
            original.invitationPending &&
              original.actions.invitationResend?.allowed
          )
          const canRemove = Boolean(original.actions.remove?.allowed)
          if (!canChange && !canResend && !canRemove) return null

          return (
            <div className="flex justify-end">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={t("Actions for {name}", { name: original.name })}
                    />
                  }
                >
                  <MoreHorizontalIcon className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {canChange ? (
                    <DropdownMenuItem
                      onClick={() => {
                        roleForm.reset({
                          role: (original.role as TeamRole) ?? "DEVELOPER",
                        })
                        setRoleTarget(original)
                      }}
                    >
                      <UserCogIcon />
                      {t("Change role")}
                    </DropdownMenuItem>
                  ) : null}
                  {canResend ? (
                    <DropdownMenuItem
                      onClick={() =>
                        commitResend({
                          variables: {
                            input: { teamId, memberId: original.id },
                          },
                          onCompleted(_r, errors) {
                            if (errors?.length) {
                              toast.error(errors[0]?.message ?? t("Resend failed"))
                              return
                            }
                            toast.success(t("Resent invite to {account}", {
                                account: original.email || original.name,
                              }))
                          },
                          onError: (e) => { toast.error(e.message) },
                        })
                      }
                    >
                      <MailIcon />
                      {t("Resend invitation")}
                    </DropdownMenuItem>
                  ) : null}
                  {canRemove ? (
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => setRemoveTarget(original)}
                    >
                      <Trash2Icon />
                      {t("Remove member")}
                    </DropdownMenuItem>
                  ) : null}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        },
      },
    ],
    [commitApprove, commitDecline, commitResend, teamId]
  )

  return (
    <div aria-busy={refreshing}>
      <ConnectionTable
        id="team-members"
        columns={columns}
        data={members}
        getRowId={(row) => row.id}
        pagination={pagination}
        pageSize={25}
        emptyLabel={t("No members")}
        testId="member-table"
      />

      <Dialog
        open={Boolean(roleTarget)}
        onOpenChange={(open) => !open && setRoleTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle icon={UserCogIcon}>
              {t("Change role for {name}", { name: roleTarget?.name })}
            </DialogTitle>
          </DialogHeader>
          <FieldVariant value="pill">
            <form
              noValidate
              className="grid gap-2"
              onSubmit={roleForm.handleMutation(async ({ role }, mutate) => {
                if (!roleTarget) return
                const result = await mutate({
                  variables: {
                    input: {
                      teamId,
                      memberId: roleTarget.id,
                      role,
                    },
                  },
                })
                if (!result) return
                setRoleUpdatedName(roleTarget.name || roleTarget.email || t("member"))
                setRoleTarget(null)
                refresh()
              })}
            >
              <RadioGroupField
                control={roleForm.control}
                name="role"
                label={t("Role")}
                options={availableRoles.map((role) => ({
                  value: role,
                  label: t.message(ROLE_LABELS[role] ?? role),
                }))}
                required
              />
              <DialogFormFooter
                form={roleForm}
                submit={
                  <SubmitButton control={roleForm.control}>
                    {t("Save role")}
                  </SubmitButton>
                }
              />
            </form>
          </FieldVariant>
        </DialogContent>
      </Dialog>

      <FormErrorSnackbar control={roleForm.control} />
      <FormSuccessSnackbar control={roleForm.control}>
        {t("Updated role for {name}", { name: roleUpdatedName })}
      </FormSuccessSnackbar>

      <Dialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle icon={Trash2Icon}>
              {t("Remove {name}", { name: removeTarget?.name })}
            </DialogTitle>
            <DialogDescription>
              {t("They will lose access to this team across every Deployyy product.")}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoveTarget(null)}>
              {t("Cancel")}
            </Button>
            <Button
              tone="critical"
              loading={removing}
              onClick={() => {
                if (!removeTarget) return
                commitRemove({
                  variables: {
                    input: { teamId, memberId: removeTarget.id },
                  },
                  onCompleted(_r, errors) {
                    if (errors?.length) {
                      toast.error(errors[0]?.message ?? t("Removal failed"))
                      return
                    }
                    toast.success(t("Removed {name}", { name: removeTarget.name }))
                    setRemoveTarget(null)
                    refresh()
                  },
                  onError: (e) => { toast.error(e.message) },
                })
              }}
            >
              {t("Remove")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
