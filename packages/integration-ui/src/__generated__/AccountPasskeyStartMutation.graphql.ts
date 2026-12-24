/**
 * @generated SignedSource<<7814caa061d14880c73210dc2c405515>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type ViewerPasskeyStartInput = {
  clientMutationId?: string | null;
};
export type AccountPasskeyStartMutation$variables = {
  input: ViewerPasskeyStartInput;
};
export type AccountPasskeyStartMutation$data = {
  readonly viewerPasskeyStart: {
    readonly options: unknown;
    readonly passkeyId: string;
  };
};
export type AccountPasskeyStartMutation = {
  response: AccountPasskeyStartMutation$data;
  variables: AccountPasskeyStartMutation$variables;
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
    "concreteType": "ViewerPasskeyStartPayload",
    "kind": "LinkedField",
    "name": "viewerPasskeyStart",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "passkeyId",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "options",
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
    "name": "AccountPasskeyStartMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "AccountPasskeyStartMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "f142e077c95bbc386bbc05df40ff9b34",
    "id": null,
    "metadata": {},
    "name": "AccountPasskeyStartMutation",
    "operationKind": "mutation",
    "text": "mutation AccountPasskeyStartMutation(\n  $input: ViewerPasskeyStartInput!\n) {\n  viewerPasskeyStart(input: $input) {\n    passkeyId\n    options\n  }\n}\n"
  }
};
})();

(node as any).hash = "2e92f50eaa9e4f5951edd32c43686ee9";

export default node;
