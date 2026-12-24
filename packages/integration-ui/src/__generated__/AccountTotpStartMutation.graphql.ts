/**
 * @generated SignedSource<<c37d3dc7854182bf2694c78c6938fa9d>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerSecurityUpdateInput = {
  clientMutationId?: string | null;
};
export type AccountTotpStartMutation$variables = {
  input: ViewerSecurityUpdateInput;
};
export type AccountTotpStartMutation$data = {
  readonly viewerTotpStart: {
    readonly secret: string;
    readonly uri: string;
  };
};
export type AccountTotpStartMutation = {
  response: AccountTotpStartMutation$data;
  variables: AccountTotpStartMutation$variables;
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
    "concreteType": "ViewerTotpStartPayload",
    "kind": "LinkedField",
    "name": "viewerTotpStart",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "uri",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "secret",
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
    "name": "AccountTotpStartMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountTotpStartMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "f3a33d92508b3bddc5dd914a3432c5e7",
    "id": null,
    "metadata": {},
    "name": "AccountTotpStartMutation",
    "operationKind": "mutation",
    "text": "mutation AccountTotpStartMutation(\n  $input: ViewerSecurityUpdateInput!\n) {\n  viewerTotpStart(input: $input) {\n    uri\n    secret\n  }\n}\n"
  }
};
})();

(node as any).hash = "3abddea63a16b71ba5b3c5ccec7f2ad9";

export default node;
