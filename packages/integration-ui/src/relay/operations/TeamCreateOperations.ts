import { graphql } from "react-relay"

export const op_0 = graphql`
query TeamCreateQuery {
  viewer {
    id
    teamCreation {
      allowed
      message
      legalVersion
      documents {
        slug
        title
        href
      }
    }
  }
}
`

export const op_1 = graphql`
mutation TeamCreateMutation($input: TeamCreateInput!) {
  teamCreate(input: $input) {
    resourceName
    provisioning {
      id
      teamId
      status {
        slug
      }
    }
  }
}
`
