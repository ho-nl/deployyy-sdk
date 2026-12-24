/**
 * @generated SignedSource<<bcbbf31cca766a3a7d7844ebac068090>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerEmailVerifyInput = {
  clientMutationId?: string | null;
  code: string;
};
export type AccountEmailVerifyMutation$variables = {
  input: ViewerEmailVerifyInput;
};
export type AccountEmailVerifyMutation$data = {
  readonly viewerEmailVerify: {
    readonly viewer: {
      readonly human: {
        readonly email: {
          readonly email: string | null;
          readonly isVerified: boolean | null;
        } | null;
      } | null;
      readonly id: string;
    } | null;
  };
};
export type AccountEmailVerifyMutation = {
  response: AccountEmailVerifyMutation$data;
  variables: AccountEmailVerifyMutation$variables;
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
    "concreteType": "ViewerEmailVerifyPayload",
    "kind": "LinkedField",
    "name": "viewerEmailVerify",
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
                "concreteType": "ZitadelUserV2HumanEmail",
                "kind": "LinkedField",
                "name": "email",
                "plural": false,
                "selections": [
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "email",
                    "storageKey": null
                  },
                  {
                    "alias": null,
                    "args": null,
                    "kind": "ScalarField",
                    "name": "isVerified",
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
    "name": "AccountEmailVerifyMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountEmailVerifyMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "cbd3c16d618437394c8f2db25c52b455",
    "id": null,
    "metadata": {},
    "name": "AccountEmailVerifyMutation",
    "operationKind": "mutation",
    "text": "mutation AccountEmailVerifyMutation(\n  $input: ViewerEmailVerifyInput!\n) {\n  viewerEmailVerify(input: $input) {\n    viewer {\n      id\n      human {\n        email {\n          email\n          isVerified\n        }\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "a8e9803d2fd55a4f92c3138cacb42816";

export default node;
