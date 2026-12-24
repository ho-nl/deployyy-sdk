/**
 * @generated SignedSource<<a04d9cadc606fe1162ece35e3292082d>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerTotpVerifyInput = {
  clientMutationId?: string | null;
  code: string;
};
export type AccountTotpVerifyMutation$variables = {
  input: ViewerTotpVerifyInput;
};
export type AccountTotpVerifyMutation$data = {
  readonly viewerTotpVerify: {
    readonly viewer: {
      readonly id: string;
      readonly security: {
        readonly totpEnabled: boolean | null;
      };
    } | null;
  };
};
export type AccountTotpVerifyMutation = {
  response: AccountTotpVerifyMutation$data;
  variables: AccountTotpVerifyMutation$variables;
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
    "name": "viewerTotpVerify",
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
    "name": "AccountTotpVerifyMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountTotpVerifyMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "77ce8c497ea6657b5c65de75b44f8601",
    "id": null,
    "metadata": {},
    "name": "AccountTotpVerifyMutation",
    "operationKind": "mutation",
    "text": "mutation AccountTotpVerifyMutation(\n  $input: ViewerTotpVerifyInput!\n) {\n  viewerTotpVerify(input: $input) {\n    viewer {\n      id\n      security {\n        totpEnabled\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "f6e1a2dc04c0611270cef44aeae9d2b0";

export default node;
