"use client"

import {
  CheckCircle2Icon,
  MailIcon,
  Trash2Icon,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useLazyLoadQuery, useMutation } from "react-relay"

import { SIGN_OUT_HREF } from "@deployyy/integration-gateway/auth/href"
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
import { Field, FieldLabel } from "@deployyy/ui/Field"
import { FieldVariant } from "@deployyy/ui/form/fieldVariant"
import {
  FormErrorSnackbar,
  SubmitButton,
} from "@deployyy/ui/form/formStatus"
import { TextField } from "@deployyy/ui/form/textFields"
import { Input } from "@deployyy/ui/Input"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import { toast } from "@deployyy/ui/lib/toast"

import { AccountPage } from "../../shell/ConsolePage.tsx"
import AccountGeneralQueryNode, {
  type AccountGeneralQuery,
} from "../../__generated__/AccountGeneralQuery.graphql.ts"
import AccountProfileUpdateMutationNode, {
  type AccountProfileUpdateMutation,
} from "../../__generated__/AccountProfileUpdateMutation.graphql.ts"
import AccountEmailSetMutationNode, {
  type AccountEmailSetMutation,
} from "../../__generated__/AccountEmailSetMutation.graphql.ts"
import AccountEmailVerifyMutationNode, {
  type AccountEmailVerifyMutation,
} from "../../__generated__/AccountEmailVerifyMutation.graphql.ts"
import AccountEmailResendMutationNode, {
  type AccountEmailResendMutation,
} from "../../__generated__/AccountEmailResendMutation.graphql.ts"
import AccountDeleteMutationNode, {
  type AccountDeleteMutation,
} from "../../__generated__/AccountDeleteMutation.graphql.ts"

export function AccountGeneralPage() {
  const { viewer } = useLazyLoadQuery<AccountGeneralQuery>(
    AccountGeneralQueryNode,
    {},
    { fetchPolicy: "store-and-network" }
  )

  const profile = viewer?.human?.profile
  const emailInfo = viewer?.human?.email

  const [givenName, setGivenName] = useState(profile?.givenName ?? "")
  const [familyName, setFamilyName] = useState(profile?.familyName ?? "")
  const [displayName, setDisplayName] = useState(profile?.displayName ?? "")
  const [email, setEmail] = useState(emailInfo?.email ?? "")
  const [verifyCode, setVerifyCode] = useState("")
  const [deleteOpen, setDeleteOpen] = useState(false)

  useEffect(() => {
    if (!profile) return
    setGivenName(profile.givenName ?? "")
    setFamilyName(profile.familyName ?? "")
    setDisplayName(profile.displayName ?? "")
  }, [profile])

  useEffect(() => {
    if (emailInfo?.email) setEmail(emailInfo.email)
  }, [emailInfo?.email])

  const [commitProfile, savingProfile] =
    useMutation<AccountProfileUpdateMutation>(AccountProfileUpdateMutationNode)
  const [commitEmail, savingEmail] = useMutation<AccountEmailSetMutation>(
    AccountEmailSetMutationNode
  )
  const [commitVerify, verifyingEmail] =
    useMutation<AccountEmailVerifyMutation>(AccountEmailVerifyMutationNode)
  const [commitResend, resending] = useMutation<AccountEmailResendMutation>(
    AccountEmailResendMutationNode
  )
  const deleteForm = useMutationForm<
    AccountDeleteMutation,
    { confirmation: string }
  >(AccountDeleteMutationNode, {
    defaultValues: { confirmation: "" },
  })

  if (!viewer) {
    return (
      <AccountPage width="small" title="Account">
        <Alert>
          <AlertTitle>Sign in required</AlertTitle>
          <AlertDescription>
            Sign in to manage your Deployyy account.
          </AlertDescription>
        </Alert>
      </AccountPage>
    )
  }

  const profileChanged =
    givenName !== (profile?.givenName ?? "") ||
    familyName !== (profile?.familyName ?? "") ||
    displayName !== (profile?.displayName ?? "")

  const saveBar = profileChanged ? (
    <div
      role="region"
      aria-label="Unsaved changes"
      className="dark flex items-center gap-2 rounded-container bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-lg ring-1 ring-white/10"
    >
      <span className="pr-2 font-medium whitespace-nowrap">
        Unsaved changes
      </span>
      <Button
        size="sm"
        variant="secondary"
        disabled={savingProfile}
        onClick={() => {
          setGivenName(profile?.givenName ?? "")
          setFamilyName(profile?.familyName ?? "")
          setDisplayName(profile?.displayName ?? "")
        }}
      >
        Discard
      </Button>
      <Button
        size="sm"
        loading={savingProfile}
        disabled={!viewer.actions.profileUpdate.allowed}
        onClick={() =>
          commitProfile({
            variables: {
              input: {
                givenName: givenName.trim(),
                familyName: familyName.trim(),
                displayName: displayName.trim(),
              },
            },
            onCompleted(_r, errors) {
              if (errors?.length) {
                toast.error(errors[0]?.message ?? "Could not save profile")
                return
              }
              toast.success("Profile updated")
            },
            onError: (e) => { toast.error(e.message) },
          })
        }
      >
        Save
      </Button>
    </div>
  ) : null

  return (
    <AccountPage width="small" title="Account" saveBar={saveBar}>
      <SettingsCard
        title="Profile"
        description="Your personal identity across all Deployyy products and teams."
      >
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="acc-given">First name</FieldLabel>
              <Input
                id="acc-given"
                value={givenName}
                disabled={!viewer.actions.profileUpdate.allowed}
                onChange={(e) => setGivenName(e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="acc-family">Last name</FieldLabel>
              <Input
                id="acc-family"
                value={familyName}
                disabled={!viewer.actions.profileUpdate.allowed}
                onChange={(e) => setFamilyName(e.target.value)}
              />
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="acc-display">Display name</FieldLabel>
            <Input
              id="acc-display"
              value={displayName}
              disabled={!viewer.actions.profileUpdate.allowed}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </Field>
        </div>
      </SettingsCard>

      <SettingsCard
        title="Email address"
        description="Used for sign-in, notifications, and team invitations."
        badge={
          emailInfo?.isVerified ? (
            <Badge variant="secondary">
              <CheckCircle2Icon data-icon="inline-start" />
              Verified
            </Badge>
          ) : (
            <Badge variant="warning">Unverified</Badge>
          )
        }
        action={
          <Button
            size="sm"
            loading={savingEmail}
            disabled={
              !viewer.actions.emailSet.allowed ||
              email.trim() === (emailInfo?.email ?? "")
            }
            onClick={() =>
              commitEmail({
                variables: { input: { email: email.trim() } },
                onCompleted(_r, errors) {
                  if (errors?.length) {
                    toast.error(errors[0]?.message ?? "Email update failed")
                    return
                  }
                  toast.success("Email updated — check your inbox to verify")
                },
                onError: (e) => { toast.error(e.message) },
              })
            }
          >
            <MailIcon data-icon="inline-start" />
            Update email
          </Button>
        }
      >
        <div className="grid gap-4">
          <Field>
            <FieldLabel htmlFor="acc-email">Email</FieldLabel>
            <Input
              id="acc-email"
              type="email"
              value={email}
              disabled={!viewer.actions.emailSet.allowed}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          {emailInfo && !emailInfo.isVerified ? (
            <div className="flex flex-wrap items-end gap-2 rounded-element border border-border bg-muted/40 p-3">
              <Field className="min-w-44 flex-1">
                <FieldLabel htmlFor="acc-verify-code">
                  Verification code
                </FieldLabel>
                <Input
                  id="acc-verify-code"
                  placeholder="Enter code from email"
                  value={verifyCode}
                  onChange={(e) => setVerifyCode(e.target.value)}
                />
              </Field>
              <Button
                size="sm"
                loading={verifyingEmail}
                disabled={!verifyCode.trim()}
                onClick={() =>
                  commitVerify({
                    variables: { input: { code: verifyCode.trim() } },
                    onCompleted(_r, errors) {
                      if (errors?.length) {
                        toast.error(errors[0]?.message ?? "Verification failed")
                        return
                      }
                      setVerifyCode("")
                      toast.success("Email verified")
                    },
                    onError: (e) => { toast.error(e.message) },
                  })
                }
              >
                Verify
              </Button>
              <Button
                size="sm"
                variant="outline"
                loading={resending}
                onClick={() =>
                  commitResend({
                    variables: { input: {} },
                    onCompleted(_r, errors) {
                      if (errors?.length) {
                        toast.error(errors[0]?.message ?? "Could not resend")
                        return
                      }
                      toast.success("Verification email sent")
                    },
                    onError: (e) => { toast.error(e.message) },
                  })
                }
              >
                Resend code
              </Button>
            </div>
          ) : null}
        </div>
      </SettingsCard>

      <ActionList title="Danger zone">
        <ActionListRow
          icon={<Trash2Icon />}
          tone="critical"
          disabled={!viewer.actions.delete?.allowed}
          title={viewer.actions.delete?.message ?? undefined}
          description="Permanently deletes your Deployyy account across all products"
          onClick={() => {
            deleteForm.reset({ confirmation: "" })
            setDeleteOpen(true)
          }}
        >
          Delete account
        </ActionListRow>
      </ActionList>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle icon={Trash2Icon}>Delete your account</DialogTitle>
            <DialogDescription>
              Removes your account and personal team. Type{" "}
              <span className="font-mono font-medium">
                {emailInfo?.email || viewer.username}
              </span>{" "}
              to confirm.
            </DialogDescription>
          </DialogHeader>
          <FieldVariant value="pill">
            <form
              noValidate
              className="grid gap-2"
              onSubmit={deleteForm.handleMutation(
                async ({ confirmation }, mutate) => {
                  const result = await mutate({
                    variables: { input: { confirmation: confirmation.trim() } },
                  })
                  if (!result) return
                  window.location.assign(SIGN_OUT_HREF)
                }
              )}
            >
              <TextField
                control={deleteForm.control}
                name="confirmation"
                label="Confirmation"
                placeholder={emailInfo?.email || viewer.username || ""}
                autoComplete="off"
                spellCheck={false}
                required
                rules={{
                  validate: (value) => {
                    const expected = emailInfo?.email || viewer.username || ""
                    return (
                      String(value).trim() === expected ||
                      `Type ${expected} to confirm`
                    )
                  },
                }}
              />
              <DialogFormFooter
                form={deleteForm}
                submit={
                  <SubmitButton control={deleteForm.control} tone="critical">
                    Delete account
                  </SubmitButton>
                }
              />
            </form>
          </FieldVariant>
        </DialogContent>
      </Dialog>

      <FormErrorSnackbar control={deleteForm.control} />
    </AccountPage>
  )
}
