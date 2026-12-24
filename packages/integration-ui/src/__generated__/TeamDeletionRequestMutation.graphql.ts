/**
 * @generated SignedSource<<15051df4c242148f55bab47d2bca694c>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamDeletionPhase = "BLOCKED" | "DELETING" | "GRACE_PERIOD" | "%future added value";
export type TeamDeletionRequestInput = {
  clientMutationId?: string | null;
  confirmSlug: string;
  teamId: string;
};
export type TeamDeletionRequestMutation$variables = {
  input: TeamDeletionRequestInput;
};
export type TeamDeletionRequestMutation$data = {
  readonly teamDeletionRequest: {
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
export type TeamDeletionRequestMutation = {
  response: TeamDeletionRequestMutation$data;
  variables: TeamDeletionRequestMutation$variables;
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
    "name": "teamDeletionRequest",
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
    "name": "TeamDeletionRequestMutation",
    "selections": (v3/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamDeletionRequestMutation",
    "selections": (v3/*:: as any*/)
  },
  "params": {
    "cacheID": "ef8739b603d0007b9397bfe0c7da86f3",
    "id": null,
    "metadata": {},
    "name": "TeamDeletionRequestMutation",
    "operationKind": "mutation",
    "text": "mutation TeamDeletionRequestMutation(\n  $input: TeamDeletionRequestInput!\n) {\n  teamDeletionRequest(input: $input) {\n    team {\n      id\n      deletion {\n        graceDays\n        requestedAt\n        requestedBy\n        phase\n        message\n        hardDeleteAfter\n      }\n      actions {\n        requestDeletion {\n          allowed\n          message\n        }\n        cancelDeletion {\n          allowed\n          message\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "bbc03733ddc165a1489935c9d8471ac6";

export default node;
