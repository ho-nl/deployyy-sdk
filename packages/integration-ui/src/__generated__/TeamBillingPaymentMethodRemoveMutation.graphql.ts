/**
 * @generated SignedSource<<8b32df5601549fc25ee8af6da1bfa115>>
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
export type TeamBillingPaymentMethodRemoveMutation$variables = {
  input: TeamBillingPaymentMethodInput;
};
export type TeamBillingPaymentMethodRemoveMutation$data = {
  readonly teamBillingPaymentMethodRemove: {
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
export type TeamBillingPaymentMethodRemoveMutation = {
  response: TeamBillingPaymentMethodRemoveMutation$data;
  variables: TeamBillingPaymentMethodRemoveMutation$variables;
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
    "name": "teamBillingPaymentMethodRemove",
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
    "name": "TeamBillingPaymentMethodRemoveMutation",
    "selections": (v2/*:: as any*/),
    "type": "Mutation",
    "abstractKey": null
  },
  "kind": "Request",
  "operation": {
    "argumentDefinitions": (v0/*:: as any*/),
    "kind": "Operation",
    "name": "TeamBillingPaymentMethodRemoveMutation",
    "selections": (v2/*:: as any*/)
  },
  "params": {
    "cacheID": "3251b7e751c30e283dc2836e0d77378e",
    "id": null,
    "metadata": {},
    "name": "TeamBillingPaymentMethodRemoveMutation",
    "operationKind": "mutation",
    "text": "mutation TeamBillingPaymentMethodRemoveMutation(\n  $input: TeamBillingPaymentMethodInput!\n) {\n  teamBillingPaymentMethodRemove(input: $input) {\n    id\n    requiresPaymentMethod\n    paymentMethods {\n      id\n      method\n      cardLabel\n      lastDigits\n      expiryDate\n      default\n    }\n  }\n}\n"
  }
};
})();

(node as any).hash = "fc56b4b1f1634026e57d9b517537a5fe";

export default node;
