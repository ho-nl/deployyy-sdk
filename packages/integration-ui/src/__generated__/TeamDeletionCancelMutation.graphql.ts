/**
 * @generated SignedSource<<fd06850defc5d80548a1c520b545b966>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamDeletionPhase = "BLOCKED" | "DELETING" | "GRACE_PERIOD" | "%future added value";
export type TeamDeletionCancelInput = {
  clientMutationId?: string | null;
  teamId: string;
};
export type TeamDeletionCancelMutation$variables = {
  input: TeamDeletionCancelInput;
};
export type TeamDeletionCancelMutation$data = {
  readonly teamDeletionCancel: {
    readonly team: {
      readonly actions: {
        readonly cancelDeletion: {
          readonly allowed: boolean;
          readonly message: string | null;
        };
        readonly requestDeletion: {
          readonly allowed: boolean;
          readonly message: string | null;
        };
      };
      readonly deletion: {
        readonly graceDays: number;
        readonly hardDeleteAfter: string | null;
        readonly message: string | null;
        readonly phase: TeamDeletionPhase | null;
        readonly requestedAt: string | null;
        readonly requestedBy: string | null;
      };
      readonly id: string;
    } | null;
  };
};
export type TeamDeletionCancelMutation = {
  response: TeamDeletionCancelMutation$data;
  variables: TeamDeletionCancelMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "message",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": null,
    "kind": "ScalarField",
    "name": "allowed",
    "storageKey": null
  },
  (v1/*:: as any*/)
],
v3 = [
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
    "name": "teamDeletionCancel",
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
            "concreteType": "TeamDeletion",
            "kind": "LinkedField",
            "name": "deletion",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "graceDays",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "requestedAt",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "requestedBy",
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "phase",
                "storageKey": null
              },
              (v1/*:: as any*/),
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "hardDeleteAfter",
                "storageKey": null
              }
            ],
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "TeamActions",
            "kind": "LinkedField",
            "name": "actions",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "TeamActionAbility",
                "kind": "LinkedField",
                "name": "requestDeletion",
                "plural": false,
                "selections": (v2/*:: as any*/),
                "storageKey": null
              },
              {
                "alias": null,
                "args": null,
                "concreteType": "TeamActionAbility",
                "kind": "LinkedField",
                "name": "cancelDeletion",
                "plural": false,
                "selections": (v2/*:: as any*/),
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
    "name": "TeamDeletionCancelMutation",
    "selections": (v3/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamDeletionCancelMutation",
    "selections": (v3/*:: as any*/)
  },
  "params": {
    "cacheID": "bb3ec0047fce0d61086e7e59d6690216",
    "id": null,
    "metadata": {},
    "name": "TeamDeletionCancelMutation",
    "operationKind": "mutation",
    "text": "mutation TeamDeletionCancelMutation(\n  $input: TeamDeletionCancelInput!\n) {\n  teamDeletionCancel(input: $input) {\n    team {\n      id\n      deletion {\n        graceDays\n        requestedAt\n        requestedBy\n        phase\n        message\n        hardDeleteAfter\n      }\n      actions {\n        requestDeletion {\n          allowed\n          message\n        }\n        cancelDeletion {\n          allowed\n          message\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "39e346b6a8724b22b580e8d67d498135";

export default node;
