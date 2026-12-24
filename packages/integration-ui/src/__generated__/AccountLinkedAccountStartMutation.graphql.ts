/**
 * @generated SignedSource<<d0041e0ed03cf25c47f6ade41db77a0d>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerLinkedAccountStartInput = {
  clientMutationId?: string | null;
  providerId: string;
  returnUrl: string;
};
export type AccountLinkedAccountStartMutation$variables = {
  input: ViewerLinkedAccountStartInput;
};
export type AccountLinkedAccountStartMutation$data = {
  readonly viewerLinkedAccountStart: {
    readonly authUrl: string;
    readonly state: string;
  };
};
export type AccountLinkedAccountStartMutation = {
  response: AccountLinkedAccountStartMutation$data;
  variables: AccountLinkedAccountStartMutation$variables;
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
    "concreteType": "ViewerLinkedAccountStartPayload",
    "kind": "LinkedField",
    "name": "viewerLinkedAccountStart",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "authUrl",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "state",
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
    "name": "AccountLinkedAccountStartMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountLinkedAccountStartMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "28bbf9efa844b38f6c749c41d1afccfd",
    "id": null,
    "metadata": {},
    "name": "AccountLinkedAccountStartMutation",
    "operationKind": "mutation",
    "text": "mutation AccountLinkedAccountStartMutation(\n  $input: ViewerLinkedAccountStartInput!\n) {\n  viewerLinkedAccountStart(input: $input) {\n    authUrl\n    state\n  }\n}\n"
  }
};
})();

(node as any).hash = "4818828908b655bc35d0a077ca6310f9";

export default node;
