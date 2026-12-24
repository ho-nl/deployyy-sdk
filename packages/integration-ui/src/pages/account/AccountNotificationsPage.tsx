"use client"

import { BellIcon } from "lucide-react"
import { useLazyLoadQuery, useMutation } from "react-relay"

import { Alert, AlertDescription, AlertTitle } from "@deployyy/ui/Alert"
import { EmptyState } from "@deployyy/ui/EmptyState"
import { SettingsCard } from "@deployyy/ui/SettingsCard"
import { Switch } from "@deployyy/ui/Switch"
import { toast } from "@deployyy/ui/lib/toast"

import { AccountPage } from "../../shell/ConsolePage.tsx"
import AccountNotificationsQueryNode, {
  type AccountNotificationsQuery,
} from "../../__generated__/AccountNotificationsQuery.graphql.ts"
import AccountNotificationPreferenceUpdateMutationNode, {
  type AccountNotificationPreferenceUpdateMutation,
} from "../../__generated__/AccountNotificationPreferenceUpdateMutation.graphql.ts"

export function AccountNotificationsPage() {
  const { viewer } = useLazyLoadQuery<AccountNotificationsQuery>(
    AccountNotificationsQueryNode,
    {},
    { fetchPolicy: "store-and-network" }
  )

  const [commitUpdate, updating] =
    useMutation<AccountNotificationPreferenceUpdateMutation>(
      AccountNotificationPreferenceUpdateMutationNode
    )

  if (!viewer) {
    return (
      <AccountPage width="small" title="Notifications">
        <Alert>
          <AlertTitle>Sign in required</AlertTitle>
          <AlertDescription>
            Sign in to manage notification preferences.
          </AlertDescription>
        </Alert>
      </AccountPage>
    )
  }

  const prefs = viewer.notificationPreferences ?? []

  return (
    <AccountPage width="small" title="Notifications">
      <SettingsCard
        title="Notification channels"
        description="Choose how you receive alerts across every team and Deployyy product."
      >
        {prefs.length === 0 ? (
          <EmptyState
            graphic={<BellIcon aria-hidden />}
            heading="No notification preferences"
            subheading="Default notification channels are active."
          />
        ) : (
          <div className="divide-y divide-border-secondary">
            <div className="grid grid-cols-[minmax(0,1fr)_5rem_5rem] items-center gap-2 pb-2 text-xs font-medium text-muted-foreground">
              <span>Event</span>
              <span className="text-center">Inbox</span>
              <span className="text-center">Email</span>
            </div>
            {prefs.map((pref) => (
              <div
                key={pref.id}
                className="grid grid-cols-[minmax(0,1fr)_5rem_5rem] items-center gap-2 py-3 text-sm last:pb-0"
              >
                <span className="font-medium">{pref.label}</span>
                <div className="flex justify-center">
                  <Switch
                    checked={pref.inbox}
                    disabled={updating}
                    aria-label={`${pref.label} inbox`}
                    onCheckedChange={(inbox) =>
                      commitUpdate({
                        variables: {
                          input: { kind: pref.kind, inbox },
                        },
                        onError: (e) => { toast.error(e.message) },
                      })
                    }
                  />
                </div>
                <div className="flex justify-center">
                  <Switch
                    checked={pref.email}
                    disabled={updating}
                    aria-label={`${pref.label} email`}
                    onCheckedChange={(email) =>
                      commitUpdate({
                        variables: {
                          input: { kind: pref.kind, email },
                        },
                        onError: (e) => { toast.error(e.message) },
                      })
                    }
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </SettingsCard>
    </AccountPage>
  )
}
