/**
 * @generated SignedSource<<572839c55bbb99aa0f4dd29f47cab152>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerSecurityUpdateInput = {
  clientMutationId?: string | null;
};
export type AccountOtpEmailAddMutation$variables = {
  input: ViewerSecurityUpdateInput;
};
export type AccountOtpEmailAddMutation$data = {
  readonly viewerOtpEmailAdd: {
    readonly viewer: {
      readonly id: string;
      readonly security: {
        readonly otpEmailEnabled: boolean | null;
      };
    } | null;
  };
};
export type AccountOtpEmailAddMutation = {
  response: AccountOtpEmailAddMutation$data;
  variables: AccountOtpEmailAddMutation$variables;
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
    "name": "viewerOtpEmailAdd",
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
    "name": "AccountOtpEmailAddMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountOtpEmailAddMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "df8e75419facc85ed347ebf7a948eeb1",
    "id": null,
    "metadata": {},
    "name": "AccountOtpEmailAddMutation",
    "operationKind": "mutation",
    "text": "mutation AccountOtpEmailAddMutation(\n  $input: ViewerSecurityUpdateInput!\n) {\n  viewerOtpEmailAdd(input: $input) {\n    viewer {\n      id\n      security {\n        otpEmailEnabled\n      }\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "439aedb392f2c4b13ae6a90ce876fe72";

export default node;
