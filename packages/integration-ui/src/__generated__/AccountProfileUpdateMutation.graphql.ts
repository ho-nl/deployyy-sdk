/**
 * @generated SignedSource<<c65bcbe4b34e14cd6030bbc8a98959f8>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerProfileUpdateInput = {
  clientMutationId?: string | null;
  displayName?: string | null;
  familyName: string;
  givenName: string;
};
export type AccountProfileUpdateMutation$variables = {
  input: ViewerProfileUpdateInput;
};
export type AccountProfileUpdateMutation$data = {
  readonly viewerProfileUpdate: {
    readonly viewer: {
      readonly human: {
        readonly profile: {
          readonly displayName: string | null;
          readonly familyName: string | null;
          readonly givenName: string | null;
        } | null;
      } | null;
      readonly id: string;
    } | null;
  };
};
export type AccountProfileUpdateMutation = {
  response: AccountProfileUpdateMutation$data;
  variables: AccountProfileUpdateMutation$variables;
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
    "concreteType": "ViewerUpdatePayload",
    "kind": "LinkedField",
    "name": "viewerProfileUpdate",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "concreteType": "Viewer",
        "kind": "LinkedField",
        "name": "viewer",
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
            "concreteType": "ZitadelUserV2HumanUser",
            "kind": "LinkedField",
            "name": "human",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "concreteType": "ZitadelUserV2HumanProfile",
                "kind": "LinkedField",
                "name": "profile",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "givenName",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "familyName",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "displayName",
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
    ],
    "storageKey": null
  }
];
return {
  "fragment": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Fragment",
    "metadata": null,
    "name": "AccountProfileUpdateMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountProfileUpdateMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "397b5ee4eb282745af21c162f12e4c50",
    "id": null,
    "metadata": {},
    "name": "AccountProfileUpdateMutation",
    "operationKind": "mutation",
    "text": "mutation AccountProfileUpdateMutation(\n  $input: ViewerProfileUpdateInput!\n) {\n  viewerProfileUpdate(input: $input) {\n    viewer {\n      id\n      human {\n        profile {\n          givenName\n          familyName\n          displayName\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "d684c527cbc7bfddff9c242cfeea38f7";

export default node;
