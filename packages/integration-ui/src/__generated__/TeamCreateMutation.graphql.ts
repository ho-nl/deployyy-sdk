/**
 * @generated SignedSource<<0a61e59407ae379d64bda7910918197e>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamCreateInput = {
  acceptLegalVersion: string;
  address?: string | null;
  iconUrl?: string | null;
  name: string;
};
export type TeamCreateMutation$variables = {
  input: TeamCreateInput;
};
export type TeamCreateMutation$data = {
  readonly teamCreate: {
    readonly provisioning: {
      readonly id: string;
      readonly status: {
        readonly slug: string | null;
      } | null;
      readonly teamId: string | null;
    };
    readonly resourceName: string;
  };
};
export type TeamCreateMutation = {
  response: TeamCreateMutation$data;
  variables: TeamCreateMutation$variables;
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
    "concreteType": "TeamCreatePayload",
    "kind": "LinkedField",
    "name": "teamCreate",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "resourceName",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "TeamProvisioning",
        "kind": "LinkedField",
        "name": "provisioning",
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
            "kind": "ScalarField",
            "name": "teamId",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "concreteType": "TeamStatus",
            "kind": "LinkedField",
            "name": "status",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "slug",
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
    "name": "TeamCreateMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamCreateMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "747772a7ba4ef874310d94b8431dcb17",
    "id": null,
    "metadata": {},
    "name": "TeamCreateMutation",
    "operationKind": "mutation",
    "text": "mutation TeamCreateMutation(\n  $input: TeamCreateInput!\n) {\n  teamCreate(input: $input) {\n    resourceName\n    provisioning {\n      id\n      teamId\n      status {\n        slug\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "85e76819c7006f108a147dc4ee906b8c";

export default node;
