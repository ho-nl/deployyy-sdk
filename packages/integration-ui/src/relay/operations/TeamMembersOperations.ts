import { graphql } from "react-relay"

export const op_0 = graphql`
query TeamMembersQuery($slug: String!) {
  team(slug: $slug) {
    id
    slug
    displayName
    actions {
      memberInvite {
        allowed
        message
      }
    }
    rolePermissions {
      role
      actions
    }
    ...TeamMembers_team
  }
}
`

export const op_1 = graphql`
fragment TeamMembers_team on Team @refetchable(queryName: "TeamMembersPaginationQuery") @argumentDefinitions(count: {type: "Int", defaultValue: 25}, cursor: {type: "String"}) {
  id
  members(first: $count, after: $cursor) @connection(key: "TeamMembers_members") {
    edges {
      node {
        id
        userId
        name
        email
        role
        profileAvailable
        invitationPending
        mfaEnabled
        joinedAt
        accessRequested
        actions {
          roleChange(role: DEVELOPER) {
            allowed
            message
          }
          remove {
            allowed
            message
          }
          invitationResend {
            allowed
            message
          }
          accessApprove {
            allowed
            message
          }
          accessDecline {
            allowed
            message
          }
        }
      }
    }
  }
}
`

export const op_2 = graphql`
mutation TeamMemberInviteMutation($input: TeamMemberInviteInput!) {
  teamMemberInvite(input: $input) {
    memberId
  }
}
`

export const op_3 = graphql`
mutation TeamMemberRoleChangeMutation($input: TeamMemberRoleChangeInput!) {
  teamMemberRoleChange(input: $input) {
    memberId
    member {
      id
      role
    }
  }
}
`

export const op_4 = graphql`
mutation TeamMemberRemoveMutation($input: TeamMemberRemoveInput!) {
  teamMemberRemove(input: $input) {
    memberId
  }
}
`

export const op_5 = graphql`
mutation TeamMemberInvitationResendMutation($input: TeamMemberRemoveInput!) {
  teamMemberInvitationResend(input: $input) {
    memberId
  }
}
`

export const op_6 = graphql`
mutation TeamAccessApproveMutation($input: TeamMemberRemoveInput!) {
  teamAccessApprove(input: $input) {
    memberId
  }
}
`

export const op_7 = graphql`
mutation TeamAccessDeclineMutation($input: TeamMemberRemoveInput!) {
  teamAccessDecline(input: $input) {
    memberId
  }
}
`
