/**
 * @generated SignedSource<<f024c5d3c4eb8dfd9f8cb4a7ccc264d1>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamBudgetUpdateInput = {
  budget: TeamBudgetInput;
  clientMutationId?: string | null;
  teamId: string;
};
export type TeamBudgetInput = {
  amountCents: number;
  currency: string;
  pauseProduction: boolean;
  webhookUrl?: string | null;
};
export type TeamBudgetUpdateMutation$variables = {
  input: TeamBudgetUpdateInput;
};
export type TeamBudgetUpdateMutation$data = {
  readonly teamBudgetUpdate: {
    readonly team: {
      readonly budget: {
        readonly amountCents: number;
        readonly currency: string;
        readonly pauseProduction: boolean;
        readonly webhookUrl: string | null;
      } | null;
      readonly id: string;
    } | null;
  };
};
export type TeamBudgetUpdateMutation = {
  response: TeamBudgetUpdateMutation$data;
  variables: TeamBudgetUpdateMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "TeamMutationPayload",
    "kind": "LinkedField",
    "name": "teamBudgetUpdate",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Team",
        "kind": "LinkedField",
        "name": "team",
        "plural": false,
        "selections": [
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "id",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "TeamBudget",
            "kind": "LinkedField",
            "name": "budget",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "amountCents",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "currency",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "pauseProduction",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "webhookUrl",
                "storageKey": null
              }
            ],
            "storageKey": null
          }
        ],
        "storageKey": null
      }
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "TeamBudgetUpdateMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamBudgetUpdateMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "cb5a585f949d669dea7adf5a954c07a1",
    "id": null,
    "metadata": {},
    "name": "TeamBudgetUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation TeamBudgetUpdateMutation(\n  $input: TeamBudgetUpdateInput!\n) {\n  teamBudgetUpdate(input: $input) {\n    team {\n      id\n      budget {\n        amountCents\n        currency\n        pauseProduction\n        webhookUrl\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "6ce9bb3dc7b298c5510540c3238c5771";

export default node;
