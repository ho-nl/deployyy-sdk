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
import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { Badge } from "@deployyy/ui/Badge"
import { Button } from "@deployyy/ui/Button"
import type { DataTableColumn } from "@deployyy/ui/DataTable"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Field, FieldDescription, FieldLabel } from "@deployyy/ui/Field"
import { Input } from "@deployyy/ui/Input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@deployyy/ui/Select"
import { toast } from "@deployyy/ui/lib/toast"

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
}

export function TeamMembersPage({
  slug,
  extraSections,
}: {
  slug: string
  extraSections?: ReactNode
}) {
  const [fetchKey, setFetchKey] = useState(0)
  const data = useLazyLoadQuery<TeamMembersQuery>(
    TeamMembersQueryNode,
    { slug },
    { fetchPolicy: "store-and-network", fetchKey }
  )
  const team = data.team

  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteAccount, setInviteAccount] = useState("")
  const [inviteRole, setInviteRole] = useState<TeamRole>("DEVELOPER")
  const [commitInvite, inviting] = useMutation<TeamMemberInviteMutation>(
    TeamMemberInviteMutationNode
  )

  if (!team) {
    return (
      <TeamPage width="base" title="Members">
        <Alert variant="destructive">
          <AlertTitle>Team not found</AlertTitle>
          <AlertDescription>
            You do not have access to this team or it no longer exists.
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
      title="Members"
      actions={
        <Button
          size="sm"
          disabled={!inviteAbility.allowed}
          title={inviteAbility.message ?? undefined}
          onClick={() => {
            setInviteAccount("")
            setInviteRole("DEVELOPER")
            setInviteOpen(true)
          }}
          data-testid="member-invite-open"
        >
          <PlusIcon data-icon="inline-start" />
          Invite member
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
            <DialogTitle icon={UserIcon}>Invite member</DialogTitle>
            <DialogDescription>
              Invite someone by email address to join{" "}
              {team.displayName || team.slug}.
            </DialogDescription>
          </DialogHeader>
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (!inviteAccount.trim()) return
              commitInvite({
                variables: {
                  input: {
                    teamId: team.id,
                    account: inviteAccount.trim(),
                    role: inviteRole,
                  },
                },
                onCompleted(_resp, errors) {
                  if (errors?.length) {
                    toast.error(errors[0]?.message ?? "Failed to invite member")
                    return
                  }
                  toast.success(`Invited ${inviteAccount.trim()}`)
                  setInviteOpen(false)
                  setFetchKey((k) => k + 1)
                },
                onError: (err) => { toast.error(err.message) },
              })
            }}
          >
            <Field>
              <FieldLabel htmlFor="invite-email">Email address</FieldLabel>
              <Input
                id="invite-email"
                type="email"
                required
                placeholder="colleague@company.com"
                value={inviteAccount}
                onChange={(e) => setInviteAccount(e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="invite-role">Role</FieldLabel>
              <Select
                value={inviteRole}
                onValueChange={(v) => setInviteRole(v as TeamRole)}
              >
                <SelectTrigger id="invite-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableRoles.map((role) => (
                    <SelectItem key={role} value={role}>
                      {ROLE_LABELS[role] ?? role}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>
                Owners manage billing, members, and team settings. Developers
                work across all team products.
              </FieldDescription>
            </Field>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setInviteOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" loading={inviting}>
                Send invite
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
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
  const pagination = usePaginationFragment(TeamMembers_teamNode, teamKey)
  const { data, refetch } = pagination
  const [refreshing, startTransition] = useTransition()

  const [roleTarget, setRoleTarget] = useState<MemberNode | null>(null)
  const [nextRole, setNextRole] = useState<TeamRole>("DEVELOPER")
  const [removeTarget, setRemoveTarget] = useState<MemberNode | null>(null)

  const [commitRole, changingRole] = useMutation<TeamMemberRoleChangeMutation>(
    TeamMemberRoleChangeMutationNode
  )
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
        header: "Member",
        meta: { primary: true, filter: "text", filterLabel: "Search members" },
        accessorFn: (row) => `${row.name} ${row.email ?? ""}`,
        cell: ({ row: { original } }) => (
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-foreground">
              {(original.name || original.email || "?").slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0">
              <div className="truncate font-medium text-foreground">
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
        header: "Role",
        accessorFn: (row) => row.role ?? (row.accessRequested ? "REQUEST" : ""),
        cell: ({ row: { original } }) => (
          <div className="flex flex-wrap items-center gap-1.5">
            {original.accessRequested ? (
              <Badge variant="warning">Access request</Badge>
            ) : original.role ? (
              <Badge
                variant={original.role === "OWNER" ? "default" : "secondary"}
              >
                {ROLE_LABELS[original.role] ?? original.role}
              </Badge>
            ) : null}
            {original.invitationPending ? (
              <Badge variant="outline">Invited</Badge>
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
              Enabled
            </span>
          ) : original.mfaEnabled === false ? (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <ShieldOffIcon className="size-3.5" />
              Off
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">—</span>
          ),
      },
      {
        id: "joinedAt",
        header: "Joined",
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
                  size="xs"
                  variant="default"
                  disabled={!original.actions.accessApprove?.allowed}
                  onClick={() =>
                    commitApprove({
                      variables: {
                        input: { teamId, memberId: original.id },
                      },
                      onCompleted(_r, errors) {
                        if (errors?.length) {
                          toast.error(errors[0]?.message ?? "Failed to approve")
                          return
                        }
                        toast.success(`Approved ${original.name}`)
                        refresh()
                      },
                      onError: (e) => { toast.error(e.message) },
                    })
                  }
                >
                  <CheckIcon data-icon="inline-start" />
                  Approve
                </Button>
                <Button
                  size="xs"
                  variant="outline"
                  disabled={!original.actions.accessDecline?.allowed}
                  onClick={() =>
                    commitDecline({
                      variables: {
                        input: { teamId, memberId: original.id },
                      },
                      onCompleted(_r, errors) {
                        if (errors?.length) {
                          toast.error(errors[0]?.message ?? "Failed to decline")
                          return
                        }
                        toast.success(`Declined ${original.name}`)
                        refresh()
                      },
                      onError: (e) => { toast.error(e.message) },
                    })
                  }
                >
                  <XIcon data-icon="inline-start" />
                  Decline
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
                      aria-label={`Actions for ${original.name}`}
                    />
                  }
                >
                  <MoreHorizontalIcon className="size-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {canChange ? (
                    <DropdownMenuItem
                      onClick={() => {
                        setNextRole((original.role as TeamRole) ?? "DEVELOPER")
                        setRoleTarget(original)
                      }}
                    >
                      <UserCogIcon />
                      Change role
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
                              toast.error(errors[0]?.message ?? "Resend failed")
                              return
                            }
                            toast.success(`Resent invite to ${original.email || original.name}`)
                          },
                          onError: (e) => { toast.error(e.message) },
                        })
                      }
                    >
                      <MailIcon />
                      Resend invitation
                    </DropdownMenuItem>
                  ) : null}
                  {canRemove ? (
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => setRemoveTarget(original)}
                    >
                      <Trash2Icon />
                      Remove member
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
        emptyLabel="No members"
        testId="member-table"
      />

      <Dialog
        open={Boolean(roleTarget)}
        onOpenChange={(open) => !open && setRoleTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change role for {roleTarget?.name}</DialogTitle>
          </DialogHeader>
          <Select
            value={nextRole}
            onValueChange={(v) => setNextRole(v as TeamRole)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableRoles.map((role) => (
                <SelectItem key={role} value={role}>
                  {ROLE_LABELS[role] ?? role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleTarget(null)}>
              Cancel
            </Button>
            <Button
              loading={changingRole}
              onClick={() => {
                if (!roleTarget) return
                commitRole({
                  variables: {
                    input: {
                      teamId,
                      memberId: roleTarget.id,
                      role: nextRole,
                    },
                  },
                  onCompleted(_r, errors) {
                    if (errors?.length) {
                      toast.error(errors[0]?.message ?? "Role change failed")
                      return
                    }
                    toast.success(
                      `Updated ${roleTarget.name} to ${ROLE_LABELS[nextRole] ?? nextRole}`
                    )
                    setRoleTarget(null)
                    refresh()
                  },
                  onError: (e) => { toast.error(e.message) },
                })
              }}
            >
              Save role
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => !open && setRemoveTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove {removeTarget?.name}</DialogTitle>
            <DialogDescription>
              They will lose access to this team across every Deployyy product.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoveTarget(null)}>
              Cancel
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
                      toast.error(errors[0]?.message ?? "Removal failed")
                      return
                    }
                    toast.success(`Removed ${removeTarget.name}`)
                    setRemoveTarget(null)
                    refresh()
                  },
                  onError: (e) => { toast.error(e.message) },
                })
              }}
            >
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
