import { graphql } from "react-relay"

export const op_0 = graphql`
query TeamAuditQuery($slug: String!, $filter: AuditEntryFilter) {
  team(slug: $slug) {
    id
    slug
    displayName
    actions {
      auditRead {
        allowed
        message
      }
    }
    tableViews(table: "audit") {
      id
      table
      name
      query
      columns
      createdBy
      updatedAt
    }
    ...TeamAudit_team @arguments(filter: $filter)
  }
}
`

export const op_1 = graphql`
fragment TeamAudit_team on Team @refetchable(queryName: "TeamAuditPaginationQuery") @argumentDefinitions(count: {type: "Int", defaultValue: 30}, cursor: {type: "String"}, filter: {type: "AuditEntryFilter"}) {
  id
  allAuditEntries(first: $count, after: $cursor, filter: $filter) @connection(key: "TeamAudit_allAuditEntries") {
    edges {
      node {
        id
        at
        via
        operation
        outcome
        detail
        actor {
          sub
          name
          email
          kind
          avatar
        }
        changes {
          resource
          before
          after
        }
      }
    }
  }
}
`
