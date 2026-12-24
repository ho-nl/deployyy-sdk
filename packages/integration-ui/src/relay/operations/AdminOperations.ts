import { graphql } from "react-relay"

export const op_0 = graphql`
query AdminTeamsQuery {
  viewer {
    id
    allTeams(asc: true, sortingColumn: DISPLAY_NAME) @catch(to: NULL) {
      nodes {
        id
        orgId
        slug
        displayName
        name
        personal
        status {
          slug
          members
          registeredAt
        }
        memberCount
        requireMfa
        iconUrl
        icon
        personalOwner @catch(to: NULL) {
          name
        }
        deletion {
          requestedAt
          phase
        }
        suspension {
          reason
        }
        actions {
          suspend {
            allowed
            message
          }
          resume {
            allowed
            message
          }
        }
      }
    }
  }
}
`

export const op_1 = graphql`
mutation AdminTeamSuspendMutation($input: TeamSuspendInput!) {
  teamSuspend(input: $input) {
    team {
      id
      suspension {
        reason
      }
    }
  }
}
`

export const op_2 = graphql`
mutation AdminTeamResumeMutation($input: TeamResumeInput!) {
  teamResume(input: $input) {
    team {
      id
      suspension {
        reason
      }
    }
  }
}
`

export const op_3 = graphql`
query AdminBillingQuery($page: Int = 1) {
  viewer {
    id
    lagoCustomers(page: $page, limit: 25) @catch(to: NULL) {
      metadata {
        currentPage
        totalPages
        totalCount
      }
      collection {
        externalId
        name
        legalName
        email
        currency
        city
        country
        invoices {
          status
          paymentStatus
          paymentOverdue
          totalDueAmountCents
          issuingDate
        }
        team {
          id
          slug
          displayName
          personal
          iconUrl
          icon
          personalOwner @catch(to: NULL) {
            name
          }
        }
      }
    }
    lagoPlans(page: 1, limit: 50) @catch(to: NULL) {
      collection {
        code
        name
        description
        interval
        amountCents
        amountCurrency
      }
    }
  }
}
`
