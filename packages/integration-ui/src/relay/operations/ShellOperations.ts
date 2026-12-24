import { graphql } from "react-relay"

export const op_0 = graphql`
query ShellViewerQuery {
  viewer {
    id
    userId
    username
    preferredLoginName
    userAvatar
    human {
      profile {
        displayName
        givenName
        familyName
      }
      email {
        email
        isVerified
      }
    }
    machine {
      name
    }
    actions {
      pricingManage {
        allowed
      }
    }
    roleAssignments {
      nodes {
        roles {
          key
        }
      }
    }
    products {
      slug
      name
      origin
      icon
      visibility
    }
    teamCreation @catch(to: NULL) {
      allowed
      message
    }
    notificationCounts @catch(to: NULL) {
      id
      unread
      teams {
        teamId
        unread
      }
    }
    teams(asc: true, sortingColumn: DISPLAY_NAME) @catch(to: NULL) {
      nodes {
        id
        orgId
        slug
        displayName
        personal
        iconUrl
        icon
      }
    }
  }
}
`

export const op_1 = graphql`
subscription ShellNotificationUpdatesSubscription {
  viewerNotificationUpdates {
    id
    unread
    teams {
      teamId
      unread
    }
  }
}
`

export const op_2 = graphql`
query NotificationInboxQuery {
  viewer {
    ...NotificationInbox_viewer
  }
}
`

export const op_3 = graphql`
fragment NotificationInbox_viewer on Viewer @refetchable(queryName: "NotificationInboxPaginationQuery") @argumentDefinitions(count: {type: "Int", defaultValue: 20}, cursor: {type: "String"}, filter: {type: "NotificationFilter"}) {
  notificationCounts @catch(to: NULL) {
    id
    unread
    teams {
      teamId
      unread
    }
  }
  notifications(first: $count, after: $cursor, filter: $filter) @connection(key: "NotificationInbox_notifications") {
    edges {
      node {
        id
        read
        archived
        createdAt
        title
        body
        url
        kind
        severity
        actor
        team {
          id
          slug
          displayName
        }
      }
    }
  }
}
`

export const op_4 = graphql`
mutation NotificationMarkReadMutation($ids: [ID!]!) {
  viewerNotificationMarkRead(ids: $ids) {
    counts {
      id
      unread
      teams {
        teamId
        unread
      }
    }
  }
}
`

export const op_5 = graphql`
mutation NotificationMarkAllReadMutation($teams: [ID!]) {
  viewerNotificationMarkAllRead(teams: $teams) {
    counts {
      id
      unread
      teams {
        teamId
        unread
      }
    }
  }
}
`

export const op_6 = graphql`
mutation NotificationArchiveMutation($ids: [ID!]!) {
  viewerNotificationArchive(ids: $ids) {
    counts {
      id
      unread
      teams {
        teamId
        unread
      }
    }
  }
}
`

export const op_7 = graphql`
mutation NotificationArchiveAllMutation($teams: [ID!]) {
  viewerNotificationArchiveAll(teams: $teams) {
    counts {
      id
      unread
      teams {
        teamId
        unread
      }
    }
  }
}
`

export const op_8 = graphql`
query TeamTableViewsQuery($slug: String!, $table: String!) {
  team(slug: $slug) {
    id
    tableViews(table: $table) {
      id
      table
      name
      query
      columns
      createdBy
      updatedAt
    }
  }
}
`

export const op_9 = graphql`
mutation TableViewCreateMutation($team: ID!, $input: TableViewInput!) {
  tableViewCreate(team: $team, input: $input) {
    id
    table
    name
    query
    columns
    createdBy
    updatedAt
  }
}
`

export const op_10 = graphql`
mutation TableViewUpdateMutation($id: ID!, $input: TableViewInput!) {
  tableViewUpdate(id: $id, input: $input) {
    id
    table
    name
    query
    columns
    createdBy
    updatedAt
  }
}
`

export const op_11 = graphql`
mutation TableViewDeleteMutation($id: ID!) {
  tableViewDelete(id: $id)
}
`
