/**
 * @generated SignedSource<<1e040d279cdc3db732a2d4fa19f8966d>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerSecurityUpdateInput = {
  clientMutationId?: string | null;
};
export type AccountTotpRemoveMutation$variables = {
  input: ViewerSecurityUpdateInput;
};
export type AccountTotpRemoveMutation$data = {
  readonly viewerTotpRemove: {
    readonly viewer: {
      readonly id: string;
      readonly security: {
        readonly totpEnabled: boolean | null;
      };
    } | null;
  };
};
export type AccountTotpRemoveMutation = {
  response: AccountTotpRemoveMutation$data;
  variables: AccountTotpRemoveMutation$variables;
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
    "concreteType": "ViewerSecurityPayload",
    "kind": "LinkedField",
    "name": "viewerTotpRemove",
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
            "concreteType": "ViewerSecurity",
            "kind": "LinkedField",
            "name": "security",
            "plural": false,
            "selections": [
              {
                "alias": null,
                "args": null,
                "kind": "ScalarField",
                "name": "totpEnabled",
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
    "name": "AccountTotpRemoveMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountTotpRemoveMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "2a9dcd43a443a3a152598c68352c9d3c",
    "id": null,
    "metadata": {},
    "name": "AccountTotpRemoveMutation",
    "operationKind": "mutation",
    "text": "mutation AccountTotpRemoveMutation(\n  $input: ViewerSecurityUpdateInput!\n) {\n  viewerTotpRemove(input: $input) {\n    viewer {\n      id\n      security {\n        totpEnabled\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "e410770c58d9ca8ef6ce8ce3bf2c630b";

export default node;
