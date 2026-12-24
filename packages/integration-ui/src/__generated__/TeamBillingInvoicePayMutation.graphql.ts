/**
 * @generated SignedSource<<6c9f4e2aecedd3099c9d862c80958f61>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamBillingInvoicePayInput = {
  invoiceId: string;
  returnPath: string;
  teamId: string;
};
export type TeamBillingInvoicePayMutation$variables = {
  input: TeamBillingInvoicePayInput;
};
export type TeamBillingInvoicePayMutation$data = {
  readonly teamBillingInvoicePay: {
    readonly message: string | null;
    readonly url: string | null;
  };
};
export type TeamBillingInvoicePayMutation = {
  response: TeamBillingInvoicePayMutation$data;
  variables: TeamBillingInvoicePayMutation$variables;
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
    "name": "teamBillingInvoicePay",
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
    "name": "TeamBillingInvoicePayMutation",
    "selections": (v1/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamBillingInvoicePayMutation",
    "selections": (v1/*:: as any*/)
  },
  "params": {
    "cacheID": "1fd1892605518e4b49d8ea9ef1e5c4ba",
    "id": null,
    "metadata": {},
    "name": "TeamBillingInvoicePayMutation",
    "operationKind": "mutation",
    "text": "mutation TeamBillingInvoicePayMutation(\n  $input: TeamBillingInvoicePayInput!\n) {\n  teamBillingInvoicePay(input: $input) {\n    url\n    message\n  }\n}\n"
  }
};
})();

(node as any).hash = "9740d221fb22c829f3e0a268ecbfde44";

export default node;
