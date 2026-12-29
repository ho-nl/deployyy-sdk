"use client"

import {
  CheckCircle2Icon,
  FingerprintIcon,
  KeyRoundIcon,
  Link2Icon,
  LaptopIcon,
  MailIcon,
  PlusIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
  Trash2Icon,
} from "lucide-react"
import { useEffect, useState } from "react"
import { useLazyLoadQuery, useMutation } from "react-relay"
import { renderSVG } from "uqr"

import { useMutationForm } from "@deployyy/relay/form"
import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { Badge } from "@deployyy/ui/Badge"
import { Button } from "@deployyy/ui/Button"
import { CopyButton } from "@deployyy/ui/CopyButton"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogFormFooter,
  DialogHeader,
  DialogTitle,
} from "@deployyy/ui/Dialog"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { Field, FieldLabel } from "@deployyy/ui/Field"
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
import { useT } from "@deployyy/ui/I18n"

import { ACCOUNT_AUTH_HREF } from "../../context/PlatformAppContext.tsx"
import { DateFormat } from "../../intl/DateTimeFormat.tsx"
import { AccountPage } from "../../shell/ConsolePage.tsx"
import AccountAuthQueryNode, {
  type AccountAuthQuery,
} from "../../__generated__/AccountAuthQuery.graphql.ts"
import AccountPasswordSetMutationNode, {
  type AccountPasswordSetMutation,
} from "../../__generated__/AccountPasswordSetMutation.graphql.ts"
import AccountPasskeyStartMutationNode, {
  type AccountPasskeyStartMutation,
} from "../../__generated__/AccountPasskeyStartMutation.graphql.ts"
import AccountPasskeyVerifyMutationNode, {
  type AccountPasskeyVerifyMutation,
} from "../../__generated__/AccountPasskeyVerifyMutation.graphql.ts"
import AccountPasskeyRemoveMutationNode, {
  type AccountPasskeyRemoveMutation,
} from "../../__generated__/AccountPasskeyRemoveMutation.graphql.ts"
import AccountTotpStartMutationNode, {
  type AccountTotpStartMutation,
} from "../../__generated__/AccountTotpStartMutation.graphql.ts"
import AccountTotpVerifyMutationNode, {
  type AccountTotpVerifyMutation,
} from "../../__generated__/AccountTotpVerifyMutation.graphql.ts"
import AccountTotpRemoveMutationNode, {
  type AccountTotpRemoveMutation,
} from "../../__generated__/AccountTotpRemoveMutation.graphql.ts"
import AccountOtpEmailAddMutationNode, {
  type AccountOtpEmailAddMutation,
} from "../../__generated__/AccountOtpEmailAddMutation.graphql.ts"
import AccountOtpEmailRemoveMutationNode, {
  type AccountOtpEmailRemoveMutation,
} from "../../__generated__/AccountOtpEmailRemoveMutation.graphql.ts"
import AccountLinkedAccountStartMutationNode, {
  type AccountLinkedAccountStartMutation,
} from "../../__generated__/AccountLinkedAccountStartMutation.graphql.ts"
import AccountLinkedAccountRemoveMutationNode, {
  type AccountLinkedAccountRemoveMutation,
} from "../../__generated__/AccountLinkedAccountRemoveMutation.graphql.ts"
import AccountSessionRemoveMutationNode, {
  type AccountSessionRemoveMutation,
} from "../../__generated__/AccountSessionRemoveMutation.graphql.ts"

function base64UrlToUint8Array(value: string): Uint8Array<ArrayBuffer> {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/")
  const padLen = (4 - (padded.length % 4)) % 4
  const binary = atob(padded + "=".repeat(padLen))
  const bytes = new Uint8Array(new ArrayBuffer(binary.length))
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function uint8ArrayToBase64Url(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let str = ""
  for (const b of bytes) str += String.fromCharCode(b)
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

export function AccountAuthenticationPage() {
  const t = useT()
  const [fetchKey, setFetchKey] = useState(0)
  const { viewer } = useLazyLoadQuery<AccountAuthQuery>(
    AccountAuthQueryNode,
    {},
    { fetchPolicy: "store-and-network", fetchKey }
  )

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const [passkeyName, setPasskeyName] = useState("")
  const [passkeyDialogOpen, setPasskeyDialogOpen] = useState(false)
  const [passkeySupported, setPasskeySupported] = useState(true)

  const [totpSetup, setTotpSetup] = useState<{
    uri: string
    secret: string
  } | null>(null)
  const [totpCode, setTotpCode] = useState("")

  const [commitPassword, savingPassword] =
    useMutation<AccountPasswordSetMutation>(AccountPasswordSetMutationNode)
  const [commitPasskeyStart, startingPasskey] =
    useMutation<AccountPasskeyStartMutation>(AccountPasskeyStartMutationNode)
  const [commitPasskeyVerify, verifyingPasskey] =
    useMutation<AccountPasskeyVerifyMutation>(AccountPasskeyVerifyMutationNode)
  const [commitPasskeyRemove] = useMutation<AccountPasskeyRemoveMutation>(
    AccountPasskeyRemoveMutationNode
  )
  const [commitTotpStart, startingTotp] = useMutation<AccountTotpStartMutation>(
    AccountTotpStartMutationNode
  )
  const totpForm = useMutationForm<AccountTotpVerifyMutation, { code: string }>(
    AccountTotpVerifyMutationNode,
    { defaultValues: { code: "" } }
  )
  const [commitTotpRemove, removingTotp] =
    useMutation<AccountTotpRemoveMutation>(AccountTotpRemoveMutationNode)
  const [commitOtpAdd, addingOtp] = useMutation<AccountOtpEmailAddMutation>(
    AccountOtpEmailAddMutationNode
  )
  const [commitOtpRemove, removingOtp] =
    useMutation<AccountOtpEmailRemoveMutation>(
      AccountOtpEmailRemoveMutationNode
    )
  const [commitLinkStart, startingLink] =
    useMutation<AccountLinkedAccountStartMutation>(
      AccountLinkedAccountStartMutationNode
    )
  const [commitLinkRemove] = useMutation<AccountLinkedAccountRemoveMutation>(
    AccountLinkedAccountRemoveMutationNode
  )
  const [commitSessionRemove] = useMutation<AccountSessionRemoveMutation>(
    AccountSessionRemoveMutationNode
  )

  const security = viewer?.security
  const rpId = security?.passkeyRpId

  useEffect(() => {
    if (typeof window === "undefined" || !("PublicKeyCredential" in window)) {
      setPasskeySupported(false)
      return
    }
    if (!rpId) {
      setPasskeySupported(true)
      return
    }
    const host = window.location.hostname
    const sameRp = host === rpId || host.endsWith(`.${rpId}`)
    if (sameRp) {
      setPasskeySupported(true)
      return
    }
    const getCaps = (
      PublicKeyCredential as unknown as {
        getClientCapabilities?: () => Promise<Record<string, boolean>>
      }
    ).getClientCapabilities
    if (typeof getCaps === "function") {
      getCaps()
        .then((caps) => setPasskeySupported(Boolean(caps?.relatedOrigins)))
        .catch(() => setPasskeySupported(true))
    } else {
      setPasskeySupported(true)
    }
  }, [rpId])

  if (!viewer || !security) {
    return (
      <AccountPage width="small" title={t("Authentication")}>
        <Alert>
          <AlertTitle>{t("Sign in required")}</AlertTitle>
          <AlertDescription>
            {t("Sign in to manage passwords, passkeys, and two-factor authentication.")}
          </AlertDescription>
        </Alert>
      </AccountPage>
    )
  }

  const passkeys = (security.passkeys?.edges ?? [])
    .map((e) => e.node)
    .filter((n): n is NonNullable<typeof n> => Boolean(n))
  const linkedAccounts = (security.linkedAccounts?.edges ?? [])
    .map((e) => e.node)
    .filter((n): n is NonNullable<typeof n> => Boolean(n))
  const sessions = (security.sessions?.edges ?? [])
    .map((e) => e.node)
    .filter((n): n is NonNullable<typeof n> => Boolean(n))

  const handleEnrollPasskey = () => {
    commitPasskeyStart({
      variables: { input: {} },
      onCompleted(resp, errors) {
        if (errors?.length) {
          toast.error(errors[0]?.message ?? t("Could not start passkey setup"))
          return
        }
        void (async () => {
          try {
            const raw = resp.viewerPasskeyStart.options as {
              publicKey?: Record<string, any>
            } & Record<string, any>
            const pk = raw.publicKey ?? raw
            const publicKey = {
              ...pk,
              challenge: base64UrlToUint8Array(String(pk.challenge)),
              user: {
                ...pk.user,
                id: base64UrlToUint8Array(String(pk.user.id)),
              },
              excludeCredentials: (pk.excludeCredentials ?? []).map(
                (c: { id: string; type: PublicKeyCredentialType }) => ({
                  ...c,
                  id: base64UrlToUint8Array(String(c.id)),
                })
              ),
            } as unknown as PublicKeyCredentialCreationOptions
            const cred = (await navigator.credentials.create({
              publicKey,
            })) as PublicKeyCredential | null
            if (!cred) {
              toast.error(t("Passkey registration was cancelled"))
              return
            }
            const attestation =
              cred.response as AuthenticatorAttestationResponse
            const credential = {
              id: cred.id,
              rawId: uint8ArrayToBase64Url(cred.rawId),
              type: cred.type,
              response: {
                clientDataJSON: uint8ArrayToBase64Url(
                  attestation.clientDataJSON
                ),
                attestationObject: uint8ArrayToBase64Url(
                  attestation.attestationObject
                ),
              },
            }
            commitPasskeyVerify({
              variables: {
                input: {
                  passkeyId: resp.viewerPasskeyStart.passkeyId,
                  name: passkeyName.trim() || t("Passkey"),
                  credential,
                },
              },
              onCompleted(_r, verifyErrors) {
                if (verifyErrors?.length) {
                  toast.error(
                    verifyErrors[0]?.message ?? t("Passkey verification failed")
                  )
                  return
                }
                toast.success(t("Passkey added"))
                setPasskeyDialogOpen(false)
                setPasskeyName("")
                setFetchKey((k) => k + 1)
              },
              onError: (e) => {
                toast.error(e.message)
              },
            })
          } catch (err) {
            toast.error(
              err instanceof Error ? err.message : t("Passkey creation failed")
            )
          }
        })()
      },
      onError: (e) => { toast.error(e.message) },
    })
  }

  return (
    <AccountPage width="small" title={t("Authentication")}>
      <SettingsCard
        title={t("Passkeys")}
        description={t("Sign in without a password using Touch ID, Face ID, or a hardware security key.")}
        headerAction={
          passkeys.length > 0 ? (
            <Button
              size="sm"
              variant="outline"
              disabled={!viewer.actions.passkeyCreate?.allowed || !passkeySupported}
              title={
                !passkeySupported
                  ? t("This browser does not support WebAuthn Related Origins on this domain.")
                  : (viewer.actions.passkeyCreate?.message ?? undefined)
              }
              onClick={() => setPasskeyDialogOpen(true)}
              data-testid="passkey-add"
            >
              <PlusIcon data-icon="inline-start" />
              {t("Add passkey")}
            </Button>
          ) : undefined
        }
        data-testid="account-passkeys"
      >
        {passkeys.length > 0 ? (
          <ul className="divide-y divide-border-secondary">
            {passkeys.map((pk) => (
              <li
                key={pk.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-2.5">
                  <FingerprintIcon className="size-4 text-muted-foreground" />
                  <span className="font-medium text-sm">{pk.name}</span>
                </div>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  disabled={!pk.actions.remove?.allowed}
                  aria-label={t("Remove {name}", { name: pk.name })}
                  onClick={() =>
                    commitPasskeyRemove({
                      variables: { input: { id: pk.id } },
                      onCompleted(_r, errors) {
                        if (errors?.length) {
                          toast.error(errors[0]?.message ?? t("Could not remove"))
                          return
                        }
                        toast.success(t("Removed passkey “{name}”", { name: pk.name }))
                        setFetchKey((k) => k + 1)
                      },
                      onError: (e) => { toast.error(e.message) },
                    })
                  }
                >
                  <Trash2Icon className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            graphic={<FingerprintIcon aria-hidden />}
            heading={t("No passkeys")}
            subheading={t("Passkeys work seamlessly across every Deployyy app.")}
            primaryAction={
              <Button
                size="sm"
                disabled={
                  !viewer.actions.passkeyCreate?.allowed || !passkeySupported
                }
                title={
                  !passkeySupported
                    ? t("This browser does not support WebAuthn Related Origins on this domain.")
                    : (viewer.actions.passkeyCreate?.message ?? undefined)
                }
                onClick={() => setPasskeyDialogOpen(true)}
                data-testid="passkey-add"
              >
                <PlusIcon data-icon="inline-start" />
                {t("Add passkey")}
              </Button>
            }
          />
        )}
      </SettingsCard>

      <SettingsCard
        title={t("Two-factor authentication")}
        description={t("Protect your account with an authenticator app or one-time email codes.")}
        data-testid="account-factors"
      >
        <div className="divide-y divide-border-secondary">
          <div className="flex items-center justify-between gap-4 pb-3">
            <div className="flex items-start gap-3">
              <SmartphoneIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              <div>
                <div className="flex items-center gap-2 text-sm font-medium">
                  {t("Authenticator app (TOTP)")}
                  {security.totpEnabled ? (
                    <Badge variant="secondary">
                      <CheckCircle2Icon data-icon="inline-start" />
                      {t("Enabled")}
                    </Badge>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  {t("Use 1Password, Google Authenticator, or Authy to generate 6-digit codes.")}
                </p>
              </div>
            </div>
            {security.totpEnabled ? (
              <Button
                size="sm"
                variant="outline"
                loading={removingTotp}
                disabled={!viewer.actions.totpRemove?.allowed}
                onClick={() =>
                  commitTotpRemove({
                    variables: { input: {} },
                    onCompleted(_r, errors) {
                      if (errors?.length) {
                        toast.error(errors[0]?.message ?? t("Could not disable TOTP"))
                        return
                      }
                      toast.success(t("Authenticator app removed"))
                      setFetchKey((k) => k + 1)
                    },
                    onError: (e) => { toast.error(e.message) },
                  })
                }
              >
                {t("Remove")}
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                loading={startingTotp}
                disabled={!viewer.actions.totpCreate?.allowed}
                onClick={() =>
                  commitTotpStart({
                    variables: { input: {} },
                    onCompleted(resp, errors) {
                      if (errors?.length) {
                        toast.error(errors[0]?.message ?? t("Could not start TOTP"))
                        return
                      }
                      setTotpCode("")
                      setTotpSetup(resp.viewerTotpStart)
                    },
                    onError: (e) => { toast.error(e.message) },
                  })
                }
              >
                {t("Set up")}
              </Button>
            )}
          </div>

          <div className="flex items-center justify-between gap-4 pt-3">
            <div className="flex items-start gap-3">
              <MailIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
              <div>
                <div className="text-sm font-medium">{t("Email one-time codes")}</div>
                <p className="text-xs text-muted-foreground">
                  {t("Send a verification code to {email} at sign-in.", {
                  email: viewer.human?.email?.email || t("your verified email"),
                })}
                </p>
              </div>
            </div>
            <Switch
              checked={Boolean(security.otpEmailEnabled)}
              disabled={
                addingOtp ||
                removingOtp ||
                (security.otpEmailEnabled
                  ? !viewer.actions.otpEmailRemove?.allowed
                  : !viewer.actions.otpEmailAdd?.allowed)
              }
              onCheckedChange={(checked) => {
                if (checked) {
                  commitOtpAdd({
                    variables: { input: {} },
                    onCompleted(_r, errors) {
                      if (errors?.length) {
                        toast.error(errors[0]?.message ?? t("Could not enable email OTP"))
                        return
                      }
                      toast.success(t("Email OTP enabled"))
                      setFetchKey((k) => k + 1)
                    },
                    onError: (e) => { toast.error(e.message) },
                  })
                } else {
                  commitOtpRemove({
                    variables: { input: {} },
                    onCompleted(_r, errors) {
                      if (errors?.length) {
                        toast.error(errors[0]?.message ?? t("Could not disable email OTP"))
                        return
                      }
                      toast.success(t("Email OTP disabled"))
                      setFetchKey((k) => k + 1)
                    },
                    onError: (e) => { toast.error(e.message) },
                  })
                }
              }}
              aria-label={t("Email one-time codes")}
            />
          </div>
        </div>
      </SettingsCard>

      <SettingsCard
        title={t("Password")}
        description={
          security.passwordSet
            ? t("Change your Deployyy password.")
            : t("Set a password in addition to your linked accounts.")
        }
        action={
          <Button
            size="sm"
            loading={savingPassword}
            disabled={
              !viewer.actions.passwordSet?.allowed ||
              !newPassword ||
              newPassword !== confirmPassword
            }
            onClick={() =>
              commitPassword({
                variables: {
                  input: {
                    ...(security.passwordSet ? { currentPassword } : {}),
                    newPassword,
                  },
                },
                onCompleted(_r, errors) {
                  if (errors?.length) {
                    toast.error(errors[0]?.message ?? t("Password update failed"))
                    return
                  }
                  setCurrentPassword("")
                  setNewPassword("")
                  setConfirmPassword("")
                  toast.success(t("Password updated"))
                },
                onError: (e) => { toast.error(e.message) },
              })
            }
          >
            <KeyRoundIcon data-icon="inline-start" />
            {security.passwordSet ? t("Update password") : t("Set password")}
          </Button>
        }
      >
        <div className="grid gap-3">
          {security.passwordSet ? (
            <Field>
              <FieldLabel htmlFor="pw-current">{t("Current password")}</FieldLabel>
              <Input
                id="pw-current"
                type="password"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </Field>
          ) : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="pw-new">{t("New password")}</FieldLabel>
              <Input
                id="pw-new"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="pw-confirm">{t("Confirm password")}</FieldLabel>
              <Input
                id="pw-confirm"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </Field>
          </div>
        </div>
      </SettingsCard>

      <SettingsCard
        title={t("Linked accounts")}
        description={t("External identity providers linked to your Deployyy account.")}
      >
        <div className="grid gap-3">
          {linkedAccounts.length > 0 ? (
            <ul className="divide-y divide-border-secondary">
              {linkedAccounts.map((link) => (
                <li
                  key={link.id}
                  className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="flex items-center gap-2.5 text-sm">
                    <Link2Icon className="size-4 text-muted-foreground" />
                    <span className="font-medium">
                      {link.provider?.name || t("External provider")}
                    </span>
                    {link.userName ? (
                      <span className="text-xs text-muted-foreground">
                        {link.userName}
                      </span>
                    ) : null}
                  </div>
                  <Button
                    size="xs"
                    variant="outline"
                    disabled={!link.actions.remove?.allowed}
                    onClick={() =>
                      commitLinkRemove({
                        variables: { input: { id: link.id } },
                        onCompleted(_r, errors) {
                          if (errors?.length) {
                            toast.error(errors[0]?.message ?? t("Could not unlink"))
                            return
                          }
                          toast.success(t("Account unlinked"))
                          setFetchKey((k) => k + 1)
                        },
                        onError: (e) => { toast.error(e.message) },
                      })
                    }
                  >
                    {t("Unlink")}
                  </Button>
                </li>
              ))}
            </ul>
          ) : null}

          {security.identityProviders &&
          security.identityProviders.length > 0 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {security.identityProviders.map((idp) => (
                <Button
                  key={idp.providerId}
                  size="sm"
                  variant="outline"
                  loading={startingLink}
                  disabled={!viewer.actions.linkedAccountAdd?.allowed}
                  onClick={() =>
                    commitLinkStart({
                      variables: {
                        input: {
                          providerId: idp.providerId,
                          returnUrl: `${window.location.origin}${ACCOUNT_AUTH_HREF}`,
                        },
                      },
                      onCompleted(resp, errors) {
                        if (errors?.length) {
                          toast.error(
                            errors[0]?.message ?? t("Could not start linking")
                          )
                          return
                        }
                        window.location.assign(
                          resp.viewerLinkedAccountStart.authUrl
                        )
                      },
                      onError: (e) => { toast.error(e.message) },
                    })
                  }
                >
                  <PlusIcon data-icon="inline-start" />
                  {t("Link {name}", { name: idp.name })}
                </Button>
              ))}
            </div>
          ) : null}
        </div>
      </SettingsCard>

      {sessions.length > 0 ? (
        <SettingsCard
          title={t("Active sessions")}
          description={t("Active Zitadel sessions signed into your account.")}
        >
          <ul className="divide-y divide-border-secondary">
            {sessions.map((s) => (
              <li
                key={s.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0 text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <LaptopIcon className="size-4 shrink-0 text-muted-foreground" />
                  <div className="min-w-0">
                    <div className="truncate font-mono text-xs">{s.id}</div>
                    {s.createdAt ? (
                      <div className="text-xs text-muted-foreground">
                        {t("Signed in {date}", { date: <DateFormat date={s.createdAt} /> })}
                      </div>
                    ) : null}
                  </div>
                </div>
                <Button
                  size="xs"
                  variant="outline"
                  disabled={!s.actions.remove?.allowed}
                  onClick={() =>
                    commitSessionRemove({
                      variables: { input: { id: s.id } },
                      onCompleted(_r, errors) {
                        if (errors?.length) {
                          toast.error(errors[0]?.message ?? t("Could not revoke"))
                          return
                        }
                        toast.success(t("Session revoked"))
                        setFetchKey((k) => k + 1)
                      },
                      onError: (e) => { toast.error(e.message) },
                    })
                  }
                >
                  {t("Revoke")}
                </Button>
              </li>
            ))}
          </ul>
        </SettingsCard>
      ) : null}

      <Dialog open={passkeyDialogOpen} onOpenChange={setPasskeyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle icon={FingerprintIcon}>{t("Add a passkey")}</DialogTitle>
          </DialogHeader>
          <FieldVariant value="pill">
            <Field>
              <FieldLabel htmlFor="pk-name">{t("Passkey name")}</FieldLabel>
              <Input
                id="pk-name"
                placeholder="MacBook Pro Touch ID"
                value={passkeyName}
                onChange={(e) => setPasskeyName(e.target.value)}
              />
            </Field>
          </FieldVariant>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPasskeyDialogOpen(false)}
            >
              {t("Cancel")}
            </Button>
            <Button
              loading={startingPasskey || verifyingPasskey}
              onClick={handleEnrollPasskey}
            >
              <FingerprintIcon data-icon="inline-start" />
              {t("Continue with passkey")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(totpSetup)}
        onOpenChange={(open) => {
          if (!open) {
            setTotpSetup(null)
            totpForm.reset({ code: "" })
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle icon={ShieldCheckIcon}>
              {t("Set up authenticator app")}
            </DialogTitle>
          </DialogHeader>
          {totpSetup ? (
            <FieldVariant value="pill">
              <form
                noValidate
                className="grid gap-3"
                onSubmit={totpForm.handleMutation(async ({ code }, mutate) => {
                  const result = await mutate({
                    variables: { input: { code: code.trim() } },
                  })
                  if (!result) return
                  setTotpSetup(null)
                  totpForm.reset({ code: "" })
                  setFetchKey((k) => k + 1)
                })}
              >
                <div
                  className="mx-auto w-44 rounded-element bg-white p-3"
                  dangerouslySetInnerHTML={{
                    __html: renderSVG(totpSetup.uri),
                  }}
                />
                <div className="flex items-center justify-between gap-2 rounded-element border border-border bg-muted/50 px-3 py-2 font-mono text-xs">
                  <span className="truncate">{totpSetup.secret}</span>
                  <CopyButton text={totpSetup.secret} label={t("TOTP secret")} />
                </div>
                <TextField
                  control={totpForm.control}
                  name="code"
                  label={t("6-digit code")}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="123456"
                  required
                  rules={{
                    validate: (value) =>
                      String(value).trim().length >= 6 ||
                      t("Enter the 6-digit code"),
                  }}
                />
                <DialogFormFooter
                  form={totpForm}
                  submit={
                    <SubmitButton control={totpForm.control}>
                      <ShieldCheckIcon data-icon="inline-start" />
                      {t("Verify & enable")}
                    </SubmitButton>
                  }
                />
              </form>
            </FieldVariant>
          ) : null}
        </DialogContent>
      </Dialog>

      <FormErrorSnackbar control={totpForm.control} />
      <FormSuccessSnackbar control={totpForm.control}>
        {t("Authenticator app enabled")}
      </FormSuccessSnackbar>
    </AccountPage>
  )
}
