/**
 * @generated SignedSource<<ea5498010d52b2d797c14bc247e2cf86>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamBudgetRemoveInput = {
  clientMutationId?: string | null;
  teamId: string;
};
export type TeamBudgetRemoveMutation$variables = {
  input: TeamBudgetRemoveInput;
};
export type TeamBudgetRemoveMutation$data = {
  readonly teamBudgetRemove: {
    readonly team: {
      readonly budget: {
        readonly amountCents: number;
        readonly currency: string;
      } | null;
      readonly id: string;
    } | null;
  };
};
export type TeamBudgetRemoveMutation = {
  response: TeamBudgetRemoveMutation$data;
  variables: TeamBudgetRemoveMutation$variables;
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
    "name": "teamBudgetRemove",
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
    "name": "TeamBudgetRemoveMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamBudgetRemoveMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "86339769d52f2f897f13d912edcab1f5",
    "id": null,
    "metadata": {},
    "name": "TeamBudgetRemoveMutation",
    "operationKind": "mutation",
    "text": "mutation TeamBudgetRemoveMutation(\n  $input: TeamBudgetRemoveInput!\n) {\n  teamBudgetRemove(input: $input) {\n    team {\n      id\n      budget {\n        amountCents\n        currency\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "c731f3c287983b11e745c8dd8de23700";

export default node;
