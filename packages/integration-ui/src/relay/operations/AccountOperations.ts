import { graphql } from "react-relay"

export const op_0 = graphql`
query AccountGeneralQuery {
  viewer {
    id
    userId
    username
    human {
      profile {
        givenName
        familyName
        displayName
      }
      email {
        email
        isVerified
      }
    }
    actions {
      profileUpdate {
        allowed
        message
      }
      emailSet {
        allowed
        message
      }
      emailVerify {
        allowed
        message
      }
      emailVerificationResend {
        allowed
        message
      }
      delete {
        allowed
        message
      }
    }
    personalTeam {
      id
      slug
      displayName
    }
  }
}
`

export const op_1 = graphql`
mutation AccountProfileUpdateMutation($input: ViewerProfileUpdateInput!) {
  viewerProfileUpdate(input: $input) {
    viewer {
      id
      human {
        profile {
          givenName
          familyName
          displayName
        }
      }
    }
  }
}
`

export const op_2 = graphql`
mutation AccountEmailSetMutation($input: ViewerEmailSetInput!) {
  viewerEmailSet(input: $input) {
    viewer {
      id
      human {
        email {
          email
          isVerified
        }
      }
    }
  }
}
`

export const op_3 = graphql`
mutation AccountEmailVerifyMutation($input: ViewerEmailVerifyInput!) {
  viewerEmailVerify(input: $input) {
    viewer {
      id
      human {
        email {
          email
          isVerified
        }
      }
    }
  }
}
`

export const op_4 = graphql`
mutation AccountEmailResendMutation($input: ViewerEmailVerificationResendInput!) {
  viewerEmailVerificationResend(input: $input) {
    viewer {
      id
    }
  }
}
`

export const op_5 = graphql`
mutation AccountDeleteMutation($input: ViewerDeleteInput!) {
  viewerDelete(input: $input) {
    deleted
  }
}
`

export const op_6 = graphql`
query AccountAuthQuery {
  viewer {
    id
    username
    human {
      email {
        email
        isVerified
      }
    }
    security {
      passkeyRpId
      passkeysUsable
      mfaRequired
      passwordSet
      totpEnabled
      otpEmailEnabled
      identityProviders {
        providerId
        name
      }
      passkeys(first: 25) {
        edges {
          node {
            id
            name
            actions {
              remove {
                allowed
                message
              }
            }
          }
        }
      }
      linkedAccounts(first: 25) {
        edges {
          node {
            id
            linkedUserId
            userName
            provider {
              providerId
              name
            }
            actions {
              remove {
                allowed
                message
              }
            }
          }
        }
      }
      sessions(first: 25) {
        edges {
          node {
            id
            createdAt
            changedAt
            expiresAt
            actions {
              remove {
                allowed
                message
              }
            }
          }
        }
      }
    }
    actions {
      passwordSet {
        allowed
        message
      }
      passkeyCreate {
        allowed
        message
      }
      totpCreate {
        allowed
        message
      }
      totpRemove {
        allowed
        message
      }
      otpEmailAdd {
        allowed
        message
      }
      otpEmailRemove {
        allowed
        message
      }
      linkedAccountAdd {
        allowed
        message
      }
    }
  }
}
`

export const op_7 = graphql`
mutation AccountPasswordSetMutation($input: ViewerPasswordSetInput!) {
  viewerPasswordSet(input: $input) {
    viewer {
      id
      security {
        passwordSet
      }
    }
  }
}
`

export const op_8 = graphql`
mutation AccountPasskeyStartMutation($input: ViewerPasskeyStartInput!) {
  viewerPasskeyStart(input: $input) {
    passkeyId
    options
  }
}
`

export const op_9 = graphql`
mutation AccountPasskeyVerifyMutation($input: ViewerPasskeyVerifyInput!) {
  viewerPasskeyVerify(input: $input) {
    viewer {
      id
      security {
        passkeys(first: 25) {
          edges {
            node {
              id
              name
              actions {
                remove {
                  allowed
                  message
                }
              }
            }
          }
        }
      }
    }
  }
}
`

export const op_10 = graphql`
mutation AccountPasskeyRemoveMutation($input: ViewerCredentialRemoveInput!) {
  viewerPasskeyRemove(input: $input) {
    viewer {
      id
      security {
        passkeys(first: 25) {
          edges {
            node {
              id
              name
            }
          }
        }
      }
    }
  }
}
`

export const op_11 = graphql`
mutation AccountTotpStartMutation($input: ViewerSecurityUpdateInput!) {
  viewerTotpStart(input: $input) {
    uri
    secret
  }
}
`

export const op_12 = graphql`
mutation AccountTotpVerifyMutation($input: ViewerTotpVerifyInput!) {
  viewerTotpVerify(input: $input) {
    viewer {
      id
      security {
        totpEnabled
      }
    }
  }
}
`

export const op_13 = graphql`
mutation AccountTotpRemoveMutation($input: ViewerSecurityUpdateInput!) {
  viewerTotpRemove(input: $input) {
    viewer {
      id
      security {
        totpEnabled
      }
    }
  }
}
`

export const op_14 = graphql`
mutation AccountOtpEmailAddMutation($input: ViewerSecurityUpdateInput!) {
  viewerOtpEmailAdd(input: $input) {
    viewer {
      id
      security {
        otpEmailEnabled
      }
    }
  }
}
`

export const op_15 = graphql`
mutation AccountOtpEmailRemoveMutation($input: ViewerSecurityUpdateInput!) {
  viewerOtpEmailRemove(input: $input) {
    viewer {
      id
      security {
        otpEmailEnabled
      }
    }
  }
}
`

export const op_16 = graphql`
mutation AccountLinkedAccountStartMutation($input: ViewerLinkedAccountStartInput!) {
  viewerLinkedAccountStart(input: $input) {
    authUrl
    state
  }
}
`

export const op_17 = graphql`
mutation AccountLinkedAccountRemoveMutation($input: ViewerCredentialRemoveInput!) {
  viewerLinkedAccountRemove(input: $input) {
    viewer {
      id
      security {
        linkedAccounts(first: 25) {
          edges {
            node {
              id
              userName
            }
          }
        }
      }
    }
  }
}
`

export const op_18 = graphql`
mutation AccountSessionRemoveMutation($input: ViewerCredentialRemoveInput!) {
  viewerSessionRemove(input: $input) {
    viewer {
      id
      security {
        sessions(first: 25) {
          edges {
            node {
              id
              expiresAt
            }
          }
        }
      }
    }
  }
}
`

export const op_19 = graphql`
query AccountNotificationsQuery {
  viewer {
    id
    notificationPreferences @catch(to: NULL) {
      id
      kind
      label
      email
      inbox
    }
  }
}
`

export const op_20 = graphql`
mutation AccountNotificationPreferenceUpdateMutation($input: ViewerNotificationPreferenceInput!) {
  viewerNotificationPreferenceUpdate(input: $input) {
    id
    kind
    label
    email
    inbox
  }
}
`
