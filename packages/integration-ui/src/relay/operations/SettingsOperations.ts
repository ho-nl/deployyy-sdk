import { graphql } from "react-relay"

export const op_0 = graphql`
query TeamSettingsQuery($slug: String!) {
  team(slug: $slug) {
    id
    orgId
    slug
    name
    displayName
    personal
    iconUrl
    iconAccount
    icon
    iconAccounts {
      login
      avatarUrl
    }
    requireMfa
    legal @catch(to: NULL) {
      current
      required
      accepted {
        version
        at
        by
      }
      documents {
        slug
        title
        href
      }
    }
    deletion {
      graceDays
      requestedAt
      requestedBy
      phase
      message
      hardDeleteAfter
    }
    actions {
      update(input: {}) {
        allowed
        message
      }
      acceptLegal {
        allowed
        message
      }
      dataExport {
        allowed
        message
      }
      requestDeletion {
        allowed
        message
      }
      cancelDeletion {
        allowed
        message
      }
    }
  }
}
`

export const op_1 = graphql`
mutation TeamSettingsUpdateMutation($input: TeamUpdateInput!) {
  teamUpdate(input: $input) {
    team {
      id
      slug
      displayName
      iconUrl
      iconAccount
      icon
      requireMfa
    }
  }
}
`

export const op_2 = graphql`
mutation TeamLegalAcceptMutation($input: TeamLegalAcceptInput!) {
  teamLegalAccept(input: $input) {
    team {
      id
      legal {
        current
        required
        accepted {
          version
          at
          by
        }
      }
    }
  }
}
`

export const op_3 = graphql`
mutation TeamDeletionRequestMutation($input: TeamDeletionRequestInput!) {
  teamDeletionRequest(input: $input) {
    team {
      id
      deletion {
        graceDays
        requestedAt
        requestedBy
        phase
        message
        hardDeleteAfter
      }
      actions {
        requestDeletion {
          allowed
          message
        }
        cancelDeletion {
          allowed
          message
        }
      }
    }
  }
}
`

export const op_4 = graphql`
mutation TeamDeletionCancelMutation($input: TeamDeletionCancelInput!) {
  teamDeletionCancel(input: $input) {
    team {
      id
      deletion {
        graceDays
        requestedAt
        requestedBy
        phase
        message
        hardDeleteAfter
      }
      actions {
        requestDeletion {
          allowed
          message
        }
        cancelDeletion {
          allowed
          message
        }
      }
    }
  }
}
`
