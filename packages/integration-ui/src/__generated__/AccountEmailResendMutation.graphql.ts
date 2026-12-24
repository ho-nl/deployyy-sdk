/**
 * @generated SignedSource<<34db6042a0bfb80f533da99e3827c5fd>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerEmailVerificationResendInput = {
  clientMutationId?: string | null;
};
export type AccountEmailResendMutation$variables = {
  input: ViewerEmailVerificationResendInput;
};
export type AccountEmailResendMutation$data = {
  readonly viewerEmailVerificationResend: {
    readonly viewer: {
      readonly id: string;
    } | null;
  };
};
export type AccountEmailResendMutation = {
  response: AccountEmailResendMutation$data;
  variables: AccountEmailResendMutation$variables;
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
    "concreteType": "ViewerEmailVerificationPayload",
    "kind": "LinkedField",
    "name": "viewerEmailVerificationResend",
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
    "name": "AccountEmailResendMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountEmailResendMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "c4a24a54942b803c849ccbc786c9138a",
    "id": null,
    "metadata": {},
    "name": "AccountEmailResendMutation",
    "operationKind": "mutation",
    "text": "mutation AccountEmailResendMutation(\n  $input: ViewerEmailVerificationResendInput!\n) {\n  viewerEmailVerificationResend(input: $input) {\n    viewer {\n      id\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "85f48c88eddb41228617f4563e11b95b";

export default node;
