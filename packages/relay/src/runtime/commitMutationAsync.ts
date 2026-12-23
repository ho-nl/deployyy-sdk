import { graphQLErrorMessages } from "../form/graphqlError.ts"
import { commitMutation } from "react-relay"
import type {
  GraphQLTaggedNode,
  IEnvironment,
  MutationParameters,
} from "relay-runtime"

/** Resolves to the response, and rejects with the joined messages of the GraphQL errors. */
export function commitMutationAsync<M extends MutationParameters>(
  environment: IEnvironment,
  mutation: GraphQLTaggedNode,
  variables: M["variables"]
) {
  return new Promise<M["response"]>((resolve, reject) => {
    commitMutation<M>(environment, {
      mutation,
      variables,
      onError: (error) =>
        reject(new Error(graphQLErrorMessages(error).join("\n"))),
      onCompleted: (response, errors) => {
        if (errors?.length)
          reject(new Error(errors.map((item) => item.message).join("\n")))
        else resolve(response)
      },
    })
  })
}
