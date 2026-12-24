/**
 * @generated SignedSource<<1a51ca456ac535e3b3bfb411978471eb>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamBillingPaymentSetupInput = {
  makeDefault?: boolean | null;
  returnPath: string;
  teamId: string;
};
export type TeamBillingPaymentSetupMutation$variables = {
  input: TeamBillingPaymentSetupInput;
};
export type TeamBillingPaymentSetupMutation$data = {
  readonly teamBillingPaymentSetup: {
    readonly message: string | null;
    readonly url: string | null;
  };
};
export type TeamBillingPaymentSetupMutation = {
  response: TeamBillingPaymentSetupMutation$data;
  variables: TeamBillingPaymentSetupMutation$variables;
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
    "concreteType": "BillingPaymentLink",
    "kind": "LinkedField",
    "name": "teamBillingPaymentSetup",
    "plural": false,
    "selections": [
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "url",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "message",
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
    "name": "TeamBillingPaymentSetupMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamBillingPaymentSetupMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "484e84c427ff7bbec9f1a1b816eee345",
    "id": null,
    "metadata": {},
    "name": "TeamBillingPaymentSetupMutation",
    "operationKind": "mutation",
    "text": "mutation TeamBillingPaymentSetupMutation(\n  $input: TeamBillingPaymentSetupInput!\n) {\n  teamBillingPaymentSetup(input: $input) {\n    url\n    message\n  }\n}\n"
  }
};
})();

(node as any).hash = "a22b704ca8312ba32266b6e1b440b2df";

export default node;
