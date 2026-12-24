/**
 * @generated SignedSource<<15f8991e681bc5b34d7727bbc596bf79>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerDeleteInput = {
  clientMutationId?: string | null;
  confirmation: string;
};
export type AccountDeleteMutation$variables = {
  input: ViewerDeleteInput;
};
export type AccountDeleteMutation$data = {
  readonly viewerDelete: {
    readonly deleted: boolean;
  };
};
export type AccountDeleteMutation = {
  response: AccountDeleteMutation$data;
  variables: AccountDeleteMutation$variables;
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
    "concreteType": "ViewerDeletePayload",
    "kind": "LinkedField",
    "name": "viewerDelete",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "deleted",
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
    "name": "AccountDeleteMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountDeleteMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "d8f81b1a0deae7104ec85f0d06f5872b",
    "id": null,
    "metadata": {},
    "name": "AccountDeleteMutation",
    "operationKind": "mutation",
    "text": "mutation AccountDeleteMutation(\n  $input: ViewerDeleteInput!\n) {\n  viewerDelete(input: $input) {\n    deleted\n  }\n}\n"
  }
};
})();

(node as any).hash = "5ccefd990238df9733a70c1990675552";

export default node;
