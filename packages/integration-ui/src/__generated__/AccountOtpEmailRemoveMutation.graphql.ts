/**
 * @generated SignedSource<<58de12d2295943d3ab3169df9a66328c>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerSecurityUpdateInput = {
  clientMutationId?: string | null;
};
export type AccountOtpEmailRemoveMutation$variables = {
  input: ViewerSecurityUpdateInput;
};
export type AccountOtpEmailRemoveMutation$data = {
  readonly viewerOtpEmailRemove: {
    readonly viewer: {
      readonly id: string;
      readonly security: {
        readonly otpEmailEnabled: boolean | null;
      };
    } | null;
  };
};
export type AccountOtpEmailRemoveMutation = {
  response: AccountOtpEmailRemoveMutation$data;
  variables: AccountOtpEmailRemoveMutation$variables;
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
    "name": "viewerOtpEmailRemove",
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
                "name": "otpEmailEnabled",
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
    "name": "AccountOtpEmailRemoveMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountOtpEmailRemoveMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "fdd11c8ec601a1a032ac41a9657f5a2b",
    "id": null,
    "metadata": {},
    "name": "AccountOtpEmailRemoveMutation",
    "operationKind": "mutation",
    "text": "mutation AccountOtpEmailRemoveMutation(\n  $input: ViewerSecurityUpdateInput!\n) {\n  viewerOtpEmailRemove(input: $input) {\n    viewer {\n      id\n      security {\n        otpEmailEnabled\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "9966cec966792ae38b4f7bb6359123e5";

export default node;
