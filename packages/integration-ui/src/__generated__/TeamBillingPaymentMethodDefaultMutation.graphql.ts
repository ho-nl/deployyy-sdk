/**
 * @generated SignedSource<<aece85302551aed9a6f04aa4dbde5811>>
 * @lightSyntaxTransform
 */

/* tslint:disable */
/* eslint-disable */
// @ts-nocheck

import type { ConcreteRequest } from 'relay-runtime';
export type TeamBillingPaymentMethodInput = {
  paymentMethodId: string;
  teamId: string;
};
export type TeamBillingPaymentMethodDefaultMutation$variables = {
  input: TeamBillingPaymentMethodInput;
};
export type TeamBillingPaymentMethodDefaultMutation$data = {
  readonly teamBillingPaymentMethodDefault: {
    readonly id: string;
    readonly paymentMethods: ReadonlyArray<{
      readonly cardLabel: string | null;
      readonly default: boolean;
      readonly expiryDate: string | null;
      readonly id: string;
      readonly lastDigits: string | null;
      readonly method: string;
    }>;
    readonly requiresPaymentMethod: boolean;
  };
};
export type TeamBillingPaymentMethodDefaultMutation = {
  response: TeamBillingPaymentMethodDefaultMutation$data;
  variables: TeamBillingPaymentMethodDefaultMutation$variables;
};

const node: ConcreteRequest = (function(){
var v0 = [
  {
    "defaultValue": null,
    "kind": "LocalArgument",
    "name": "input"
  }
],
v1 = {
  "alias": null,
  "args": null,
  "kind": "ScalarField",
  "name": "id",
  "storageKey": null
},
v2 = [
  {
    "alias": null,
    "args": [
      {
        "kind": "Variable",
        "name": "input",
        "variableName": "input"
      }
    ],
    "concreteType": "BillingAccount",
    "kind": "LinkedField",
    "name": "teamBillingPaymentMethodDefault",
    "plural": false,
    "selections": [
      (v1/*:: as any*/),
      {
        "alias": null,
        "args": null,
        "kind": "ScalarField",
        "name": "requiresPaymentMethod",
        "storageKey": null
      },
      {
        "alias": null,
        "args": null,
        "concreteType": "BillingPaymentMethod",
        "kind": "LinkedField",
        "name": "paymentMethods",
        "plural": true,
        "selections": [
          (v1/*:: as any*/),
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "method",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "cardLabel",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "lastDigits",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "expiryDate",
            "storageKey": null
          },
          {
            "alias": null,
            "args": null,
            "kind": "ScalarField",
            "name": "default",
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
    "name": "TeamBillingPaymentMethodDefaultMutation",
    "selections": (v2/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamBillingPaymentMethodDefaultMutation",
    "selections": (v2/*:: as any*/)
  },
  "params": {
    "cacheID": "79261b3b5e1edd20f046b7f4b074bb03",
    "id": null,
    "metadata": {},
    "name": "TeamBillingPaymentMethodDefaultMutation",
    "operationKind": "mutation",
    "text": "mutation TeamBillingPaymentMethodDefaultMutation(\n  $input: TeamBillingPaymentMethodInput!\n) {\n  teamBillingPaymentMethodDefault(input: $input) {\n    id\n    requiresPaymentMethod\n    paymentMethods {\n      id\n      method\n      cardLabel\n      lastDigits\n      expiryDate\n      default\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "3f20375b503a509ba3bb71bfdc722440";

export default node;
